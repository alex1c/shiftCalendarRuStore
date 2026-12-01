/**
 * ForestMusic reusable regional advertising policy engine.
 *
 * Owner Option F (approved for F1 implementation):
 * - Advertising availability on by default wherever legally permitted.
 * - Separate availability from personalized advertising (setUserConsent).
 * - No universal voluntary ads kill switch on STANDARD / UNKNOWN.
 * - UNKNOWN: monetization notice + serve after ack; setUserConsent(false)
 *   by default (unknown ≠ consent-free personalization).
 * - CONSENT_REQUIRED (EEA/UK/CH): explicit personalization choice; optional
 *   CONSENT_REQUIRED refuse → still may serve with setUserConsent(false)
 *   after F2 device verification (Option F / F4 product default).
 *
 * Region signals are explicit overrides or store-channel heuristics only.
 * Never uses GPS, Android location permissions, paid GeoIP, language,
 * timezone, or SIM country as legal jurisdiction proof.
 */

import type { StoreId } from '@/src/config/store'

/** Target modes from Phase 3.2 owner brief + Option F. */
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
	/** Serving ads requires durable ads purpose grant / notice ack. */
	adsServingRequiresExplicitGrant: boolean
	/**
	 * When true, setUserConsent(true) only if ads purpose === 'granted'
	 * under a consent-required personalization UI (EEA path).
	 * When false, setUserConsent follows defaultYandexUserConsent after
	 * availability ack (STANDARD / UNKNOWN Option F).
	 */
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
	 * Default Yandex setUserConsent when availability is acknowledged and
	 * personalizationRequiresExplicitGrant is false.
	 */
	defaultYandexUserConsent: boolean
	/**
	 * F2 QA: when true, adsPurpose === 'denied' still allows serving with
	 * setUserConsent(false). F4 product default true after F2 QA (demo fill
	 * proven; commercial fill and legal compliance remain owner/counsel).
	 */
	serveAdsWhenPersonalizationDenied: boolean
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

const OPTION_F_SOURCES = [
	YANDEX_GDPR,
	YANDEX_QUICK_START,
	YANDEX_AD_ID,
	GOOGLE_EU_CONSENT,
	GOOGLE_PLAY_USER_DATA,
	GOOGLE_PLAY_ADS,
] as const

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
 * F2 QA flag — enables serve-after-personalization-refuse for CONSENT_REQUIRED.
 * Never treat as production legal approval; fill ≠ compliance.
 *
 * Resolution order (mirrors privacy region):
 * 1. Optional `env` argument (Jest isolation)
 * 2. `process.env.EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE`
 * 3. Embedded `expo.extra.adsNpaAfterRefuse` from app.config.ts
 */
export function readNpaAfterRefuseQaEnabled (
	env?: NodeJS.ProcessEnv,
): boolean {
	if (env) {
		return env.EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE === '1'
	}
	if (process.env.EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE === '1') {
		return true
	}
	try {
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const Constants = require('expo-constants').default as {
			expoConfig?: { extra?: { adsNpaAfterRefuse?: string } }
		}
		return Constants.expoConfig?.extra?.adsNpaAfterRefuse === '1'
	} catch {
		return false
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
			return 'REGIONAL_OPT_OUT_REQUIRED'
		case 'BR':
			// LGPD: personalization consent until counsel confirms alternatives.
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
 * NON_PERSONALIZED mode label remains scaffolding; F4 uses CONSENT_REQUIRED
 * + serveAdsWhenPersonalizationDenied instead of a separate mode enum.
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

function decisionForStandard (input: {
	mode: RegionalAdsMode
	region: PrivacyRegionCode
	storeId: StoreId
	implementationStatus: RegionalPolicyImplementationStatus
	notes: string
}): RegionalAdsPolicyDecision {
	return {
		mode: input.mode,
		effectiveMode: 'STANDARD_AD_SUPPORTED',
		region: input.region,
		storeId: input.storeId,
		implementationStatus: input.implementationStatus,
		adsServingRequiresExplicitGrant: false,
		personalizationRequiresExplicitGrant: false,
		showAdsAvailabilityToggle: false,
		showPersonalizationControl: false,
		showAnalyticsToggle: true,
		firstRunShowsAdsOptIn: false,
		firstRunShowsMonetizationNotice: true,
		defaultYandexUserConsent: true,
		serveAdsWhenPersonalizationDenied: false,
		sourceUrls: [
			YANDEX_GDPR,
			YANDEX_QUICK_START,
			RU_152_FZ,
			GOOGLE_PLAY_ADS,
		],
		notes: input.notes,
	}
}

/**
 * Option F UNKNOWN (and scaffold fallback): ads after monetization notice;
 * setUserConsent defaults false — do not assume consent-free processing.
 */
function decisionForUnknownOptionF (input: {
	mode: RegionalAdsMode
	region: PrivacyRegionCode
	storeId: StoreId
	implementationStatus: RegionalPolicyImplementationStatus
	notes: string
}): RegionalAdsPolicyDecision {
	return {
		mode: input.mode,
		effectiveMode: 'UNKNOWN_REGION_RESTRICTED',
		region: input.region,
		storeId: input.storeId,
		implementationStatus: input.implementationStatus,
		adsServingRequiresExplicitGrant: false,
		personalizationRequiresExplicitGrant: false,
		showAdsAvailabilityToggle: false,
		showPersonalizationControl: false,
		showAnalyticsToggle: true,
		firstRunShowsAdsOptIn: false,
		firstRunShowsMonetizationNotice: true,
		defaultYandexUserConsent: false,
		serveAdsWhenPersonalizationDenied: false,
		sourceUrls: OPTION_F_SOURCES,
		notes: input.notes,
	}
}

function decisionForConsentRequired (input: {
	mode: RegionalAdsMode
	region: PrivacyRegionCode
	storeId: StoreId
	implementationStatus: RegionalPolicyImplementationStatus
	notes: string
	serveAdsWhenPersonalizationDenied: boolean
}): RegionalAdsPolicyDecision {
	return {
		mode: input.mode,
		effectiveMode: 'CONSENT_REQUIRED',
		region: input.region,
		storeId: input.storeId,
		implementationStatus: input.implementationStatus,
		adsServingRequiresExplicitGrant: true,
		personalizationRequiresExplicitGrant: true,
		// Settings toggle is the personalization grant/deny / withdrawal path
		// required for CONSENT_REQUIRED — not a STANDARD “voluntary ads off”.
		showAdsAvailabilityToggle: true,
		showPersonalizationControl: false,
		showAnalyticsToggle: true,
		firstRunShowsAdsOptIn: true,
		firstRunShowsMonetizationNotice: true,
		defaultYandexUserConsent: false,
		serveAdsWhenPersonalizationDenied:
			input.serveAdsWhenPersonalizationDenied,
		sourceUrls: OPTION_F_SOURCES,
		notes: input.notes,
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
			'Google Play / unspecified channel without explicit region → UNKNOWN (Option F).'
	}

	const preferred = preferredModeForRegion(region)

	// Explicit RU on Google Play: STANDARD gates (notice + personalized default).
	// Store-channel RU heuristic alone must not unlock STANDARD on Play.
	if (preferred === 'STANDARD_AD_SUPPORTED') {
		if (input.storeId === 'rustore') {
			return decisionForStandard({
				mode: 'STANDARD_AD_SUPPORTED',
				region,
				storeId: input.storeId,
				implementationStatus: 'verified',
				notes: signalNotes,
			})
		}
		if (explicit === 'RU') {
			return decisionForStandard({
				mode: 'STANDARD_AD_SUPPORTED',
				region,
				storeId: input.storeId,
				implementationStatus: 'verified',
				notes:
					`${signalNotes} Explicit RU override on store=${input.storeId}; ` +
					`STANDARD gates (Option F) — not a GeoIP claim.`,
			})
		}
		return decisionForUnknownOptionF({
			mode: 'UNKNOWN_REGION_RESTRICTED',
			region,
			storeId: input.storeId,
			implementationStatus: 'conservative_fallback',
			notes:
				`${signalNotes} STANDARD_AD_SUPPORTED refused without explicit RU on ` +
				`store=${input.storeId}; Option F UNKNOWN gates.`,
		})
	}

	if (!isRegionalModeVerifiedForRuntime(preferred)) {
		// Uncertain / scaffolded modes: retain lawful availability (Option F),
		// do not auto-disable monetization.
		return decisionForUnknownOptionF({
			mode: preferred,
			region,
			storeId: input.storeId,
			implementationStatus: 'scaffolded_not_activated',
			notes:
				`${signalNotes} Preferred mode ${preferred} not fully activated; ` +
				`Option F UNKNOWN gates (notice + setUserConsent false default).`,
		})
	}

	if (preferred === 'UNKNOWN_REGION_RESTRICTED') {
		return decisionForUnknownOptionF({
			mode: 'UNKNOWN_REGION_RESTRICTED',
			region,
			storeId: input.storeId,
			implementationStatus: 'verified',
			notes:
				`${signalNotes} Option F: availability after monetization notice; ` +
				`setUserConsent(false) after ack until personalization is separately ` +
				`granted or region is known non-GDPR. Unknown ≠ consent unnecessary. ` +
				`false ≠ proven consent-free vendor processing.`,
		})
	}

	// CONSENT_REQUIRED (EEA/UK/CH / BR preferred).
	// F4: after F2 OPPO demo verification, keep availability on refuse with
	// setUserConsent(false). Official Yandex samples also continue after Decline.
	// This is not a fill SLA and not legal advice.
	return decisionForConsentRequired({
		mode: preferred,
		region,
		storeId: input.storeId,
		implementationStatus: 'verified',
		serveAdsWhenPersonalizationDenied: true,
		notes:
			`${signalNotes} CONSENT_REQUIRED personalization UI. ` +
			`F4: serve after refuse with setUserConsent(false) (F2 demo-verified; ` +
			`commercial fill / ePrivacy counsel optional).`,
	})
}

/** Whether optional ads may serve for this policy + durable ads purpose. */
export function canServeAdsUnderRegionalPolicy (
	decision: RegionalAdsPolicyDecision,
	adsPurpose: 'granted' | 'denied' | null,
): boolean {
	if (!decision.adsServingRequiresExplicitGrant) {
		// STANDARD / UNKNOWN Option F: notice acknowledgment → adsPurpose granted.
		return adsPurpose === 'granted'
	}
	if (adsPurpose === 'granted') {
		return true
	}
	// Option F / F4: CONSENT_REQUIRED may keep serving after personalization refuse.
	if (
		adsPurpose === 'denied' &&
		decision.serveAdsWhenPersonalizationDenied
	) {
		return true
	}
	return false
}

/** Yandex setUserConsent boolean for the active policy + purpose. */
export function resolveYandexUserConsentForPolicy (
	decision: RegionalAdsPolicyDecision,
	adsPurpose: 'granted' | 'denied' | null,
): boolean {
	if (decision.personalizationRequiresExplicitGrant) {
		return adsPurpose === 'granted'
	}
	// STANDARD: default true after notice. UNKNOWN Option F: default false.
	if (adsPurpose === 'granted') {
		return decision.defaultYandexUserConsent
	}
	return false
}
