/**
 * App-wide privacy consent gate — durable restore of valid decisions.
 *
 * Owner model (Phase 2): independent ads + analytics; restore on cold start;
 * fail closed on corrupt storage; no every-launch dialog when a valid record exists.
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

import {
	isPersistedConsentValidForRestore,
	readPersistedPrivacyConsent,
	writePersistedPrivacyConsent,
	type PersistedPrivacyConsent,
	type PurposeDecision,
} from './consent-persistence'
import {
	isConsentPending,
	resolveConsentRequirement,
	type ConsentRequirement,
} from './consent-policy'
import {
	applyOptionalSdkPermissionsSync,
	subscribeOptionalSdkPermissions,
} from './optional-sdk-sync'
import {
	applyYandexLocationConsentDenied,
	applyYandexUserConsent,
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
		let cancelled = false
		void (async () => {
			// ZERO LOCATION — deny advertising location consent every cold start.
			applyYandexLocationConsentDenied()

			const persisted = await readPersistedPrivacyConsent()
			if (cancelled) {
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
				applyYandexUserConsent(adsDecision)
				applyOptionalSdkPermissionsSync({
					analyticsAllowed: analyticsDecision === 'granted',
					adsAllowed: adsDecision === 'granted',
				})
			} else if (!requirement.requiresExplicitConsent) {
				// Development: optional SDKs follow store flags without a modal.
				setAnalytics('granted')
				setAds('granted')
				applyYandexUserConsent('granted')
				applyOptionalSdkPermissionsSync({
					analyticsAllowed: true,
					adsAllowed: true,
				})
			} else {
				// Fail closed — pending until explicit save.
				setAnalytics(null)
				setAds(null)
				applyOptionalSdkPermissionsSync({
					analyticsAllowed: false,
					adsAllowed: false,
				})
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

			setAnalytics(input.analytics)
			setAds(input.ads)
			setPersistError(null)
			setPendingRetry(null)
			applyYandexLocationConsentDenied()
			applyYandexUserConsent(input.ads)
			applyOptionalSdkPermissionsSync({
				analyticsAllowed: input.analytics === 'granted',
				adsAllowed: input.ads === 'granted',
			})

			try {
				const saved = await writePersistedPrivacyConsent(input)
				if (generation !== saveGeneration.current) {
					return
				}
				setStorageStatus(saved.storageStatus)
				setUpdatedAtIso(saved.updatedAtIso)
			} catch {
				if (generation !== saveGeneration.current) {
					return
				}
				setPersistError('persist_failed')
				setPendingRetry(input)
			}
		},
		[],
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
		await savePurposes({ analytics: 'denied', ads: 'denied' })
	}, [savePurposes])

	const withdrawOptional = useCallback(async () => {
		await savePurposes({ analytics: 'denied', ads: 'denied' })
	}, [savePurposes])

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
