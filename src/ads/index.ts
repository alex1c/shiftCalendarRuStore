/**
 * Public ads module surface.
 */

export {
	BANNER_PLACEMENT_UNITS,
	YANDEX_ADS_APP_ID,
	YANDEX_DEMO_UNITS,
	YANDEX_PRODUCTION_UNITS,
	areOptionalAdsEnabledForActiveStore,
	areStoreAdsChannelEnabled,
	isAdsTestMode,
	isInternalQaBuild,
	isQaDemoAdsOverrideEnabled,
	resolveBannerUnitId,
	resolveInterstitialUnitId,
	resolveRewardedUnitId,
	type BannerPlacement,
} from './adsConfig'
export { AdsProvider, useAds } from './AdsProvider'
export { AdsLifecycleBridge } from './AdsLifecycleBridge'
export { BannerAdSlot } from './BannerAdSlot'
export {
	INTERSTITIAL_GLOBAL_COOLDOWN_MS,
	getInterstitialGlobalCooldownMs,
	INTERSTITIAL_MAX_PER_SESSION,
	INTERSTITIAL_MIN_INTERACTIONS,
	INTERSTITIAL_MIN_SESSION_MS,
	consumeLaunchOpportunity,
	createAdsSessionState,
	evaluateInterstitialEligibility,
	enterProtectedFlow,
	exitProtectedFlow,
	markInterstitialShown,
	recordAdsInteraction,
	setAppActive,
	setKeyboardVisible,
	setOnboardingActive,
	setPendingLaunchOpportunity,
	setShareSheetActive,
	type AdsSessionState,
	type InterstitialDecision,
	type InterstitialTrigger,
} from './adsSessionPolicy'
export {
	ADS_LAUNCH_COUNTER_STORAGE_KEY,
	LAUNCH_THRESHOLD_MAX,
	LAUNCH_THRESHOLD_MIN,
	getLaunchThresholdBounds,
	applyColdLaunchIncrement,
	clearLaunchCounterState,
	pickLaunchThreshold,
	readLaunchCounterState,
	recordMeaningfulColdLaunch,
	resetColdLaunchRuntimeFlagForTests,
	writeLaunchCounterState,
} from './launchCounter'
export { tryShowInterstitial } from './interstitialController'
export {
	useAdsProtectedFlow,
	useAdsProtectionFlag,
} from './useAdsProtectedFlow'
