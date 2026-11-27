/**
 * Ads façade used by BannerAdSlot / interstitial controller.
 * Store-specific unit maps live in `src/config/ads.ts`.
 *
 * Runtime ads require BOTH:
 * - store.optionalAdsEnabled (Google Play stays false until owner approval)
 * - consent ads purpose granted (or development gate bypass)
 *
 * Configured GP production IDs must never bypass the channel flag.
 */

import { getActiveStoreConfig, getActiveStoreId } from '@/src/config/active-store'
import {
	RUSTORE_BANNER_PLACEMENT_UNITS,
	YANDEX_ADS_APP_ID,
	YANDEX_DEMO_UNITS,
	yandexAdsRustoreProduction,
	resolveProductionBannerUnitId,
	resolveProductionInterstitialUnitId,
	type BannerPlacement,
	type InterstitialUnitKind,
} from '@/src/config/ads'
import { getOptionalSdkPermissions } from '@/src/privacy/optional-sdk-sync'

export { YANDEX_ADS_APP_ID, YANDEX_DEMO_UNITS }
export type { BannerPlacement }

/** @deprecated Prefer yandexAdsRustoreProduction — kept for existing tests. */
export const YANDEX_PRODUCTION_UNITS = yandexAdsRustoreProduction

/** @deprecated Prefer RUSTORE_BANNER_PLACEMENT_UNITS — kept for existing tests. */
export const BANNER_PLACEMENT_UNITS = RUSTORE_BANNER_PLACEMENT_UNITS

/**
 * Dedicated internal QA APK build (`APP_VARIANT=qa`).
 * Compile-time EXPO_PUBLIC_APP_VARIANT is inlined by Metro — production
 * release builds must never set this to `qa`.
 */
export function isInternalQaBuild (): boolean {
	return process.env.EXPO_PUBLIC_APP_VARIANT === 'qa'
}

/** Whether this JS runtime should use demo units + SDK debug helpers. */
export function isAdsTestMode (isDev: boolean = __DEV__): boolean {
	return isDev || isInternalQaBuild()
}

/**
 * QA override for demo ads on a store whose production channel is off.
 * Allowed only in Metro `__DEV__` or the internal QA APK.
 * Impossible in production: `EXPO_PUBLIC_APP_VARIANT=production` or any
 * non-dev / non-qa release where the env flag is absent.
 */
export function isQaDemoAdsOverrideEnabled (
	isDev: boolean = __DEV__,
): boolean {
	if (process.env.EXPO_PUBLIC_APP_VARIANT === 'production') {
		return false
	}
	if (process.env.EXPO_PUBLIC_QA_DEMO_ADS !== '1') {
		return false
	}
	return isDev || isInternalQaBuild()
}

/**
 * Store-level ads channel flag (Play stays off until owner approves).
 */
export function areStoreAdsChannelEnabled (): boolean {
	if (getActiveStoreConfig().optionalAdsEnabled) {
		return true
	}
	return isQaDemoAdsOverrideEnabled()
}

/**
 * True when store channel + consent allow ads requests.
 */
export function areOptionalAdsEnabledForActiveStore (): boolean {
	if (!areStoreAdsChannelEnabled()) {
		return false
	}
	return getOptionalSdkPermissions().adsAllowed
}

/**
 * Resolve the banner unit for a placement.
 * Returns null when the store/consent disables ads or units are unconfigured.
 */
export function resolveBannerUnitId (
	placement: BannerPlacement,
	isDev: boolean = __DEV__,
): string | null {
	if (!areOptionalAdsEnabledForActiveStore()) {
		return null
	}
	if (isAdsTestMode(isDev)) {
		return YANDEX_DEMO_UNITS.banner
	}
	return resolveProductionBannerUnitId(placement, getActiveStoreId())
}

function interstitialKindFromTrigger (
	trigger?: string,
): InterstitialUnitKind {
	return trigger === 'launch_threshold' ? 'launch' : 'share'
}

/** Resolve interstitial unit (null when disabled). */
export function resolveInterstitialUnitId (
	isDev: boolean = __DEV__,
	trigger?: string,
): string | null {
	if (!areOptionalAdsEnabledForActiveStore()) {
		return null
	}
	if (isAdsTestMode(isDev)) {
		return YANDEX_DEMO_UNITS.interstitial
	}
	return resolveProductionInterstitialUnitId(
		getActiveStoreId(),
		interstitialKindFromTrigger(trigger),
	)
}

/** Rewarded id is reserved — not used in current UI. */
export function resolveRewardedUnitId (
	isDev: boolean = __DEV__,
): string | null {
	if (!areOptionalAdsEnabledForActiveStore()) {
		return null
	}
	if (isAdsTestMode(isDev)) {
		return YANDEX_DEMO_UNITS.rewarded
	}
	if (getActiveStoreId() === 'rustore') {
		return yandexAdsRustoreProduction.rewarded
	}
	return null
}
