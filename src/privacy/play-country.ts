/**
 * Ephemeral Google Play Country → privacy region mapping.
 *
 * countryCode may be used ONLY to decide whether regulatory consent UI is
 * required. Never persist, log, transmit, or feed into ads targeting /
 * analytics / profiling (Play Billing integrate note).
 *
 * https://developer.android.com/google/play/billing/integrate
 */

import type { StoreId } from '@/src/config/store'

import type { PrivacyRegionCode } from './regional-ads-policy'

/**
 * EEA + UK + CH ISO-3166-1 alpha-2 codes for first-party consent UI gating.
 * Play Country is an account heuristic — not citizenship or GPS proof.
 */
const EEA_UK_CH_ISO = new Set([
	'AT',
	'BE',
	'BG',
	'HR',
	'CY',
	'CZ',
	'DK',
	'EE',
	'FI',
	'FR',
	'DE',
	'GR',
	'HU',
	'IE',
	'IT',
	'LV',
	'LT',
	'LU',
	'MT',
	'NL',
	'PL',
	'PT',
	'RO',
	'SK',
	'SI',
	'ES',
	'SE',
	'IS',
	'LI',
	'NO',
	'GB',
	'UK',
	'CH',
])

/** Session RAM only — never write to AsyncStorage / disk / analytics. */
let sessionPlayCountryCode: string | null | undefined

export function resetPlayCountrySessionForTests (): void {
	sessionPlayCountryCode = undefined
}

/**
 * Store ISO code in process RAM for this JS runtime only.
 * Pass null for UNKNOWN / Billing unavailable.
 */
export function rememberPlayCountryCodeInSession (
	code: string | null,
): void {
	sessionPlayCountryCode = code
}

export function getSessionPlayCountryCode (): string | null | undefined {
	return sessionPlayCountryCode
}

/**
 * Map a Play Billing countryCode to PrivacyRegionCode.
 * null / invalid → UNKNOWN (never invent EEA or invent consent).
 */
export function mapPlayCountryToPrivacyRegion (
	countryCode: string | null | undefined,
): PrivacyRegionCode {
	if (countryCode == null) {
		return 'UNKNOWN'
	}
	const iso = countryCode.trim().toUpperCase()
	if (!/^[A-Z]{2}$/.test(iso)) {
		return 'UNKNOWN'
	}
	if (iso === 'RU') {
		return 'RU'
	}
	if (EEA_UK_CH_ISO.has(iso)) {
		return 'EEA_UK_CH'
	}
	if (iso === 'US') {
		return 'US'
	}
	if (iso === 'BR') {
		return 'BR'
	}
	if (iso === 'TR') {
		return 'OTHER'
	}
	return 'OTHER'
}

/**
 * Whether this store channel may call Play Billing country APIs.
 * RuStore builds must not link or invoke Billing for country.
 */
export function mayUsePlayBillingCountry (storeId: StoreId): boolean {
	return storeId === 'googleplay'
}

/**
 * Resolve region for policy: explicit env override wins, else Play Country
 * (Play only), else RuStore→RU, else UNKNOWN.
 */
export function resolvePrivacyRegionFromSignals (input: {
	storeId: StoreId
	explicitRegion?: string | null
	playCountryCode?: string | null
	parseExplicit: (raw: string | null | undefined) => PrivacyRegionCode | null
}): { region: PrivacyRegionCode; signalNotes: string } {
	const explicit = input.parseExplicit(input.explicitRegion)
	if (explicit) {
		return {
			region: explicit,
			signalNotes:
				'Region from explicit EXPO_PUBLIC_PRIVACY_REGION / override ' +
				'(not device sensors; not Play Country persistence).',
		}
	}
	if (input.storeId === 'rustore') {
		return {
			region: 'RU',
			signalNotes:
				'Region defaulted to RU from RuStore channel heuristic ' +
				'(Billing country excluded on RuStore).',
		}
	}
	if (input.storeId === 'googleplay') {
		const mapped = mapPlayCountryToPrivacyRegion(input.playCountryCode)
		if (input.playCountryCode == null) {
			return {
				region: 'UNKNOWN',
				signalNotes:
					'Google Play Billing country unavailable → UNKNOWN. ' +
					'Account-country ≠ physical jurisdiction; residual Play ' +
					'review risk for BillingClient without IAP documented in ' +
					'ForestMusic FINAL_REGIONAL_CONSENT_DECISION.',
			}
		}
		return {
			region: mapped,
			signalNotes:
				`Google Play Billing country mapped ephemerally to ${mapped} ` +
				'(memory only; not stored; not used for ads targeting).',
		}
	}
	return {
		region: 'UNKNOWN',
		signalNotes: 'Unspecified store channel → UNKNOWN.',
	}
}
