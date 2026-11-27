/**
 * Ads façade used by BannerAdSlot / interstitial controller.
 * Store-specific unit maps live in `src/config/ads.ts`.
 *
 * RuStore production behavior is preserved.
 * Google Play optional ads stay disabled (no invented block IDs).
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
} from '@/src/config/ads'

export { YANDEX_ADS_APP_ID, YANDEX_DEMO_UNITS }
export type { BannerPlacement }

/** @deprecated Prefer yandexAdsRustoreProduction — kept for existing tests. */
export const YANDEX_PRODUCTION_UNITS = yandexAdsRustoreProduction

/** @deprecated Prefer RUSTORE_BANNER_PLACEMENT_UNITS — kept for existing tests. */
export const BANNER_PLACEMENT_UNITS = RUSTORE_BANNER_PLACEMENT_UNITS

/** Whether this JS runtime should use demo units + SDK debug helpers. */
export function isAdsTestMode (isDev: boolean = __DEV__): boolean {
	return isDev
}

/**
 * True when the active store may initialize / request ads.
 * Google Play remains false until consent + real units land.
 */
export function areOptionalAdsEnabledForActiveStore (): boolean {
	return getActiveStoreConfig().optionalAdsEnabled
}

/**
 * Resolve the banner unit for a placement.
 * Returns null when the store disables ads or units are unconfigured.
 */
export function resolveBannerUnitId (
	placement: BannerPlacement,
	isDev: boolean = __DEV__,
): string | null {
	if (isAdsTestMode(isDev)) {
		// Dev always uses official demo units — never production traffic.
		return YANDEX_DEMO_UNITS.banner
	}
	if (!areOptionalAdsEnabledForActiveStore()) {
		return null
	}
	return resolveProductionBannerUnitId(placement, getActiveStoreId())
}

/** Resolve interstitial unit (demo in development; null when disabled). */
export function resolveInterstitialUnitId (
	isDev: boolean = __DEV__,
): string | null {
	if (isAdsTestMode(isDev)) {
		return YANDEX_DEMO_UNITS.interstitial
	}
	if (!areOptionalAdsEnabledForActiveStore()) {
		return null
	}
	return resolveProductionInterstitialUnitId(getActiveStoreId())
}

/** Rewarded id is reserved — not used in current UI. */
export function resolveRewardedUnitId (
	isDev: boolean = __DEV__,
): string | null {
	if (isAdsTestMode(isDev)) {
		return YANDEX_DEMO_UNITS.rewarded
	}
	if (!areOptionalAdsEnabledForActiveStore()) {
		return null
	}
	if (getActiveStoreId() === 'rustore') {
		return yandexAdsRustoreProduction.rewarded
	}
	return null
}
