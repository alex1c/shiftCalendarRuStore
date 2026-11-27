/**
 * Store-aware Yandex Mobile Ads configuration for «Мой график смен».
 *
 * RuStore keeps the approved production units.
 * Google Play logical placements are declared without inventing block IDs —
 * optional ads stay disabled until the consent phase + real cabinet units.
 *
 * Layering adapted from bloodPressureDiaryRuStore `src/config/ads.ts`
 * (SHA 8d74ef20); IDs and placement names are Shift Calendar specific.
 */

import type { StoreId } from './store'

/** Partner cabinet application id (UUID). Ad units are the runtime identifiers. */
export const YANDEX_ADS_APP_ID = 'e0b1b59c-bed2-4f4f-a8e3-b14603f56a32'

/** Official Yandex demo unit ids — used in __DEV__ to avoid production QA traffic. */
export const YANDEX_DEMO_UNITS = {
	banner: 'demo-banner-yandex',
	interstitial: 'demo-interstitial-yandex',
	rewarded: 'demo-rewarded-yandex',
} as const

/** Yandex demo / placeholder IDs that must never ship in production maps. */
export const YANDEX_DEMO_AD_ID_MARKERS = [
	'demo-banner-yandex',
	'demo-interstitial-yandex',
	'demo-rewarded-yandex',
	'R-M-DEMO',
] as const

/**
 * RuStore production units (cabinet 20020358) — do not invent replacements.
 * Sticky UI currently maps all main banners to the proven-working `-3` block.
 */
export const yandexAdsRustoreProduction = {
	banners: [
		'R-M-20020358-1',
		'R-M-20020358-2',
		'R-M-20020358-3',
		'R-M-20020358-4',
	] as const,
	interstitial: 'R-M-20020358-5',
	rewarded: 'R-M-20020358-6',
} as const

/**
 * Future Google Play logical placements (not Yandex IDs).
 * Values stay null until real Play-cabinet units are approved.
 */
export const GOOGLE_PLAY_LOGICAL_PLACEMENTS = [
	'GP_BANNER_CALENDAR',
	'GP_BANNER_TODAY',
	'GP_BANNER_STATS',
	'GP_BANNER_OTHER',
	'GP_INTERSTITIAL_SHARE',
	'GP_INTERSTITIAL_LAUNCH',
] as const

export type GooglePlayLogicalPlacement =
	(typeof GOOGLE_PLAY_LOGICAL_PLACEMENTS)[number]

export const yandexAdsGooglePlayProduction: Record<
	GooglePlayLogicalPlacement,
	string | null
> = {
	GP_BANNER_CALENDAR: null,
	GP_BANNER_TODAY: null,
	GP_BANNER_STATS: null,
	GP_BANNER_OTHER: null,
	GP_INTERSTITIAL_SHARE: null,
	GP_INTERSTITIAL_LAUNCH: null,
}

/**
 * Documented future Play interstitial policy (not implemented in Phase 1):
 * - sticky bottom banners on suitable screens
 * - interstitial after completed share flow
 * - interstitial eligibility every 10–15 cold launches
 * - shared frequency cap / safe-transition controller
 * - never on splash or during critical actions
 */
export const GOOGLE_PLAY_ADS_POLICY_NOTES = {
	bannerStyle: 'sticky_bottom',
	interstitialAfterShare: true,
	coldLaunchEligibilityRange: [10, 15] as const,
	sharedFrequencyCap: true,
	forbiddenSurfaces: ['splash', 'critical_actions', 'consent', 'onboarding'],
} as const

export type BannerPlacement =
	| 'calendar'
	| 'statistics'
	| 'more'
	| 'today'
	| 'notifications'

/**
 * Map calm / browse screens to RuStore production banner blocks.
 * Device QA: only R-M-20020358-3 delivered fill — all sticky placements share it.
 */
export const RUSTORE_BANNER_PLACEMENT_UNITS: Record<
	BannerPlacement,
	(typeof yandexAdsRustoreProduction.banners)[number]
> = {
	calendar: yandexAdsRustoreProduction.banners[2],
	statistics: yandexAdsRustoreProduction.banners[2],
	more: yandexAdsRustoreProduction.banners[2],
	today: yandexAdsRustoreProduction.banners[2],
	notifications: yandexAdsRustoreProduction.banners[2],
}

/** Maps UI banner placements to future Google Play logical names. */
export const GOOGLE_PLAY_BANNER_LOGICAL_BY_PLACEMENT: Record<
	BannerPlacement,
	GooglePlayLogicalPlacement
> = {
	calendar: 'GP_BANNER_CALENDAR',
	today: 'GP_BANNER_TODAY',
	statistics: 'GP_BANNER_STATS',
	more: 'GP_BANNER_OTHER',
	notifications: 'GP_BANNER_OTHER',
}

export type AdRuntimeVariant = 'production' | 'development'

/**
 * Resolves whether release-like ad IDs should be used.
 * Production prebuild sets APP_VARIANT=production; release JS also treats
 * `!__DEV__` as production so demo units never ship in release AABs.
 */
export function resolveAdRuntimeVariant (
	appVariant: string | undefined,
	isDev: boolean = __DEV__,
): AdRuntimeVariant {
	if (appVariant === 'production' || !isDev) {
		return 'production'
	}
	return 'development'
}

/** True when every Google Play production unit is still unconfigured. */
export function googlePlayProductionAdsConfigured (): boolean {
	return GOOGLE_PLAY_LOGICAL_PLACEMENTS.every(
		(key) => yandexAdsGooglePlayProduction[key] != null,
	)
}

/**
 * Resolves a production banner unit for the store, or null when disabled /
 * unconfigured (Google Play Phase 1).
 */
export function resolveProductionBannerUnitId (
	placement: BannerPlacement,
	storeId: StoreId,
): string | null {
	if (storeId === 'rustore') {
		return RUSTORE_BANNER_PLACEMENT_UNITS[placement]
	}
	const logical = GOOGLE_PLAY_BANNER_LOGICAL_BY_PLACEMENT[placement]
	return yandexAdsGooglePlayProduction[logical]
}

/**
 * Resolves a production interstitial unit for the store, or null when
 * disabled / unconfigured.
 */
export function resolveProductionInterstitialUnitId (
	storeId: StoreId,
): string | null {
	if (storeId === 'rustore') {
		return yandexAdsRustoreProduction.interstitial
	}
	// Share interstitial is the primary future Play unit; launch is secondary.
	return (
		yandexAdsGooglePlayProduction.GP_INTERSTITIAL_SHARE ??
		yandexAdsGooglePlayProduction.GP_INTERSTITIAL_LAUNCH
	)
}
