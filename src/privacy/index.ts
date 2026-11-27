/**
 * Privacy / consent public surface.
 */

export { BLOCKED_MEDIATION_PARTNERS_UNTIL_APPROVAL, resolveConsentRuntimeSnapshot } from './cmp-adapter'
export { clearAllLocalAppData } from './clear-local-data'
export {
	ConsentModal,
} from './ConsentModal'
export {
	PrivacyConsentProvider,
	usePrivacyConsent,
	usePrivacyConsentOptional,
} from './consent-context'
export {
	clearPersistedPrivacyConsent,
	getConsentStorageKeysForTests,
	isPersistedConsentValidForRestore,
	readPersistedPrivacyConsent,
	resetConsentWriteQueueForTests,
	writePersistedPrivacyConsent,
} from './consent-persistence'
export {
	canEnableAds,
	canEnableAnalytics,
	isConsentPending,
	resolveConsentRequirement,
	snapshotFromPurposes,
} from './consent-policy'
export {
	canServeAdsUnderRegionalPolicy,
	isRegionalModeVerifiedForRuntime,
	parsePrivacyRegionCode,
	preferredModeForRegion,
	readExplicitPrivacyRegionFromEnv,
	resolveRegionalAdsPolicy,
	resolveYandexUserConsentForPolicy,
	type PrivacyRegionCode,
	type RegionalAdsMode,
	type RegionalAdsPolicyDecision,
} from './regional-ads-policy'
export {
	CONSENT_POLICY_VERSION,
	CONSENT_SCHEMA_VERSION,
	type ConsentPurposeState,
	type ConsentStorageStatus,
	type PersistedPrivacyConsent,
	type PurposeDecision,
} from './consent-types'
export {
	applyOptionalSdkPermissionsSync,
	getOptionalSdkPermissions,
	getOptionalSdkSyncGeneration,
	resetOptionalSdkSyncForTests,
	subscribeOptionalSdkPermissions,
} from './optional-sdk-sync'
export {
	applyYandexLocationConsentDenied,
	applyYandexUserConsent,
	applyYandexUserConsentDenied,
	mayInitializeAds,
	mayInitializeAnalytics,
	resolveYandexUserConsentFlag,
	resetSdkConsentBridgeForTests,
} from './sdk-consent-bridge'
export { listAppOwnedAsyncStorageKeys } from './clear-local-data'
export { getPrivacyUiStrings, type PrivacyUiLocale } from './strings'
