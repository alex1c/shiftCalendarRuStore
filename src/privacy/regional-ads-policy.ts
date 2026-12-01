/**
 * ForestMusic reusable regional advertising policy engine.
 *
 * Separates:
 * - advertising availability / serving
 * - personalized advertising (Yandex setUserConsent)
 * - application analytics (AppMetrica)
 * - advertising SDK embedded telemetry (vendor-controlled; disclosed, not toggleable)
 *
 * Region signals are explicit overrides or store-channel heuristics only.
 * Never uses GPS, Android location permissions, GeoIP, language, timezone,
 * or SIM country as legal jurisdiction proof.
 *
 * Only modes marked `verified` may change production runtime gates.
 */

import type { StoreId } from '@/src/config/store'

/** Target modes from Phase 3.2 owner brief. */
export type RegionalAdsMode =
	| 'STANDARD_AD_SUPPORTED'
	| 'NON_PERSONALIZED_AD_SUPPORTED'
	| 'CONSENT_REQUIRED'
	| 'REGIONAL_OPT_OUT_REQUIRED'
	| 'UNKNOWN_REGION_RESTRICTED'

/**
 * Coarse privacy region codes used for policy selection.
 * Not a claim of precise legal jurisdiction.
 */
export type PrivacyRegionCode =
	| 'RU'
	| 'EEA_UK_CH'
	| 'US'
	| 'BR'
	| 'OTHER'
	| 'UNKNOWN'

export type RegionalPolicyImplementationStatus =
	| 'verified'
	| 'scaffolded_not_activated'
	| 'conservative_fallback'

export type RegionalAdsPolicyDecision = {
	mode: RegionalAdsMode
	/** Effective mode after unverified → conservative mapping. */
	effectiveMode: RegionalAdsMode
	region: PrivacyRegionCode
	/** Store channel used as a weak distribution signal (not jurisdiction). */
	storeId: StoreId
	implementationStatus: RegionalPolicyImplementationStatus
	/** Serving ads requires durable ads purpose grant. */
	adsServingRequiresExplicitGrant: boolean
	/** Yandex setUserConsent(true) requires explicit personalization grant. */
	personalizationRequiresExplicitGrant: boolean
	/** Show a global “disable all ads” switch in privacy UI. */
	showAdsAvailabilityToggle: boolean
	/** Show personalization / interest-based ads control when separable. */
	showPersonalizationControl: boolean
	showAnalyticsToggle: boolean
	/** First-run modal must collect ads opt-in. */
	firstRunShowsAdsOptIn: boolean
	/** First-run shows monetization notice (not framed as optional ads). */
	firstRunShowsMonetizationNotice: boolean
	/**
	 * Default Yandex setUserConsent when serving without a personalization
	 * decision (STANDARD only).
	 */
	defaultYandexUserConsent: boolean
	/** Official / policy source URLs supporting this selection. */
	sourceUrls: readonly string[]
	notes: string
}

export type ResolveRegionalAdsPolicyInput = {
	storeId: StoreId
	/**
	 * Explicit region from owner/test config (`EXPO_PUBLIC_PRIVACY_REGION`).
	 * Never inferred from device sensors.
	 */
	explicitRegion?: string | null
}

const YANDEX_GDPR =
	'https://ads.yandex.com/helpcenter/en/dev/android/gdpr'
const YANDEX_QUICK_START =
	'https://ads.yandex.com/helpcenter/en/dev/android/quick-start'
const YANDEX_AD_ID =
	'https://ads.yandex.com/helpcenter/en/dev/android/ad-id'
const GOOGLE_PLAY_USER_DATA =
	'https://support.google.com/googleplay/android-developer/answer/10144311'
const GOOGLE_EU_CONSENT =
	'https://www.google.com/about/company/user-consent-policy/'
const GOOGLE_PLAY_ADS =
	'https://support.google.com/googleplay/android-developer/answer/9857753'
const RU_152_FZ =
	'https://www.consultant.ru/document/cons_doc_LAW_61801/'

/** Normalize owner/test region tokens. */
export function parsePrivacyRegionCode (
	raw: string | null | undefined,
): PrivacyRegionCode | null {
	if (!raw) {
		return null
	}
	const normalized = raw.trim().toUpperCase().replace(/[-\s]/g, '_')
	if (
		normalized === 'RU' ||
		normalized === 'RUSSIA' ||
		normalized === 'RUS'
	) {
		return 'RU'
	}
	if (
		normalized === 'EEA' ||
		normalized === 'EU' ||
		normalized === 'UK' ||
		normalized === 'GB' ||
		normalized === 'CH' ||
		normalized === 'SWITZERLAND' ||
		normalized === 'EEA_UK_CH'
	) {
		return 'EEA_UK_CH'
	}
	if (normalized === 'US' || normalized === 'USA') {
		return 'US'
	}
	if (normalized === 'BR' || normalized === 'BRAZIL') {
		return 'BR'
	}
	if (normalized === 'OTHER') {
		return 'OTHER'
	}
	if (normalized === 'UNKNOWN') {
		return 'UNKNOWN'
	}
	return null
}

/**
 * Read compile-time / env region override.
 * Empty → null (use store heuristic).
 *
 * Resolution order:
 * 1. Optional `env` argument (Jest isolation).
 * 2. Direct `process.env.EXPO_PUBLIC_PRIVACY_REGION` (Metro may inline).
 * 3. Embedded `expo.extra.privacyRegion` from app.config.ts (reliable in
 *    release APKs — app.config is regenerated with the build-time env).
 *
 * Reading only through a defaulted `env = process.env` parameter is unsafe:
 * Metro does not inline `env.EXPO_PUBLIC_*`, so RuStore QA builds would
 * silently stay on STANDARD when EEA/UNKNOWN simulation was requested.
 */
export function readExplicitPrivacyRegionFromEnv (
	env?: NodeJS.ProcessEnv,
): PrivacyRegionCode | null {
	if (env) {
		return parsePrivacyRegionCode(env.EXPO_PUBLIC_PRIVACY_REGION)
	}
	const fromProcess = parsePrivacyRegionCode(
		process.env.EXPO_PUBLIC_PRIVACY_REGION,
	)
	if (fromProcess) {
		return fromProcess
	}
	try {
		// Lazy require avoids coupling policy pure functions to Expo at import
		// time in Node/Jest (Constants may be unavailable there).
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const Constants = require('expo-constants').default as {
			expoConfig?: { extra?: { privacyRegion?: string } }
		}
		return parsePrivacyRegionCode(Constants.expoConfig?.extra?.privacyRegion)
	} catch {
		return null
	}
}

/**
 * Map region → preferred mode before verification gating.
 */
export function preferredModeForRegion (
	region: PrivacyRegionCode,
): RegionalAdsMode {
	switch (region) {
		case 'RU':
			return 'STANDARD_AD_SUPPORTED'
		case 'EEA_UK_CH':
			return 'CONSENT_REQUIRED'
		case 'US':
			// US state privacy often centers on opt-out of sale/share / targeted ads.
			// NPA-while-serving is not contractually verified in Yandex docs → scaffold.
			return 'REGIONAL_OPT_OUT_REQUIRED'
		case 'BR':
			// LGPD: treat as consent-required until counsel confirms alternatives.
			return 'CONSENT_REQUIRED'
		case 'OTHER':
		case 'UNKNOWN':
			return 'UNKNOWN_REGION_RESTRICTED'
		default:
			return 'UNKNOWN_REGION_RESTRICTED'
	}
}

/**
 * Modes that are safe to activate in this codebase today.
 * NON_PERSONALIZED / REGIONAL_OPT_OUT remain documented scaffolding because
 * Yandex official docs do not guarantee fill under setUserConsent(false).
 */
export function isRegionalModeVerifiedForRuntime (
	mode: RegionalAdsMode,
): boolean {
	return (
		mode === 'STANDARD_AD_SUPPORTED' ||
		mode === 'CONSENT_REQUIRED' ||
		mode === 'UNKNOWN_REGION_RESTRICTED'
	)
}

function decisionForVerifiedMode (input: {
	mode: RegionalAdsMode
	region: PrivacyRegionCode
	storeId: StoreId
	implementationStatus: RegionalPolicyImplementationStatus
	notes: string
}): RegionalAdsPolicyDecision {
	const { mode, region, storeId, implementationStatus, notes } = input

	if (mode === 'STANDARD_AD_SUPPORTED') {
		return {
			mode,
			effectiveMode: mode,
			region,
			storeId,
			implementationStatus,
			adsServingRequiresExplicitGrant: false,
			personalizationRequiresExplicitGrant: false,
			showAdsAvailabilityToggle: false,
			showPersonalizationControl: false,
			showAnalyticsToggle: true,
			firstRunShowsAdsOptIn: false,
			firstRunShowsMonetizationNotice: true,
			defaultYandexUserConsent: true,
			sourceUrls: [
				YANDEX_GDPR,
				YANDEX_QUICK_START,
				RU_152_FZ,
				GOOGLE_PLAY_ADS,
			],
			notes,
		}
	}

	// CONSENT_REQUIRED and UNKNOWN_REGION_RESTRICTED share conservative gates.
	return {
		mode,
		effectiveMode:
			mode === 'UNKNOWN_REGION_RESTRICTED'
				? 'UNKNOWN_REGION_RESTRICTED'
				: 'CONSENT_REQUIRED',
		region,
		storeId,
		implementationStatus,
		adsServingRequiresExplicitGrant: true,
		personalizationRequiresExplicitGrant: true,
		showAdsAvailabilityToggle: true,
		showPersonalizationControl: false,
		showAnalyticsToggle: true,
		firstRunShowsAdsOptIn: true,
		firstRunShowsMonetizationNotice: true,
		defaultYandexUserConsent: false,
		sourceUrls: [
			YANDEX_GDPR,
			YANDEX_QUICK_START,
			YANDEX_AD_ID,
			GOOGLE_EU_CONSENT,
			GOOGLE_PLAY_USER_DATA,
			GOOGLE_PLAY_ADS,
		],
		notes,
	}
}

/**
 * Resolve regional advertising policy for the active distribution.
 */
export function resolveRegionalAdsPolicy (
	input: ResolveRegionalAdsPolicyInput,
): RegionalAdsPolicyDecision {
	const explicit =
		parsePrivacyRegionCode(input.explicitRegion) ??
		readExplicitPrivacyRegionFromEnv()

	let region: PrivacyRegionCode
	let signalNotes: string

	if (explicit) {
		region = explicit
		signalNotes =
			'Region taken from explicit EXPO_PUBLIC_PRIVACY_REGION / override (not device sensors).'
	} else if (input.storeId === 'rustore') {
		// RuStore edition is Russia-oriented distribution. This is a product
		// channel heuristic, not GPS jurisdiction proof.
		region = 'RU'
		signalNotes =
			'Region defaulted to RU from RuStore channel heuristic (not legal jurisdiction proof).'
	} else {
		region = 'UNKNOWN'
		signalNotes =
			'Google Play / unspecified channel without explicit region → UNKNOWN (conservative).'
	}

	const preferred = preferredModeForRegion(region)

	// STANDARD_AD_SUPPORTED is RuStore-edition only. An accidental
	// EXPO_PUBLIC_PRIVACY_REGION=RU on a Google Play build must NOT strip
	// consent-required serving gates.
	if (
		preferred === 'STANDARD_AD_SUPPORTED' &&
		input.storeId !== 'rustore'
	) {
		return decisionForVerifiedMode({
			mode: 'CONSENT_REQUIRED',
			region,
			storeId: input.storeId,
			implementationStatus: 'conservative_fallback',
			notes:
				`${signalNotes} STANDARD_AD_SUPPORTED refused on store=${input.storeId}; ` +
				`RuStore distribution heuristic is not Play jurisdiction proof. ` +
				`Effective mode CONSENT_REQUIRED.`,
		})
	}

	if (!isRegionalModeVerifiedForRuntime(preferred)) {
		// Scaffolded modes fall back to consent-required serving gates.
		return decisionForVerifiedMode({
			mode: preferred,
			region,
			storeId: input.storeId,
			implementationStatus: 'scaffolded_not_activated',
			notes:
				`${signalNotes} Preferred mode ${preferred} is not runtime-verified ` +
				`for Yandex 8.7.0 NPA-while-serving; effective gates use CONSENT_REQUIRED.`,
		})
	}

	if (preferred === 'UNKNOWN_REGION_RESTRICTED') {
		// Mode label stays UNKNOWN_REGION_RESTRICTED (do not collapse to
		// CONSENT_REQUIRED). Serving gates still require durable ads grant —
		// Phase 6.1 Option A / 6.2: Play unknown users become ad-eligible only
		// after explicit consent; store.optionalAdsEnabled remains a separate
		// channel gate (false on Google Play until owner activation).
		return decisionForVerifiedMode({
			mode: 'UNKNOWN_REGION_RESTRICTED',
			region,
			storeId: input.storeId,
			implementationStatus: 'conservative_fallback',
			notes:
				`${signalNotes} Unknown jurisdiction → fail-closed consent-required ` +
				`serving (adsEligibleAfterDurableGrant; channel flag separate).`,
		})
	}

	return decisionForVerifiedMode({
		mode: preferred,
		region,
		storeId: input.storeId,
		implementationStatus: 'verified',
		notes: signalNotes,
	})
}

/** Whether optional ads may serve for this policy + durable ads purpose. */
export function canServeAdsUnderRegionalPolicy (
	decision: RegionalAdsPolicyDecision,
	adsPurpose: 'granted' | 'denied' | null,
): boolean {
	if (!decision.adsServingRequiresExplicitGrant) {
		// STANDARD: notice acknowledgment is represented as adsPurpose === 'granted'.
		// Until acknowledged (null), do not serve — preserves first-run UX.
		return adsPurpose === 'granted'
	}
	return adsPurpose === 'granted'
}

/** Yandex setUserConsent boolean for the active policy + purpose. */
export function resolveYandexUserConsentForPolicy (
	decision: RegionalAdsPolicyDecision,
	adsPurpose: 'granted' | 'denied' | null,
): boolean {
	if (decision.personalizationRequiresExplicitGrant) {
		return adsPurpose === 'granted'
	}
	// STANDARD: personalization defaults on after monetization notice ack.
	if (adsPurpose === 'granted') {
		return decision.defaultYandexUserConsent
	}
	return false
}
