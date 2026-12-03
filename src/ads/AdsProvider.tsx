/**
 * Ads React context — session policy, SDK init, protected flows, interstitial.
 * Initializes Yandex only after store channel + advertising availability allow it.
 *
 * Phase 9.8: MobileAds.setUserConsent follows authoritative personalization
 * (yandexUserConsent), never adsAllowed. Official GDPR:
 * https://ads.yandex.com/helpcenter/en/dev/android/gdpr
 */

import AsyncStorage from '@react-native-async-storage/async-storage'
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
import { AppState, Keyboard, type AppStateStatus } from 'react-native'

import {
	applyYandexLocationConsentDenied,
	applyYandexUserConsent,
} from '@/src/privacy/sdk-consent-bridge'
import {
	getOptionalSdkPermissions,
	getOptionalSdkSyncGeneration,
	subscribeOptionalSdkPermissions,
	type OptionalSdkPermissions,
} from '@/src/privacy/optional-sdk-sync'

import { ADS_FIRST_LAUNCH_STORAGE_KEY } from './adsStorageKeys'
import {
	areStoreAdsChannelEnabled,
	isAdsTestMode,
} from './adsConfig'
import {
	consumeLaunchOpportunity,
	createAdsSessionState,
	enterProtectedFlow,
	exitProtectedFlow,
	recordAdsInteraction,
	setAppActive,
	setKeyboardVisible,
	setOnboardingActive,
	setPendingLaunchOpportunity,
	setShareSheetActive,
	type AdsSessionState,
	type InterstitialTrigger,
} from './adsSessionPolicy'
import { recordMeaningfulColdLaunch } from './launchCounter'
import { tryShowInterstitial } from './interstitialController'
import { loadYandexAds } from './yandexAdsNative'

type AdsContextValue = {
	ready: boolean
	sdkAvailable: boolean
	session: AdsSessionState
	recordInteraction: (amount?: number) => void
	enterProtected: () => void
	exitProtected: () => void
	setOnboarding: (active: boolean) => void
	setShareSheet: (active: boolean) => void
	requestInterstitial: (trigger: InterstitialTrigger) => Promise<boolean>
	/** Persist that the user has reached main UI at least once. */
	markMainReached: () => Promise<void>
	/** Arm launch-threshold opportunity after cold-launch counter fires. */
	armLaunchOpportunity: () => void
}

const AdsContext = createContext<AdsContextValue>({
	ready: false,
	sdkAvailable: false,
	session: createAdsSessionState(),
	recordInteraction: () => undefined,
	enterProtected: () => undefined,
	exitProtected: () => undefined,
	setOnboarding: () => undefined,
	setShareSheet: () => undefined,
	requestInterstitial: async () => false,
	markMainReached: async () => undefined,
	armLaunchOpportunity: () => undefined,
})

type AdsProviderProps = {
	children: ReactNode
}

/**
 * Apply the authoritative personalization signal (not ads availability).
 * Force re-push so async init races cannot leave a stale granted value.
 */
function applyAuthoritativeYandexUserConsent (
	permissions: OptionalSdkPermissions = getOptionalSdkPermissions(),
): void {
	applyYandexUserConsent(
		permissions.yandexUserConsent ? 'granted' : 'denied',
		{ force: true },
	)
}

export function AdsProvider ({ children }: AdsProviderProps) {
	const [session, setSession] = useState<AdsSessionState>(() =>
		createAdsSessionState({ isFirstLaunchSession: true }),
	)
	const [ready, setReady] = useState(false)
	const [sdkAvailable, setSdkAvailable] = useState(false)
	const [adsAllowed, setAdsAllowed] = useState(
		() => getOptionalSdkPermissions().adsAllowed,
	)
	const [yandexUserConsent, setYandexUserConsent] = useState(
		() => getOptionalSdkPermissions().yandexUserConsent,
	)
	const sessionRef = useRef(session)
	const showingRef = useRef(false)
	const initGeneration = useRef(0)

	useEffect(() => {
		sessionRef.current = session
	}, [session])

	useEffect(() => {
		return subscribeOptionalSdkPermissions((next) => {
			setAdsAllowed(next.adsAllowed)
			setYandexUserConsent(next.yandexUserConsent)
			// Personalization signal always tracks sync — independent of adsAllowed.
			applyAuthoritativeYandexUserConsent(next)
			if (!next.adsAllowed) {
				initGeneration.current += 1
				setSdkAvailable(false)
				setSession((current) => consumeLaunchOpportunity(current))
			}
		})
	}, [])

	useEffect(() => {
		let cancelled = false
		void (async () => {
			try {
				const seen = await AsyncStorage.getItem(
					ADS_FIRST_LAUNCH_STORAGE_KEY,
				)
				if (!cancelled) {
					setSession((current) => ({
						...current,
						isFirstLaunchSession: seen !== '1',
					}))
				}
			} catch {
				// Default to cautious first-launch blocking.
			}

			const launch = await recordMeaningfulColdLaunch()
			if (!cancelled && launch.thresholdReached) {
				setSession((current) =>
					setPendingLaunchOpportunity(current, true),
				)
			}
		})()
		return () => {
			cancelled = true
		}
	}, [])

	useEffect(() => {
		const onAppState = (next: AppStateStatus) => {
			setSession((current) => setAppActive(current, next === 'active'))
		}
		const sub = AppState.addEventListener('change', onAppState)
		return () => {
			sub.remove()
		}
	}, [])

	useEffect(() => {
		const show = Keyboard.addListener('keyboardDidShow', () => {
			setSession((current) => setKeyboardVisible(current, true))
		})
		const hide = Keyboard.addListener('keyboardDidHide', () => {
			setSession((current) => setKeyboardVisible(current, false))
		})
		return () => {
			show.remove()
			hide.remove()
		}
	}, [])

	useEffect(() => {
		let cancelled = false
		const generation = ++initGeneration.current
		const syncGenerationAtStart = getOptionalSdkSyncGeneration()

		void (async () => {
			applyYandexLocationConsentDenied()
			// Always push personalization before any request / initialize.
			applyAuthoritativeYandexUserConsent()

			const channelEnabled = areStoreAdsChannelEnabled()
			const permissions = getOptionalSdkPermissions()
			if (!channelEnabled || !permissions.adsAllowed) {
				if (!cancelled && generation === initGeneration.current) {
					setSdkAvailable(false)
					setReady(true)
				}
				return
			}

			const sdk = loadYandexAds()
			if (!sdk) {
				if (!cancelled && generation === initGeneration.current) {
					setSdkAvailable(false)
					setReady(true)
				}
				return
			}

			try {
				if (isAdsTestMode()) {
					sdk.MobileAds.enableLogging(true)
					sdk.MobileAds.enableDebugErrorIndicator(true)
				}
				await sdk.MobileAds.initialize()
				// Stale / cancelled generations must not mutate availability or
				// re-push consent (Phase 9.8.1 — obsolete A after newer B).
				if (cancelled || generation !== initGeneration.current) {
					return
				}
				const live = getOptionalSdkPermissions()
				const stillAllowed =
					live.adsAllowed &&
					getOptionalSdkSyncGeneration() >= syncGenerationAtStart &&
					areStoreAdsChannelEnabled()
				// Re-apply personalization after await — refuse must win races.
				applyAuthoritativeYandexUserConsent(live)
				setSdkAvailable(stillAllowed)
			} catch {
				if (!cancelled && generation === initGeneration.current) {
					setSdkAvailable(false)
					applyAuthoritativeYandexUserConsent()
				}
			} finally {
				if (!cancelled && generation === initGeneration.current) {
					setReady(true)
				}
			}
		})()

		return () => {
			cancelled = true
		}
	}, [adsAllowed, yandexUserConsent])

	const recordInteraction = useCallback((amount: number = 1) => {
		setSession((current) => recordAdsInteraction(current, amount))
	}, [])

	const enterProtected = useCallback(() => {
		setSession((current) => enterProtectedFlow(current))
	}, [])

	const exitProtected = useCallback(() => {
		setSession((current) => exitProtectedFlow(current))
	}, [])

	const setOnboarding = useCallback((active: boolean) => {
		setSession((current) => setOnboardingActive(current, active))
	}, [])

	const setShareSheet = useCallback((active: boolean) => {
		setSession((current) => setShareSheetActive(current, active))
	}, [])

	const armLaunchOpportunity = useCallback(() => {
		setSession((current) => setPendingLaunchOpportunity(current, true))
	}, [])

	const markMainReached = useCallback(async () => {
		try {
			await AsyncStorage.setItem(ADS_FIRST_LAUNCH_STORAGE_KEY, '1')
		} catch {
			// Ignore persistence failures.
		}
	}, [])

	const requestInterstitial = useCallback(async (
		trigger: InterstitialTrigger,
	) => {
		if (!adsAllowed || !areStoreAdsChannelEnabled()) {
			return false
		}
		if (showingRef.current) {
			return false
		}
		showingRef.current = true
		const syncGenerationAtStart = getOptionalSdkSyncGeneration()
		try {
			const snapshot = sessionRef.current
			const { result, state: next } = await tryShowInterstitial(
				snapshot,
				trigger,
				{
					getCurrentState: () => sessionRef.current,
					shouldAbort: () =>
						!getOptionalSdkPermissions().adsAllowed ||
						getOptionalSdkSyncGeneration() !== syncGenerationAtStart ||
						!areStoreAdsChannelEnabled(),
				},
			)
			// Controller already merged impression fields onto live state.
			setSession(next)
			sessionRef.current = next
			return result.shown
		} finally {
			showingRef.current = false
		}
	}, [adsAllowed])

	const value = useMemo<AdsContextValue>(
		() => ({
			ready,
			sdkAvailable,
			session,
			recordInteraction,
			enterProtected,
			exitProtected,
			setOnboarding,
			setShareSheet,
			requestInterstitial,
			markMainReached,
			armLaunchOpportunity,
		}),
		[
			ready,
			sdkAvailable,
			session,
			recordInteraction,
			enterProtected,
			exitProtected,
			setOnboarding,
			setShareSheet,
			requestInterstitial,
			markMainReached,
			armLaunchOpportunity,
		],
	)

	return (
		<AdsContext.Provider value={value}>{children}</AdsContext.Provider>
	)
}

export function useAds (): AdsContextValue {
	return useContext(AdsContext)
}
