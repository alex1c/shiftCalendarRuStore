/**
 * Production release metadata shared by About, PDF, validation, and docs.
 * Store-specific URLs come from `getActiveStoreConfig()` / STORE_CONFIGS.
 *
 * Pattern adapted from bloodPressureDiaryRuStore `src/config/release.ts`
 * (SHA 8d74ef20) — Shift Calendar identity only.
 */

import { getActiveStoreConfig } from './active-store'
import { ANDROID_PACKAGE_ID } from './store'

/** Static identity shared across stores (version bump is a later phase). */
export const releaseIdentity = {
	appDisplayName: 'Мой график смен',
	androidPackage: ANDROID_PACKAGE_ID,
	versionName: '1.0.2',
	versionCode: 3,
	developerName: 'ForestMusic',
	iconMasterAsset: 'assets/icon_gpt.png',
	appMetricaApplicationId: '6355141',
} as const

/**
 * Live release metadata — support/privacy/store URLs follow the active store.
 * Kept as a getter object so tests can override the active store.
 */
export const releaseConfig = {
	get appDisplayName () {
		return getActiveStoreConfig().appDisplayName
	},
	get androidPackage () {
		return releaseIdentity.androidPackage
	},
	get versionName () {
		return releaseIdentity.versionName
	},
	get versionCode () {
		return releaseIdentity.versionCode
	},
	get developerName () {
		return releaseIdentity.developerName
	},
	get developerUrl () {
		return getActiveStoreConfig().developerUrl
	},
	get otherAppsUrl () {
		return getActiveStoreConfig().otherAppsUrl
	},
	get supportEmail () {
		return getActiveStoreConfig().supportEmail
	},
	get privacyPolicyUrl () {
		return getActiveStoreConfig().privacyPolicyUrl
	},
	get privacyPolicyUrlStatus () {
		return getActiveStoreConfig().privacyPolicyUrlStatus
	},
	get appUrl () {
		return getActiveStoreConfig().appUrl
	},
	get appUrlVerifiedLive () {
		return getActiveStoreConfig().appUrlVerifiedLive
	},
	get pdfAppUrl () {
		return getActiveStoreConfig().pdfAppUrl
	},
	get pdfDownloadLabel () {
		return getActiveStoreConfig().pdfDownloadLabel
	},
	get storeId () {
		return getActiveStoreConfig().storeId
	},
	get storeName () {
		return getActiveStoreConfig().storeName
	},
	get optionalAdsEnabled () {
		return getActiveStoreConfig().optionalAdsEnabled
	},
	get optionalAnalyticsEnabled () {
		return getActiveStoreConfig().optionalAnalyticsEnabled
	},
	get appMetricaApplicationId () {
		return releaseIdentity.appMetricaApplicationId
	},
} as const

/** Opens developer contact in the system mail client. */
export function buildSupportMailtoUrl (subject?: string): string {
	const base = `mailto:${releaseConfig.supportEmail}`
	if (!subject) {
		return base
	}
	return `${base}?subject=${encodeURIComponent(subject)}`
}
