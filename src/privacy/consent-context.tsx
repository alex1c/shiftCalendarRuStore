/**
 * App-wide privacy consent gate — durable restore of valid decisions.
 *
 * Owner model (Phase 2.2): independent ads + analytics; restore on cold start;
 * fail closed on corrupt / outdated storage; grants activate only after durable
 * persist succeeds; withdrawals disable SDK gates immediately.
 *
 * Architecture adapted from bloodPressureDiaryRuStore consent-context
 * (SHA 8d74ef20) without the Play session-only temporary gate.
 */

import Constants from 'expo-constants'
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from 'react'

import { getActiveStoreId } from '@/src/config/active-store'

import { registerLocalDataProviderReset } from './clear-local-data'
import {
	isPersistedConsentValidForRestore,
	readPersistedPrivacyConsent,
	writePersistedPrivacyConsent,
	type PersistedPrivacyConsent,
	type PurposeDecision,
} from './consent-persistence'
import {
	getLocalDataClearGeneration,
	isLocalDataGenerationCurrent,
	runLocalDataWrite,
} from './local-data-mutation-gate'
import {
	canEnableAds,
	canEnableAnalytics,
	isConsentPending,
	resolveConsentRequirement,
	type ConsentRequirement,
} from './consent-policy'
import {
	applyOptionalSdkPermissionsSync,
	getOptionalSdkPermissions,
	subscribeOptionalSdkPermissions,
} from './optional-sdk-sync'
import {
	resolveYandexUserConsentForPolicy,
} from './regional-ads-policy'
import {
	applyYandexLocationConsentDenied,
	applyYandexUserConsent,
	applyYandexUserConsentDenied,
} from './sdk-consent-bridge'

type ConsentContextValue = {
	ready: boolean
	analytics: PurposeDecision | null
	ads: PurposeDecision | null
	requirement: ConsentRequirement
	pending: boolean
	analyticsAllowed: boolean
	adsAllowed: boolean
	storageStatus: PersistedPrivacyConsent['storageStatus']
	persistError: string | null
	pendingRetry: { analytics: PurposeDecision; ads: PurposeDecision } | null
	updatedAtIso: string | null
	savePurposes: (input: {
		analytics: PurposeDecision
		ads: PurposeDecision
	}) => Promise<void>
	retryPersist: () => Promise<void>
	acceptAll: () => Promise<void>
	declineOptional: () => Promise<void>
	withdrawOptional: () => Promise<void>
}

const ConsentContext = createContext<ConsentContextValue | null>(null)

function isProductionRuntime (): boolean {
	const variant = Constants.expoConfig?.extra?.appVariant
	if (variant === 'production') {
		return true
	}
	return !__DEV__
}

/** Immediate gate snapshot that never newly enables unpersisted grants. */
function gatesWithoutNewGrants (input: {
	analytics: PurposeDecision
	ads: PurposeDecision
	previousAnalytics: PurposeDecision | null
	previousAds: PurposeDecision | null
	requirement: ConsentRequirement
}): { analyticsAllowed: boolean; adsAllowed: boolean } {
	const analyticsAllowed =
		input.analytics === 'granted' &&
		input.previousAnalytics === 'granted'
	// STANDARD keeps ads serving once previously acknowledged; new ack waits
	// for durable persist (same persist-before-grant rule as CONSENT_REQUIRED).
	const adsAllowed =
		canEnableAds(input.ads, input.requirement) &&
		input.previousAds === 'granted' &&
		input.ads === 'granted'
	return { analyticsAllowed, adsAllowed }
}

function applyYandexConsentForState (
	requirement: ConsentRequirement,
	ads: PurposeDecision | null,
): void {
	const enabled = resolveYandexUserConsentForPolicy(
		requirement.regional,
		ads,
	)
	if (enabled) {
		applyYandexUserConsent('granted')
	} else {
		applyYandexUserConsentDenied()
	}
}

function failClosedOptionalSdks (): void {
	applyYandexLocationConsentDenied()
	applyYandexUserConsentDenied()
	applyOptionalSdkPermissionsSync({
		analyticsAllowed: false,
		adsAllowed: false,
	})
}

export function PrivacyConsentProvider ({
	children,
}: {
	children: ReactNode
}) {
	const [ready, setReady] = useState(false)
	const [analytics, setAnalytics] = useState<PurposeDecision | null>(null)
	const [ads, setAds] = useState<PurposeDecision | null>(null)
	const [storageStatus, setStorageStatus] =
		useState<PersistedPrivacyConsent['storageStatus']>('ok')
	const [persistError, setPersistError] = useState<string | null>(null)
	const [pendingRetry, setPendingRetry] = useState<{
		analytics: PurposeDecision
		ads: PurposeDecision
	} | null>(null)
	const [updatedAtIso, setUpdatedAtIso] = useState<string | null>(null)
	const [analyticsAllowed, setAnalyticsAllowed] = useState(false)
	const [adsAllowed, setAdsAllowed] = useState(false)
	const saveGeneration = useRef(0)

	const requirement = useMemo(
		() =>
			resolveConsentRequirement({
				storeId: getActiveStoreId(),
				isProductionRuntime: isProductionRuntime(),
			}),
		[],
	)

	useEffect(() => {
		return subscribeOptionalSdkPermissions((next) => {
			setAnalyticsAllowed(next.analyticsAllowed)
			setAdsAllowed(next.adsAllowed)
		})
	}, [])

	useEffect(() => {
		// Wipe clears consent RAM so grants cannot linger after storage scrub.
		// Leave ready=true with pending purposes so consent UI works without restart.
		return registerLocalDataProviderReset(() => {
			saveGeneration.current += 1
			setAnalytics(null)
			setAds(null)
			setPersistError(null)
			setPendingRetry(null)
			setUpdatedAtIso(null)
			setStorageStatus('ok')
			failClosedOptionalSdks()
			setReady(true)
		})
	}, [])

	useEffect(() => {
		let cancelled = false
		void (async () => {
			// Fail closed signals before any optional SDK work.
			applyYandexLocationConsentDenied()
			applyYandexUserConsentDenied()

			const generation = getLocalDataClearGeneration()
			const persisted = await readPersistedPrivacyConsent()
			// Stale restore after wipe must never re-enable SDK permissions.
			if (cancelled) {
				return
			}
			if (!isLocalDataGenerationCurrent(generation)) {
				// Wipe invalidated this read — stay pending/fail-closed and ready
				// so the consent gate remains usable without restarting the app.
				setAnalytics(null)
				setAds(null)
				setPersistError(null)
				setPendingRetry(null)
				failClosedOptionalSdks()
				setReady(true)
				return
			}

			const storageBroken =
				persisted.storageStatus === 'corrupt' ||
				persisted.storageStatus === 'unavailable' ||
				persisted.storageStatus === 'untrusted'

			setStorageStatus(persisted.storageStatus)
			setUpdatedAtIso(persisted.updatedAtIso)

			const canRestore =
				requirement.restoresPersistedConsentOnColdStart &&
				!storageBroken &&
				isPersistedConsentValidForRestore(persisted)

			if (canRestore) {
				const analyticsDecision = persisted.analytics as PurposeDecision
				const adsDecision = persisted.ads as PurposeDecision
				setAnalytics(analyticsDecision)
				setAds(adsDecision)
				applyYandexLocationConsentDenied()
				applyYandexConsentForState(requirement, adsDecision)
				applyOptionalSdkPermissionsSync({
					analyticsAllowed: canEnableAnalytics(
						analyticsDecision,
						requirement,
					),
					adsAllowed: canEnableAds(adsDecision, requirement),
				})
			} else if (!requirement.requiresExplicitConsent) {
				// Development: optional SDKs follow store flags without a modal.
				setAnalytics('granted')
				setAds('granted')
				applyYandexLocationConsentDenied()
				applyYandexUserConsent('granted')
				applyOptionalSdkPermissionsSync({
					analyticsAllowed: true,
					adsAllowed: true,
				})
			} else {
				// Pending / outdated / corrupt — null is never permission.
				setAnalytics(null)
				setAds(null)
				failClosedOptionalSdks()
			}

			setReady(true)
		})()
		return () => {
			cancelled = true
		}
	}, [
		requirement.requiresExplicitConsent,
		requirement.restoresPersistedConsentOnColdStart,
	])

	const savePurposes = useCallback(
		async (input: { analytics: PurposeDecision; ads: PurposeDecision }) => {
			const generation = ++saveGeneration.current
			const previousAnalytics = analytics
			const previousAds = ads

			setPersistError(null)

			// Withdrawals / denials disable immediately. New grants wait for disk.
			const immediate = gatesWithoutNewGrants({
				analytics: input.analytics,
				ads: input.ads,
				previousAnalytics,
				previousAds,
				requirement,
			})
			applyYandexLocationConsentDenied()
			if (previousAds === 'granted' && input.ads === 'granted') {
				// Keep prior personalization / STANDARD ack until persist confirms.
				applyYandexConsentForState(requirement, 'granted')
			} else if (input.ads !== 'granted') {
				applyYandexUserConsentDenied()
			} else {
				applyYandexUserConsentDenied()
			}
			applyOptionalSdkPermissionsSync(immediate)

			// Optimistic UI for denials; grants show only after durable success.
			setAnalytics(
				input.analytics === 'denied' || previousAnalytics === 'granted'
					? input.analytics
					: previousAnalytics,
			)
			setAds(
				input.ads === 'denied' || previousAds === 'granted'
					? input.ads
					: previousAds,
			)

			try {
				// User consent persistence is gated; wipe-internal dual-deny
				// calls writePersistedPrivacyConsent directly (no nest).
				const writeResult = await runLocalDataWrite(async () => {
					return writePersistedPrivacyConsent(input)
				})
				if (!writeResult.ok) {
					// Wipe owns runtime state — do not re-enable SDKs.
					return
				}
				const saved = writeResult.value
				if (generation !== saveGeneration.current) {
					// A newer save owns the runtime gates — do not re-enable.
					return
				}
				setAnalytics(saved.analytics)
				setAds(saved.ads)
				setStorageStatus(saved.storageStatus)
				setUpdatedAtIso(saved.updatedAtIso)
				setPendingRetry(null)
				applyYandexLocationConsentDenied()
				applyYandexConsentForState(requirement, saved.ads)
				applyOptionalSdkPermissionsSync({
					analyticsAllowed: canEnableAnalytics(
						saved.analytics,
						requirement,
					),
					adsAllowed: canEnableAds(saved.ads, requirement),
				})
			} catch {
				if (generation !== saveGeneration.current) {
					return
				}
				// Persistence failure — fail closed; never leave unpersisted grants on.
				failClosedOptionalSdks()
				setAnalytics(null)
				setAds(null)
				setPersistError('persist_failed')
				setPendingRetry(input)
			}
		},
		[analytics, ads, requirement],
	)

	const retryPersist = useCallback(async () => {
		if (!pendingRetry) {
			return
		}
		await savePurposes(pendingRetry)
	}, [pendingRetry, savePurposes])

	const acceptAll = useCallback(async () => {
		await savePurposes({ analytics: 'granted', ads: 'granted' })
	}, [savePurposes])

	const declineOptional = useCallback(async () => {
		if (!requirement.regional.adsServingRequiresExplicitGrant) {
			// STANDARD: decline analytics only; keep monetization acknowledgment.
			await savePurposes({ analytics: 'denied', ads: 'granted' })
			return
		}
		await savePurposes({ analytics: 'denied', ads: 'denied' })
	}, [savePurposes, requirement.regional.adsServingRequiresExplicitGrant])

	const withdrawOptional = useCallback(async () => {
		if (!requirement.regional.adsServingRequiresExplicitGrant) {
			await savePurposes({ analytics: 'denied', ads: 'granted' })
			return
		}
		await savePurposes({ analytics: 'denied', ads: 'denied' })
	}, [savePurposes, requirement.regional.adsServingRequiresExplicitGrant])

	const pending = isConsentPending({ analytics, ads }, requirement)

	const value = useMemo<ConsentContextValue>(
		() => ({
			ready,
			analytics,
			ads,
			requirement,
			pending,
			analyticsAllowed,
			adsAllowed,
			storageStatus,
			persistError,
			pendingRetry,
			updatedAtIso,
			savePurposes,
			retryPersist,
			acceptAll,
			declineOptional,
			withdrawOptional,
		}),
		[
			ready,
			analytics,
			ads,
			requirement,
			pending,
			analyticsAllowed,
			adsAllowed,
			storageStatus,
			persistError,
			pendingRetry,
			updatedAtIso,
			savePurposes,
			retryPersist,
			acceptAll,
			declineOptional,
			withdrawOptional,
		],
	)

	return (
		<ConsentContext.Provider value={value}>
			{children}
		</ConsentContext.Provider>
	)
}

export function usePrivacyConsent (): ConsentContextValue {
	const value = useContext(ConsentContext)
	if (!value) {
		throw new Error('usePrivacyConsent requires PrivacyConsentProvider')
	}
	return value
}

/** Soft accessor for optional UI that may render outside the provider in tests. */
export function usePrivacyConsentOptional (): ConsentContextValue | null {
	return useContext(ConsentContext)
}

/** Test helper — inspect whether gates were newly enabled without persist. */
export function __peekOptionalSdkPermissionsForTests () {
	return getOptionalSdkPermissions()
}
