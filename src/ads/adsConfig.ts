/**
 * Ads façade used by BannerAdSlot / interstitial controller.
 * Store-specific unit maps live in `src/config/ads.ts`.
 *
 * Runtime ads require BOTH:
 * - store.optionalAdsEnabled (Play monetized channel on after F4 final)
 * - consent ads purpose granted (UNKNOWN/EEA refuse keep SDK init off)
 *
 * Configured GP production IDs must never bypass the channel flag.
 * Authoritative app identity (embedded extra.appVariant) hard-denies QA
 * demo overrides whenever the build is production — conflicting
 * EXPO_PUBLIC_* flags cannot reopen demo units.
 */

import { getActiveStoreConfig, getActiveStoreId } from '@/src/config/active-store'
import {
	isProductionAppIdentity,
	isQaAppIdentity,
	resolveAuthoritativeAppVariant,
} from '@/src/config/app-identity'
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
 * Dedicated internal QA APK build.
 * Uses authoritative embedded identity — never EXPO_PUBLIC alone.
 */
export function isInternalQaBuild (): boolean {
	return isQaAppIdentity(resolveAuthoritativeAppVariant())
}

/**
 * QA commercial inventory verification (Phase 9.4).
 * QA package only + EXPO_PUBLIC_QA_COMMERCIAL_ADS=1 → real R-M-… units.
 * Never activates on production identity. Isolated from ordinary demo QA.
 */
export function isQaCommercialAdsVerificationEnabled (
	isDev: boolean = __DEV__,
): boolean {
	if (isProductionAppIdentity()) {
		return false
	}
	if (process.env.EXPO_PUBLIC_QA_COMMERCIAL_ADS !== '1') {
		return false
	}
	// Standalone QA APK only — not Metro __DEV__ casual sessions.
	return isInternalQaBuild() && !isDev
}

/** Whether this JS runtime should use demo units + SDK debug helpers. */
export function isAdsTestMode (isDev: boolean = __DEV__): boolean {
	// Production identity never uses demo units, even if public flags conflict.
	if (isProductionAppIdentity()) {
		return false
	}
	// Commercial verification QA uses real partner units (bounded owner VPN).
	if (isQaCommercialAdsVerificationEnabled(isDev)) {
		return false
	}
	return isDev || isInternalQaBuild()
}

/**
 * QA override for demo ads on a store whose production channel is off.
 * Allowed only in Metro `__DEV__` or the internal QA APK.
 * Hard-denied whenever authoritative identity is production — including
 * Codex conflict: APP_VARIANT=production + EXPO_PUBLIC_APP_VARIANT=qa.
 */
export function isQaDemoAdsOverrideEnabled (
	isDev: boolean = __DEV__,
): boolean {
	if (isProductionAppIdentity()) {
		return false
	}
	if (process.env.EXPO_PUBLIC_QA_DEMO_ADS !== '1') {
		return false
	}
	return isDev || isInternalQaBuild()
}

/**
 * Store-level ads channel flag (Play monetized after F4; consent still gates).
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
