/**
 * ForestMusic regional advertising policy engine — Phase 9.5.
 *
 * Baseline: ForestMusicDevTools FINAL_REGIONAL_CONSENT_DECISION (v1.5.3).
 * - Yandex first-party consent; no AdMob / UMP / paid CMP / GeoIP / GPS.
 * - Maximize lawful ad availability; no voluntary global ads kill switch.
 * - Play Billing countryCode (ephemeral) gates consent UI only.
 * - setUserConsent(false) still allows ad requests; not proof of consent-free
 *   processing (Yandex privacy policy: non-personalized = legitimate interest).
 * - UNKNOWN ≠ EEA; UNKNOWN ≠ affirmative consent.
 * - RuStore STANDARD unchanged (no Billing).
 */

import type { StoreId } from '@/src/config/store'

import {
	mayUsePlayBillingCountry,
	resolvePrivacyRegionFromSignals,
} from './play-country'

/** Target modes for regional UX + gates. */
export type RegionalAdsMode =
	| 'STANDARD_AD_SUPPORTED'
	| 'NON_PERSONALIZED_AD_SUPPORTED'
	| 'CONSENT_REQUIRED'
	| 'REGIONAL_OPT_OUT_REQUIRED'
	| 'UNKNOWN_REGION_RESTRICTED'
	| 'AVAILABILITY_FIRST'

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
	/** Effective mode after verification mapping. */
	effectiveMode: RegionalAdsMode
	region: PrivacyRegionCode
	/** Store channel used as a weak distribution signal (not jurisdiction). */
	storeId: StoreId
	implementationStatus: RegionalPolicyImplementationStatus
	/**
	 * When true, first-run must record ads purpose before serving.
	 * Phase 9.5: false for Play availability-first / CONSENT_REQUIRED serve path
	 * once a personalization decision exists; STANDARD still uses notice ack.
	 */
	adsServingRequiresExplicitGrant: boolean
	/**
	 * When true, setUserConsent(true) only if ads purpose === 'granted'
	 * (personalization / GDPR processing consent).
	 */
	personalizationRequiresExplicitGrant: boolean
	/** Global “disable all ads” switch — always false (Phase 9.5). */
	showAdsAvailabilityToggle: boolean
	/** Show personalization / interest-based ads control when separable. */
	showPersonalizationControl: boolean
	showAnalyticsToggle: boolean
	/** First-run modal collects personalization choice (not ads kill switch). */
	firstRunShowsAdsOptIn: boolean
	/** First-run shows monetization notice (app is ad-supported). */
	firstRunShowsMonetizationNotice: boolean
	/**
	 * Default Yandex setUserConsent when availability is acknowledged and
	 * personalizationRequiresExplicitGrant is false (STANDARD).
	 */
	defaultYandexUserConsent: boolean
	/**
	 * When true, adsPurpose === 'denied' still allows serving with
	 * setUserConsent(false). Phase 9.5 production: true for regulated /
	 * UNKNOWN availability-first paths.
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
	/**
	 * Ephemeral Play Billing countryCode (ISO alpha-2) or null if UNKNOWN.
	 * Must not be persisted by callers.
	 */
	playCountryCode?: string | null
}

const YANDEX_GDPR =
	'https://ads.yandex.com/helpcenter/en/dev/android/gdpr'
const YANDEX_QUICK_START =
	'https://ads.yandex.com/helpcenter/en/dev/android/quick-start'
const YANDEX_PRIVACY =
	'https://yandex.com/legal/international_ads_privacy_policy/en/'
const PLAY_BILLING_INTEGRATE =
	'https://developer.android.com/google/play/billing/integrate'
const GOOGLE_PLAY_USER_DATA =
	'https://support.google.com/googleplay/android-developer/answer/10144311'
const GOOGLE_PLAY_ADS =
	'https://support.google.com/googleplay/android-developer/answer/9857753'
const RU_152_FZ =
	'https://www.consultant.ru/document/cons_doc_LAW_61801/'

const PHASE_95_SOURCES = [
	YANDEX_GDPR,
	YANDEX_QUICK_START,
	YANDEX_PRIVACY,
	PLAY_BILLING_INTEGRATE,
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
		normalized === 'EEA_UK_CH' ||
		normalized === 'DE' ||
		normalized === 'GERMANY'
	) {
		return 'EEA_UK_CH'
	}
	if (normalized === 'US' || normalized === 'USA') {
		return 'US'
	}
	if (normalized === 'BR' || normalized === 'BRAZIL') {
		return 'BR'
	}
	if (
		normalized === 'TR' ||
		normalized === 'TURKEY' ||
		normalized === 'OTHER'
	) {
		return 'OTHER'
	}
	if (normalized === 'UNKNOWN') {
		return 'UNKNOWN'
	}
	return null
}

/**
 * Read EXPO_PUBLIC_PRIVACY_REGION / embedded expo.extra.privacyRegion.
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
 * F2 QA flag — historically forced NPA-after-refuse experiments.
 * Phase 9.5 serves after refuse by default; flag kept for harnesses only.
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
 * Map region → preferred mode before activation gating.
 */
export function preferredModeForRegion (
	region: PrivacyRegionCode,
): RegionalAdsMode {
	switch (region) {
		case 'RU':
			return 'STANDARD_AD_SUPPORTED'
		case 'EEA_UK_CH':
			return 'CONSENT_REQUIRED'
		case 'BR':
			return 'CONSENT_REQUIRED'
		case 'US':
			return 'REGIONAL_OPT_OUT_REQUIRED'
		case 'OTHER':
			return 'AVAILABILITY_FIRST'
		case 'UNKNOWN':
			return 'AVAILABILITY_FIRST'
		default:
			return 'AVAILABILITY_FIRST'
	}
}

export function isRegionalModeVerifiedForRuntime (
	mode: RegionalAdsMode,
): boolean {
	return (
		mode === 'STANDARD_AD_SUPPORTED' ||
		mode === 'CONSENT_REQUIRED' ||
		mode === 'AVAILABILITY_FIRST' ||
		mode === 'REGIONAL_OPT_OUT_REQUIRED' ||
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
 * GDPR-class: personalization consent required; ads keep serving after refuse.
 */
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
		// Serving opens once personalization is decided (grant or deny).
		adsServingRequiresExplicitGrant: true,
		personalizationRequiresExplicitGrant: true,
		showAdsAvailabilityToggle: false,
		showPersonalizationControl: true,
		showAnalyticsToggle: true,
		firstRunShowsAdsOptIn: true,
		firstRunShowsMonetizationNotice: true,
		defaultYandexUserConsent: false,
		serveAdsWhenPersonalizationDenied: true,
		sourceUrls: PHASE_95_SOURCES,
		notes: input.notes,
	}
}

/**
 * UNKNOWN / OTHER / US availability-first: ads on after notice; no EEA wall;
 * setUserConsent follows personalization when shown, else false until grant.
 */
function decisionForAvailabilityFirst (input: {
	mode: RegionalAdsMode
	region: PrivacyRegionCode
	storeId: StoreId
	implementationStatus: RegionalPolicyImplementationStatus
	notes: string
	/** US-style: default personalization on after notice; withdrawal in settings. */
	optOutStyle: boolean
}): RegionalAdsPolicyDecision {
	if (input.optOutStyle) {
		return {
			mode: input.mode,
			effectiveMode: 'REGIONAL_OPT_OUT_REQUIRED',
			region: input.region,
			storeId: input.storeId,
			implementationStatus: input.implementationStatus,
			adsServingRequiresExplicitGrant: false,
			personalizationRequiresExplicitGrant: false,
			showAdsAvailabilityToggle: false,
			showPersonalizationControl: true,
			showAnalyticsToggle: true,
			firstRunShowsAdsOptIn: false,
			firstRunShowsMonetizationNotice: true,
			defaultYandexUserConsent: true,
			serveAdsWhenPersonalizationDenied: true,
			sourceUrls: PHASE_95_SOURCES,
			notes: input.notes,
		}
	}
	return {
		mode: input.mode,
		effectiveMode: 'AVAILABILITY_FIRST',
		region: input.region,
		storeId: input.storeId,
		implementationStatus: input.implementationStatus,
		adsServingRequiresExplicitGrant: false,
		personalizationRequiresExplicitGrant: true,
		showAdsAvailabilityToggle: false,
		showPersonalizationControl: true,
		showAnalyticsToggle: true,
		firstRunShowsAdsOptIn: false,
		firstRunShowsMonetizationNotice: true,
		defaultYandexUserConsent: false,
		serveAdsWhenPersonalizationDenied: true,
		sourceUrls: PHASE_95_SOURCES,
		notes: input.notes,
	}
}

/**
 * Resolve regional advertising policy for the active distribution.
 */
export function resolveRegionalAdsPolicy (
	input: ResolveRegionalAdsPolicyInput,
): RegionalAdsPolicyDecision {
	const { region, signalNotes } = resolvePrivacyRegionFromSignals({
		storeId: input.storeId,
		explicitRegion:
			input.explicitRegion ?? readExplicitPrivacyRegionFromEnv(),
		playCountryCode: mayUsePlayBillingCountry(input.storeId)
			? input.playCountryCode
			: null,
		parseExplicit: parsePrivacyRegionCode,
	})

	const preferred = preferredModeForRegion(region)

	if (preferred === 'STANDARD_AD_SUPPORTED') {
		return decisionForStandard({
			mode: 'STANDARD_AD_SUPPORTED',
			region,
			storeId: input.storeId,
			implementationStatus: 'verified',
			notes: signalNotes,
		})
	}

	if (preferred === 'CONSENT_REQUIRED') {
		return decisionForConsentRequired({
			mode: 'CONSENT_REQUIRED',
			region,
			storeId: input.storeId,
			implementationStatus: 'verified',
			notes:
				`${signalNotes} CONSENT_REQUIRED: personalization UI; ` +
				`refuse → setUserConsent(false) + continue ad requests; ` +
				`no global ads kill switch.`,
		})
	}

	if (preferred === 'REGIONAL_OPT_OUT_REQUIRED') {
		return decisionForAvailabilityFirst({
			mode: 'REGIONAL_OPT_OUT_REQUIRED',
			region,
			storeId: input.storeId,
			implementationStatus: 'verified',
			optOutStyle: true,
			notes:
				`${signalNotes} US-style opt-out: ads + default personalization ` +
				`after monetization notice; withdrawal in Privacy settings.`,
		})
	}

	// AVAILABILITY_FIRST (UNKNOWN / OTHER / Turkey, etc.)
	return decisionForAvailabilityFirst({
		mode: preferred === 'AVAILABILITY_FIRST'
			? 'AVAILABILITY_FIRST'
			: 'UNKNOWN_REGION_RESTRICTED',
		region,
		storeId: input.storeId,
		implementationStatus: 'verified',
		optOutStyle: false,
		notes:
			`${signalNotes} AVAILABILITY_FIRST: UNKNOWN≠EEA; UNKNOWN≠consent; ` +
			`monetization notice; setUserConsent(false) until personalization ` +
			`granted; ads still request after refuse. ` +
			`setUserConsent(false) ≠ proof of consent-free processing.`,
	})
}

/**
 * Whether optional ads may serve / SDK may initialize for this policy + purpose.
 *
 * Phase 9.5: personalization deny does not kill ads when
 * serveAdsWhenPersonalizationDenied is true. Pending (null) still blocks
 * until first-run records a decision where grant is required for serving.
 */
export function canServeAdsUnderRegionalPolicy (
	decision: RegionalAdsPolicyDecision,
	adsPurpose: 'granted' | 'denied' | null,
): boolean {
	if (!decision.adsServingRequiresExplicitGrant) {
		// STANDARD / US opt-out / UNKNOWN availability-first notice path:
		// notice ack is stored as ads === 'granted'. Personalization deny on
		// opt-out style still serves when serveAdsWhenPersonalizationDenied.
		if (adsPurpose === 'granted') {
			return true
		}
		if (
			adsPurpose === 'denied' &&
			decision.serveAdsWhenPersonalizationDenied
		) {
			return true
		}
		return false
	}
	// CONSENT_REQUIRED: any recorded personalization answer unlocks serving.
	if (adsPurpose === 'granted') {
		return true
	}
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
	// STANDARD / US opt-out default: true after notice ack; false if withdrawn.
	if (adsPurpose === 'granted') {
		return decision.defaultYandexUserConsent
	}
	if (adsPurpose === 'denied') {
		return false
	}
	return false
}
