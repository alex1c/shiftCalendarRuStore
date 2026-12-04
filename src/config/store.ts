/**
 * Multi-store configuration for RuStore and Google Play builds.
 *
 * Resolved once from APP_STORE (build-time). UI must consume this module
 * instead of scattering store === '…' checks.
 *
 * Pattern adapted from bloodPressureDiaryRuStore `src/config/store.ts`
 * (SHA 8d74ef20) — product IDs, URLs, and ad units are Shift Calendar specific.
 */

export type StoreId = 'rustore' | 'googleplay'

/**
 * Canonical ForestMusicLanding privacy center for Shift Calendar (EN index).
 * Published 2026-12-01 — RU alternate: …/privacy/shiftcalendar/ru.html
 */
export const PUBLISHED_PRIVACY_POLICY_URL =
	'https://forest-music.ru/privacy/shiftcalendar/' as const

/**
 * @deprecated Alias kept so older tests/imports resolve during migration.
 * Prefer PUBLISHED_PRIVACY_POLICY_URL.
 */
export const PLANNED_PRIVACY_POLICY_URL = PUBLISHED_PRIVACY_POLICY_URL

/**
 * Canonical RuStore privacy URL — Russian Landing center (Phase R1).
 * Prefer the RU page for the RuStore listing; EN index remains for Play.
 */
export const PUBLISHED_RUSTORE_PRIVACY_POLICY_URL =
	'https://forest-music.ru/privacy/shiftcalendar/ru.html' as const

/**
 * @deprecated Legacy GitHub Pages privacy URL kept for redirects / history.
 * Do not wire new RuStore builds to this URL.
 */
export const LEGACY_RUSTORE_GITHUB_PRIVACY_POLICY_URL =
	'https://alex1c.github.io/shiftCalendarRuStore/privacy.html' as const

export type PrivacyPolicyUrlStatus = 'published' | 'planned'

export type StoreConfig = {
	storeId: StoreId
	storeName: string
	/** In-app / storefront display name (RU product name for Phase 1). */
	appDisplayName: string
	/** Public catalog / listing URL for this package + store. */
	appUrl: string
	/**
	 * True when the listing URL is a real live catalog page.
	 * Google Play stays false until the app is published.
	 */
	appUrlVerifiedLive: boolean
	/** PDF footer CTA href (may diverge from appUrl later). */
	/** Null when the store listing is not verified live yet. */
	pdfAppUrl: string | null
	pdfDownloadLabel: string
	/** Developer site. */
	developerUrl: string
	/** “Other apps” / developer catalog link when available. */
	otherAppsUrl: string | null
	supportEmail: string
	privacyPolicyUrl: string
	privacyPolicyUrlStatus: PrivacyPolicyUrlStatus
	/**
	 * Optional ads/analytics SDKs for this store.
	 * Google Play ads stay disabled until owner approves ads implementation.
	 */
	optionalAdsEnabled: boolean
	optionalAnalyticsEnabled: boolean
	/**
	 * Consent expectations mirrored by PrivacyConsentProvider (durable restore).
	 * First-party gate only — not a certified CMP.
	 */
	futureConsent: {
		requiresConsentBeforeOptionalSdks: boolean
		restoresPersistedConsentOnColdStart: boolean | null
	}
}

export const ANDROID_PACKAGE_ID = 'com.calculatorplatform.shiftcalendar'

const RUSTORE_APP_URL =
	`https://www.rustore.ru/catalog/app/${ANDROID_PACKAGE_ID}` as const

/** Canonical Play listing URL template — not a verified live listing yet. */
const GOOGLE_PLAY_APP_URL =
	`https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE_ID}` as const

const RUSTORE_OTHER_APPS_URL =
	'https://www.rustore.ru/catalog/developer/pw0k858f' as const

const SHARED = {
	appDisplayName: 'Мой график смен',
	developerUrl: 'https://forest-music.ru',
	supportEmail: 'rustore-alex1c@yandex.ru',
} as const

/** Canonical store configs — single source of truth for URLs and SDK gates. */
export const STORE_CONFIGS: Record<StoreId, StoreConfig> = {
	rustore: {
		storeId: 'rustore',
		storeName: 'RuStore',
		...SHARED,
		appUrl: RUSTORE_APP_URL,
		appUrlVerifiedLive: true,
		pdfAppUrl: RUSTORE_APP_URL,
		pdfDownloadLabel: 'Мой график смен в RuStore',
		otherAppsUrl: RUSTORE_OTHER_APPS_URL,
		privacyPolicyUrl: PUBLISHED_RUSTORE_PRIVACY_POLICY_URL,
		privacyPolicyUrlStatus: 'published',
		optionalAdsEnabled: true,
		optionalAnalyticsEnabled: true,
		futureConsent: {
			requiresConsentBeforeOptionalSdks: true,
			restoresPersistedConsentOnColdStart: true,
		},
	},
	googleplay: {
		storeId: 'googleplay',
		storeName: 'Google Play',
		...SHARED,
		// Listing not verified live yet — suppress clickable Play URLs.
		appUrl: GOOGLE_PLAY_APP_URL,
		appUrlVerifiedLive: false,
		pdfAppUrl: null,
		pdfDownloadLabel: 'Мой график смен в Google Play',
		// No Play developer catalog id invented — leave null until known.
		otherAppsUrl: null,
		privacyPolicyUrl: PUBLISHED_PRIVACY_POLICY_URL,
		privacyPolicyUrlStatus: 'published',
		// F4 final: channel on; runtime still consent-gates UNKNOWN/EEA refuse.
		optionalAdsEnabled: true,
		optionalAnalyticsEnabled: true,
		futureConsent: {
			requiresConsentBeforeOptionalSdks: true,
			restoresPersistedConsentOnColdStart: true,
		},
	},
}

export type ResolveStoreIdOptions = {
	/**
	 * When true (production release), missing/invalid APP_STORE fails loudly.
	 * Development may fall back to the documented default.
	 */
	requireExplicit?: boolean
	/** Documented development default when APP_STORE is unset. */
	developmentDefault?: StoreId
}

/**
 * Resolves APP_STORE into a StoreId.
 * Production releases must set APP_STORE=rustore|googleplay explicitly.
 */
export function resolveStoreId (
	raw: string | undefined,
	options: ResolveStoreIdOptions = {},
): StoreId {
	const requireExplicit = options.requireExplicit === true
	const developmentDefault = options.developmentDefault ?? 'rustore'
	const trimmed = raw?.trim().toLowerCase()

	if (trimmed === 'rustore' || trimmed === 'googleplay') {
		return trimmed
	}

	if (requireExplicit) {
		throw new Error(
			`APP_STORE must be "rustore" or "googleplay" for production (got: ${JSON.stringify(raw ?? '')})`,
		)
	}

	if (trimmed === undefined || trimmed === '') {
		return developmentDefault
	}

	throw new Error(
		`Invalid APP_STORE value: ${JSON.stringify(raw)}. Expected "rustore" or "googleplay".`,
	)
}

/** Returns the full store config for a StoreId. */
export function getStoreConfig (storeId: StoreId): StoreConfig {
	return STORE_CONFIGS[storeId]
}

/**
 * Resolves store config from an env-like APP_STORE value.
 * Use requireExplicit=true for production release validation/builds.
 */
export function resolveStoreConfig (
	raw: string | undefined,
	options?: ResolveStoreIdOptions,
): StoreConfig {
	return getStoreConfig(resolveStoreId(raw, options))
}

/** True when the URL belongs to the RuStore catalog host. */
export function isRustoreAppUrl (url: string): boolean {
	return url.includes('rustore.ru/catalog/app/')
}

/** True when the URL is a Google Play listing for our package. */
export function isGooglePlayAppUrl (url: string): boolean {
	return (
		url.includes('play.google.com/store/apps/details') &&
		url.includes(`id=${ANDROID_PACKAGE_ID}`)
	)
}
