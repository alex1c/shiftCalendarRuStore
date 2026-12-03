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
	mayUsePlayBillingCountry,
	rememberPlayCountryCodeInSession,
} from './play-country'
import {
	resolveYandexUserConsentForPolicy,
} from './regional-ads-policy'
import {
	applyYandexLocationConsentDenied,
	applyYandexUserConsent,
	applyYandexUserConsentDenied,
} from './sdk-consent-bridge'
import type { UmpConsentSnapshot } from './ump/types'
import {
	isUmpPrivacyOptionsRequired,
	resolveUmpAdsDecision,
} from './ump/ump-policy'
// Note: google-ump-consent is loaded only inside usesGoogleUmp branches via
// dynamic import so inactive UMP never touches native module / network.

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
	/** Play + UMP: privacy options entry point required by Google form. */
	umpPrivacyOptionsRequired: boolean
	umpSnapshot: UmpConsentSnapshot | null
	admobApplicationIdConfigured: boolean
	savePurposes: (input: {
		analytics: PurposeDecision
		ads: PurposeDecision
	}) => Promise<void>
	retryPersist: () => Promise<void>
	acceptAll: () => Promise<void>
	declineOptional: () => Promise<void>
	withdrawOptional: () => Promise<void>
	openUmpPrivacyOptions: () => Promise<void>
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
}): {
	analyticsAllowed: boolean
	adsAllowed: boolean
	yandexUserConsent: boolean
} {
	const analyticsAllowed =
		input.analytics === 'granted' &&
		input.previousAnalytics === 'granted'
	const nextAdsAllowed = canEnableAds(input.ads, input.requirement)
	const previousAdsAllowed = canEnableAds(
		input.previousAds,
		input.requirement,
	)
	// Persist-before-grant: new advertising availability waits for disk.
	// Phase 9.5: personalization refuse may still keep adsAllowed true —
	// do not require ads === 'granted' when serve-after-refuse applies.
	const adsAllowed =
		nextAdsAllowed &&
		(previousAdsAllowed ||
			(input.previousAds != null &&
				input.requirement.regional.serveAdsWhenPersonalizationDenied &&
				input.ads === 'denied'))
	// Personalization signal is independent of adsAllowed.
	const yandexUserConsent = resolveYandexUserConsentForPolicy(
		input.requirement.regional,
		input.ads,
	)
	return { analyticsAllowed, adsAllowed, yandexUserConsent }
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

/**
 * Re-apply setUserConsent from the last UMP/TCF snapshot.
 * Analytics persist must never invent personalization grants.
 */
function applyYandexConsentFromUmpSnapshot (
	snapshot: UmpConsentSnapshot | null,
): void {
	const decision = resolveUmpAdsDecision(snapshot)
	if (decision.yandexUserConsent) {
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
		yandexUserConsent: false,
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
	const [umpSnapshot, setUmpSnapshot] = useState<UmpConsentSnapshot | null>(
		null,
	)
	const [admobApplicationIdConfigured, setAdmobApplicationIdConfigured] =
		useState(false)
	const saveGeneration = useRef(0)
	const storeId = getActiveStoreId()

	const [requirement, setRequirement] = useState<ConsentRequirement>(() =>
		resolveConsentRequirement({
			storeId,
			isProductionRuntime: isProductionRuntime(),
			explicitRegion: null,
			playCountryCode: null,
		}),
	)

	const umpPrivacyOptionsRequired = isUmpPrivacyOptionsRequired(umpSnapshot)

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

			// Phase 9.5: ephemeral Play Country for consent UI gating only.
			// Never persist / log / transmit / use for ads targeting.
			let playCountryCode: string | null = null
			if (mayUsePlayBillingCountry(storeId)) {
				try {
					const { fetchPlayCountryCode } = await import(
						'../../modules/play-billing-country/src'
					)
					playCountryCode = await fetchPlayCountryCode()
				} catch {
					playCountryCode = null
				}
			}
			if (cancelled) {
				return
			}
			rememberPlayCountryCodeInSession(playCountryCode)

			const nextRequirement = resolveConsentRequirement({
				storeId,
				isProductionRuntime: isProductionRuntime(),
				playCountryCode,
			})
			setRequirement(nextRequirement)

			const generation = getLocalDataClearGeneration()
			const persisted = await readPersistedPrivacyConsent()
			// Stale restore after wipe must never re-enable SDK permissions.
			if (cancelled) {
				return
			}
			if (!isLocalDataGenerationCurrent(generation)) {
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
				nextRequirement.restoresPersistedConsentOnColdStart &&
				!storageBroken &&
				isPersistedConsentValidForRestore(persisted)

			// Phase 9.3 UMP path — only when EXPO_PUBLIC_ENABLE_GOOGLE_UMP=1.
			if (nextRequirement.usesGoogleUmp) {
				const { bootstrapGoogleUmpForPlay } = await import(
					'./ump/ump-bootstrap'
				)
				const ump = await bootstrapGoogleUmpForPlay()
				if (cancelled || !isLocalDataGenerationCurrent(generation)) {
					return
				}
				setUmpSnapshot(ump.snapshot)
				setAdmobApplicationIdConfigured(ump.admobApplicationIdConfigured)

				const analyticsDecision: PurposeDecision | null = canRestore
					? (persisted.analytics as PurposeDecision)
					: null
				const adsDecision: PurposeDecision = ump.decision.adsAllowed
					? 'granted'
					: 'denied'

				setAnalytics(analyticsDecision)
				setAds(adsDecision)
				applyYandexLocationConsentDenied()
				if (ump.decision.yandexUserConsent) {
					applyYandexUserConsent('granted')
				} else {
					applyYandexUserConsentDenied()
				}
				applyOptionalSdkPermissionsSync({
					analyticsAllowed:
						analyticsDecision != null &&
						canEnableAnalytics(
							analyticsDecision,
							nextRequirement,
						),
					adsAllowed: ump.decision.adsAllowed,
					yandexUserConsent: ump.decision.yandexUserConsent,
				})
				setReady(true)
				return
			}

			if (canRestore) {
				const analyticsDecision = persisted.analytics as PurposeDecision
				const adsDecision = persisted.ads as PurposeDecision
				setAnalytics(analyticsDecision)
				setAds(adsDecision)
				applyYandexLocationConsentDenied()
				applyYandexConsentForState(nextRequirement, adsDecision)
				applyOptionalSdkPermissionsSync({
					analyticsAllowed: canEnableAnalytics(
						analyticsDecision,
						nextRequirement,
					),
					adsAllowed: canEnableAds(adsDecision, nextRequirement),
					yandexUserConsent: resolveYandexUserConsentForPolicy(
						nextRequirement.regional,
						adsDecision,
					),
				})
			} else if (!nextRequirement.requiresExplicitConsent) {
				setAnalytics('granted')
				setAds('granted')
				applyYandexLocationConsentDenied()
				applyYandexUserConsent('granted')
				applyOptionalSdkPermissionsSync({
					analyticsAllowed: true,
					adsAllowed: true,
					yandexUserConsent: resolveYandexUserConsentForPolicy(
						nextRequirement.regional,
						'granted',
					),
				})
			} else {
				setAnalytics(null)
				setAds(null)
				failClosedOptionalSdks()
			}

			setReady(true)
		})()
		return () => {
			cancelled = true
		}
	}, [storeId])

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
			if (requirement.usesGoogleUmp) {
				// UMP/TCF owns personalization; analytics writes must not remap it.
				applyYandexConsentFromUmpSnapshot(umpSnapshot)
			} else if (previousAds === 'granted' && input.ads === 'granted') {
				// Keep prior personalization / STANDARD ack until persist confirms.
				applyYandexConsentForState(requirement, 'granted')
			} else if (input.ads !== 'granted') {
				applyYandexUserConsentDenied()
			} else {
				applyYandexUserConsentDenied()
			}
			if (requirement.usesGoogleUmp) {
				const umpDecision = resolveUmpAdsDecision(umpSnapshot)
				applyOptionalSdkPermissionsSync({
					...immediate,
					yandexUserConsent: umpDecision.yandexUserConsent,
				})
			} else {
				applyOptionalSdkPermissionsSync(immediate)
			}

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
				if (requirement.usesGoogleUmp) {
					applyYandexConsentFromUmpSnapshot(umpSnapshot)
				} else {
					applyYandexConsentForState(requirement, saved.ads)
				}
				applyOptionalSdkPermissionsSync({
					analyticsAllowed: canEnableAnalytics(
						saved.analytics,
						requirement,
					),
					adsAllowed: requirement.usesGoogleUmp
						? resolveUmpAdsDecision(umpSnapshot).adsAllowed
						: canEnableAds(saved.ads, requirement),
					yandexUserConsent: requirement.usesGoogleUmp
						? resolveUmpAdsDecision(umpSnapshot).yandexUserConsent
						: resolveYandexUserConsentForPolicy(
							requirement.regional,
							saved.ads,
						),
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
		[analytics, ads, requirement, umpSnapshot],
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
		if (requirement.usesGoogleUmp) {
			await savePurposes({ analytics: 'denied', ads: 'granted' })
			return
		}
		if (!requirement.regional.personalizationRequiresExplicitGrant) {
			// STANDARD / US opt-out: decline analytics only; keep notice / default.
			await savePurposes({ analytics: 'denied', ads: 'granted' })
			return
		}
		// CONSENT_REQUIRED / AVAILABILITY_FIRST: refuse personalization;
		// ads may still serve under serveAdsWhenPersonalizationDenied.
		await savePurposes({ analytics: 'denied', ads: 'denied' })
	}, [
		savePurposes,
		requirement.usesGoogleUmp,
		requirement.regional.personalizationRequiresExplicitGrant,
	])

	const withdrawOptional = useCallback(async () => {
		if (requirement.usesGoogleUmp) {
			await savePurposes({ analytics: 'denied', ads: 'granted' })
			return
		}
		if (
			!requirement.regional.personalizationRequiresExplicitGrant &&
			!requirement.regional.showPersonalizationControl
		) {
			// STANDARD: no separable personalization control — keep notice ack.
			await savePurposes({ analytics: 'denied', ads: 'granted' })
			return
		}
		// Withdraw personalization (+ analytics). Not an ads kill switch.
		await savePurposes({ analytics: 'denied', ads: 'denied' })
	}, [
		savePurposes,
		requirement.usesGoogleUmp,
		requirement.regional.personalizationRequiresExplicitGrant,
		requirement.regional.showPersonalizationControl,
	])

	const openUmpPrivacyOptions = useCallback(async () => {
		if (!requirement.usesGoogleUmp) {
			return
		}
		try {
			const { showGoogleUmpPrivacyOptionsForm } = await import(
				'../../modules/google-ump-consent/src'
			)
			const next = await showGoogleUmpPrivacyOptionsForm()
			if (!next) {
				return
			}
			setUmpSnapshot(next)
			const decision = resolveUmpAdsDecision(next)
			const adsDecision: PurposeDecision = decision.adsAllowed
				? 'granted'
				: 'denied'
			setAds(adsDecision)
			applyYandexLocationConsentDenied()
			if (decision.yandexUserConsent) {
				applyYandexUserConsent('granted')
			} else {
				applyYandexUserConsentDenied()
			}
			applyOptionalSdkPermissionsSync({
				analyticsAllowed,
				adsAllowed: decision.adsAllowed,
				yandexUserConsent: decision.yandexUserConsent,
			})
		} catch {
			// Keep prior UMP / ads gates; privacy form failure is non-fatal.
		}
	}, [requirement.usesGoogleUmp, analyticsAllowed])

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
			umpPrivacyOptionsRequired,
			umpSnapshot,
			admobApplicationIdConfigured,
			savePurposes,
			retryPersist,
			acceptAll,
			declineOptional,
			withdrawOptional,
			openUmpPrivacyOptions,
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
			umpPrivacyOptionsRequired,
			umpSnapshot,
			admobApplicationIdConfigured,
			savePurposes,
			retryPersist,
			acceptAll,
			declineOptional,
			withdrawOptional,
			openUmpPrivacyOptions,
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
