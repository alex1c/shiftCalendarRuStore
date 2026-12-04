/**
 * Public config surface — store identity, release metadata, ads maps.
 */

export {
	getActiveStoreConfig,
	getActiveStoreId,
	requiresExplicitStoreId,
	setActiveStoreIdForTests,
} from './active-store'
export {
	GOOGLE_PLAY_ADS_POLICY_NOTES,
	GOOGLE_PLAY_BANNER_LOGICAL_BY_PLACEMENT,
	GOOGLE_PLAY_LOGICAL_PLACEMENTS,
	RUSTORE_BANNER_PLACEMENT_UNITS,
	YANDEX_ADS_APP_ID,
	YANDEX_DEMO_AD_ID_MARKERS,
	YANDEX_DEMO_UNITS,
	googlePlayProductionAdsConfigured,
	resolveAdRuntimeVariant,
	resolveProductionBannerUnitId,
	resolveProductionInterstitialUnitId,
	yandexAdsGooglePlayProduction,
	yandexAdsRustoreProduction,
	RUSTORE_LEGACY_INACTIVE_BANNER_UNITS,
	RUSTORE_LOGICAL_PLACEMENTS,
	RUSTORE_LOGICAL_ACTIVE_UNITS,
	type AdRuntimeVariant,
	type BannerPlacement,
	type GooglePlayLogicalPlacement,
	type RustoreLogicalPlacement,
} from './ads'
export {
	buildSupportMailtoUrl,
	releaseConfig,
	releaseIdentity,
} from './release'
export {
	ANDROID_PACKAGE_ID,
	PUBLISHED_PRIVACY_POLICY_URL,
	PLANNED_PRIVACY_POLICY_URL,
	PUBLISHED_RUSTORE_PRIVACY_POLICY_URL,
	STORE_CONFIGS,
	getStoreConfig,
	isGooglePlayAppUrl,
	isRustoreAppUrl,
	resolveStoreConfig,
	resolveStoreId,
	type PrivacyPolicyUrlStatus,
	type ResolveStoreIdOptions,
	type StoreConfig,
	type StoreId,
} from './store'
