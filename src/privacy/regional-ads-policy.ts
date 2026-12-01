/**
 * ForestMusic reusable regional advertising policy engine.
 *
 * F4 final production posture (monetized Play, owner-directed):
 * - Enable store ads channel only where SDK processing requirements are met.
 * - setUserConsent(false) and demo fill are NOT proof of consent-free processing.
 * - UNKNOWN / EEA refuse: keep MobileAds.initialize restricted (no fabricated consent).
 * - UNKNOWN / EEA grant: serve with setUserConsent(true) after explicit ads grant.
 * - RuStore STANDARD: monetization notice ack + setUserConsent(true) (preserved).
 * - Analytics purpose remains independent.
 *
 * Region signals are explicit overrides or store-channel heuristics only.
 * Never uses GPS, Android location permissions, paid GeoIP, language,
 * timezone, or SIM country as legal jurisdiction proof. No F3 wiring.
 */

import type { StoreId } from '@/src/config/store'

/** Target modes from Phase 3.2 owner brief + Option F lineage. */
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
	 * under an explicit ads/personalization UI.
	 * When false (STANDARD), setUserConsent follows defaultYandexUserConsent
	 * after monetization notice acknowledgment.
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
	 * personalizationRequiresExplicitGrant is false (STANDARD only).
	 */
	defaultYandexUserConsent: boolean
	/**
	 * When true, adsPurpose === 'denied' still allows serving with
	 * setUserConsent(false). Production final: false — demo/false are not
	 * treated as resolved consent-free SDK processing.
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

/**
 * Parse owner/test region tokens into PrivacyRegionCode.
 */
export function parsePrivacyRegionCode (
	raw: string | null | undefined,
): PrivacyRegionCode | null {
	if (raw == null) {
		return null
	}
	const normalized = raw.trim().toUpperCase()
	if (normalized === '' || normalized === 'AUTO') {
		return null
	}
	if (normalized === 'RU' || normalized === 'RUSSIA') {
		return 'RU'
	}
	if (
		normalized === 'EEA' ||
		normalized === 'EU' ||
		normalized === 'UK' ||
		normalized === 'CH' ||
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
 * Read EXPO_PUBLIC_PRIVACY_REGION / embedded expo.extra.privacyRegion.
 * Resolution order:
 * 1. Optional `env` argument (Jest isolation)
 * 2. `process.env.EXPO_PUBLIC_PRIVACY_REGION`
 * 3. Embedded `expo.extra.privacyRegion` from app.config.ts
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
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const Constants = require('expo-constants').default as {
			expoConfig?: { extra?: { privacyRegion?: string } }
		}
		return parsePrivacyRegionCode(
			Constants.expoConfig?.extra?.privacyRegion,
		)
	} catch {
		return null
	}
}

/**
 * F2 QA flag — historically enabled serve-after-refuse.
 * Production final ignores this for serving (see serveAdsWhenPersonalizationDenied).
 * Kept for QA APK embedding / regression harnesses only.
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
			return 'REGIONAL_OPT_OUT_REQUIRED'
		case 'BR':
			return 'CONSENT_REQUIRED'
		case 'OTHER':
			return 'UNKNOWN_REGION_RESTRICTED'
		case 'UNKNOWN':
			return 'UNKNOWN_REGION_RESTRICTED'
		default:
			return 'UNKNOWN_REGION_RESTRICTED'
	}
}

/**
 * Modes that are safe to activate in this codebase today.
 * NON_PERSONALIZED remains scaffolding; refuse does not enable SDK init.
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
 * UNKNOWN (Play default): GDPR applicability unresolved without F3/GeoIP.
 * Mandatory consent for SDK personal-data processing is therefore unresolved
 * until the user explicitly grants ads → setUserConsent(true) + init.
 * Refuse / pending → no MobileAds.initialize (not “NPA while serving”).
 */
function decisionForUnknownConsentBeforeSdk (input: {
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
		adsServingRequiresExplicitGrant: true,
		personalizationRequiresExplicitGrant: true,
		showAdsAvailabilityToggle: true,
		showPersonalizationControl: false,
		showAnalyticsToggle: true,
		firstRunShowsAdsOptIn: true,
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
}): RegionalAdsPolicyDecision {
	return {
		mode: input.mode,
		effectiveMode: 'CONSENT_REQUIRED',
		region: input.region,
		storeId: input.storeId,
		implementationStatus: input.implementationStatus,
		adsServingRequiresExplicitGrant: true,
		personalizationRequiresExplicitGrant: true,
		showAdsAvailabilityToggle: true,
		showPersonalizationControl: false,
		showAnalyticsToggle: true,
		firstRunShowsAdsOptIn: true,
		firstRunShowsMonetizationNotice: true,
		defaultYandexUserConsent: false,
		serveAdsWhenPersonalizationDenied: false,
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
		region = 'RU'
		signalNotes =
			'Region defaulted to RU from RuStore channel heuristic (not legal jurisdiction proof).'
	} else {
		region = 'UNKNOWN'
		signalNotes =
			'Google Play / unspecified channel without explicit region → UNKNOWN.'
	}

	const preferred = preferredModeForRegion(region)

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
					`STANDARD gates — not a GeoIP claim.`,
			})
		}
		return decisionForUnknownConsentBeforeSdk({
			mode: 'UNKNOWN_REGION_RESTRICTED',
			region,
			storeId: input.storeId,
			implementationStatus: 'conservative_fallback',
			notes:
				`${signalNotes} STANDARD refused without explicit RU on ` +
				`store=${input.storeId}; F4 UNKNOWN consent-before-SDK gates.`,
		})
	}

	if (!isRegionalModeVerifiedForRuntime(preferred)) {
		return decisionForUnknownConsentBeforeSdk({
			mode: preferred,
			region,
			storeId: input.storeId,
			implementationStatus: 'scaffolded_not_activated',
			notes:
				`${signalNotes} Preferred mode ${preferred} not fully activated; ` +
				`F4 UNKNOWN consent-before-SDK (no setUserConsent(false) serve path).`,
		})
	}

	if (preferred === 'UNKNOWN_REGION_RESTRICTED') {
		return decisionForUnknownConsentBeforeSdk({
			mode: 'UNKNOWN_REGION_RESTRICTED',
			region,
			storeId: input.storeId,
			implementationStatus: 'verified',
			notes:
				`${signalNotes} F4: GDPR applicability unknown without F3; ` +
				`SDK init only after explicit ads grant + setUserConsent(true). ` +
				`Refuse/pending keep initialize restricted. ` +
				`setUserConsent(false)/demo fill ≠ consent-free processing proof.`,
		})
	}

	// CONSENT_REQUIRED (EEA/UK/CH / BR preferred).
	return decisionForConsentRequired({
		mode: preferred,
		region,
		storeId: input.storeId,
		implementationStatus: 'verified',
		notes:
			`${signalNotes} CONSENT_REQUIRED: grant → setUserConsent(true) + init; ` +
			`refuse → SDK initialize restricted (demo/false not used as lawful basis).`,
	})
}

/** Whether optional ads may serve / SDK may initialize for this policy + purpose. */
export function canServeAdsUnderRegionalPolicy (
	decision: RegionalAdsPolicyDecision,
	adsPurpose: 'granted' | 'denied' | null,
): boolean {
	if (!decision.adsServingRequiresExplicitGrant) {
		// STANDARD: monetization notice acknowledgment → adsPurpose granted.
		return adsPurpose === 'granted'
	}
	if (adsPurpose === 'granted') {
		return true
	}
	// Production final: denied never opens the NPA-while-serving path.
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
	// STANDARD: default true after notice ack.
	if (adsPurpose === 'granted') {
		return decision.defaultYandexUserConsent
	}
	return false
}
