/**
 * Store-aware Yandex Mobile Ads configuration for «Мой график смен».
 *
 * RuStore keeps the approved production units (sticky banners share -3).
 * Google Play production IDs `-7…-12` (cabinet PASS). Channel on after F4
 * final; resolution still null when consent denies ads / SDK init restricted.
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
 * RuStore production units (cabinet 20020358) — Phase R1 final mapping.
 *
 * Active runtime: banners `-3`, share interstitial `-5`, launch interstitial `-13`.
 * Legacy banner IDs `-1` / `-2` / `-4` remain listed for inventory audits only —
 * do **not** reactivate them in placement maps.
 * Rewarded `-6` stays reserved — not shown in 1.1.0 UI.
 * Google Play units `-7…-12` must never appear in RuStore maps.
 */
export const yandexAdsRustoreProduction = {
	banners: [
		'R-M-20020358-1',
		'R-M-20020358-2',
		'R-M-20020358-3',
		'R-M-20020358-4',
	] as const,
	/** Share-return interstitial (approved baseline unit). */
	interstitial: 'R-M-20020358-5',
	/** Periodic cold-launch interstitial (owner-activated 2026-12-04). */
	interstitialLaunch: 'R-M-20020358-13',
	rewarded: 'R-M-20020358-6',
} as const

/** Legacy RuStore banner IDs — inventory only; never wire into active placements. */
export const RUSTORE_LEGACY_INACTIVE_BANNER_UNITS = [
	yandexAdsRustoreProduction.banners[0],
	yandexAdsRustoreProduction.banners[1],
	yandexAdsRustoreProduction.banners[3],
] as const

/**
 * RuStore logical placements (Phase R1 final).
 * Banners share `-3`; share-return uses `-5`; launch uses dedicated `-13`.
 * Both interstitial triggers still share cooldown + session cap in adsSessionPolicy.
 */
export const RUSTORE_LOGICAL_PLACEMENTS = [
	'RS_BANNER_CALENDAR',
	'RS_BANNER_TODAY',
	'RS_BANNER_STATS',
	'RS_BANNER_OTHER',
	'RS_INTERSTITIAL_SHARE',
	'RS_INTERSTITIAL_LAUNCH',
] as const

export type RustoreLogicalPlacement =
	(typeof RUSTORE_LOGICAL_PLACEMENTS)[number]

/**
 * Active RuStore logical → unit map (owner-approved 2026-12-04).
 * Google Play units `-7…-12` must never appear here.
 */
export const RUSTORE_LOGICAL_ACTIVE_UNITS: Record<
	RustoreLogicalPlacement,
	string
> = {
	RS_BANNER_CALENDAR: yandexAdsRustoreProduction.banners[2],
	RS_BANNER_TODAY: yandexAdsRustoreProduction.banners[2],
	RS_BANNER_STATS: yandexAdsRustoreProduction.banners[2],
	RS_BANNER_OTHER: yandexAdsRustoreProduction.banners[2],
	RS_INTERSTITIAL_SHARE: yandexAdsRustoreProduction.interstitial,
	RS_INTERSTITIAL_LAUNCH: yandexAdsRustoreProduction.interstitialLaunch,
}

/**
 * Google Play logical placements → real cabinet units (Phase 3).
 * Channel flag `optionalAdsEnabled` still gates runtime resolution.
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
	string
> = {
	GP_BANNER_CALENDAR: 'R-M-20020358-7',
	GP_BANNER_TODAY: 'R-M-20020358-8',
	GP_BANNER_STATS: 'R-M-20020358-9',
	GP_BANNER_OTHER: 'R-M-20020358-10',
	GP_INTERSTITIAL_SHARE: 'R-M-20020358-11',
	GP_INTERSTITIAL_LAUNCH: 'R-M-20020358-12',
}

/** Policy notes mirrored by interstitial / launch controllers. */
export const GOOGLE_PLAY_ADS_POLICY_NOTES = {
	bannerStyle: 'sticky_bottom',
	interstitialAfterShare: true,
	coldLaunchEligibilityRange: [10, 15] as const,
	sharedFrequencyCap: true,
	forbiddenSurfaces: [
		'splash',
		'critical_actions',
		'consent',
		'onboarding',
		'learning',
		'privacy',
	],
} as const

/**
 * UI banner placements for suitable normal screens.
 * Protected exclusions (onboarding, learning, privacy, consent) have no entry.
 */
export type BannerPlacement =
	| 'calendar'
	| 'today'
	| 'statistics'
	| 'more'
	| 'profiles'
	| 'my_schedule'
	| 'salary'
	| 'salary_settings'
	| 'notifications'
	| 'backup'
	| 'edit_day'
	| 'about'
	| 'compare'

/**
 * Map calm / browse screens to RuStore production banner blocks.
 * Owner decision: all eligible sticky placements use R-M-20020358-3 only.
 */
export const RUSTORE_BANNER_PLACEMENT_UNITS: Record<
	BannerPlacement,
	(typeof yandexAdsRustoreProduction.banners)[number]
> = {
	calendar: yandexAdsRustoreProduction.banners[2],
	today: yandexAdsRustoreProduction.banners[2],
	statistics: yandexAdsRustoreProduction.banners[2],
	more: yandexAdsRustoreProduction.banners[2],
	profiles: yandexAdsRustoreProduction.banners[2],
	my_schedule: yandexAdsRustoreProduction.banners[2],
	salary: yandexAdsRustoreProduction.banners[2],
	salary_settings: yandexAdsRustoreProduction.banners[2],
	notifications: yandexAdsRustoreProduction.banners[2],
	backup: yandexAdsRustoreProduction.banners[2],
	edit_day: yandexAdsRustoreProduction.banners[2],
	about: yandexAdsRustoreProduction.banners[2],
	compare: yandexAdsRustoreProduction.banners[2],
}

/** Maps UI banner placements to Google Play logical names. */
export const GOOGLE_PLAY_BANNER_LOGICAL_BY_PLACEMENT: Record<
	BannerPlacement,
	GooglePlayLogicalPlacement
> = {
	calendar: 'GP_BANNER_CALENDAR',
	today: 'GP_BANNER_TODAY',
	statistics: 'GP_BANNER_STATS',
	more: 'GP_BANNER_OTHER',
	profiles: 'GP_BANNER_OTHER',
	my_schedule: 'GP_BANNER_OTHER',
	salary: 'GP_BANNER_OTHER',
	salary_settings: 'GP_BANNER_OTHER',
	notifications: 'GP_BANNER_OTHER',
	backup: 'GP_BANNER_OTHER',
	edit_day: 'GP_BANNER_OTHER',
	about: 'GP_BANNER_OTHER',
	compare: 'GP_BANNER_OTHER',
}

export type AdRuntimeVariant = 'production' | 'development'

export type InterstitialUnitKind = 'share' | 'launch'

/**
 * Resolves whether release-like ad IDs should be used.
 * Production prebuild sets APP_VARIANT=production; release JS also treats
 * `!__DEV__` as production so demo units never ship in release AABs.
 * Internal `qa` APKs always stay on demo units.
 */
export function resolveAdRuntimeVariant (
	appVariant: string | undefined,
	isDev: boolean = __DEV__,
): AdRuntimeVariant {
	if (appVariant === 'qa') {
		return 'development'
	}
	if (appVariant === 'production' || !isDev) {
		return 'production'
	}
	return 'development'
}

/** True when every Google Play production unit string is configured. */
export function googlePlayProductionAdsConfigured (): boolean {
	return GOOGLE_PLAY_LOGICAL_PLACEMENTS.every(
		(key) =>
			typeof yandexAdsGooglePlayProduction[key] === 'string' &&
			yandexAdsGooglePlayProduction[key].length > 0,
	)
}

/**
 * Resolves a production banner unit for the store.
 * Callers must still gate on store channel + consent (adsConfig façade).
 */
export function resolveProductionBannerUnitId (
	placement: BannerPlacement,
	storeId: StoreId,
): string | null {
	if (storeId === 'rustore') {
		return RUSTORE_BANNER_PLACEMENT_UNITS[placement]
	}
	const logical = GOOGLE_PLAY_BANNER_LOGICAL_BY_PLACEMENT[placement]
	return yandexAdsGooglePlayProduction[logical] ?? null
}

/**
 * Resolves a production interstitial unit for the store + trigger kind.
 */
export function resolveProductionInterstitialUnitId (
	storeId: StoreId,
	kind: InterstitialUnitKind = 'share',
): string | null {
	if (storeId === 'rustore') {
		// Share → `-5`, launch → `-13`; shared cooldown/session cap elsewhere.
		return kind === 'launch'
			? RUSTORE_LOGICAL_ACTIVE_UNITS.RS_INTERSTITIAL_LAUNCH
			: RUSTORE_LOGICAL_ACTIVE_UNITS.RS_INTERSTITIAL_SHARE
	}
	if (kind === 'launch') {
		return yandexAdsGooglePlayProduction.GP_INTERSTITIAL_LAUNCH
	}
	return yandexAdsGooglePlayProduction.GP_INTERSTITIAL_SHARE
}
