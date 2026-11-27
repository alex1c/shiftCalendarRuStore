/**
 * Explicit currency preference for estimated earnings display.
 * No FX conversion — changing currency never rewrites stored minor amounts.
 *
 * Stored salary amounts remain integer minor units of the *selected* currency
 * (historically kopecks for RUB). Zero-decimal currencies use scale 0.
 */

import type { AppLocale } from './locale'
import { toIntlLocale } from './locale'

export const SUPPORTED_CURRENCIES = [
	'RUB',
	'USD',
	'EUR',
	'GBP',
	'CAD',
	'AUD',
	'BRL',
	'PLN',
	'TRY',
	'IDR',
] as const

export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number]

/** Minor units per major unit (100 for most; 1 for zero-decimal). */
export function currencyMinorScale (code: CurrencyCode): number {
	if (code === 'IDR') {
		return 1
	}
	return 100
}

export function isCurrencyCode (value: string): value is CurrencyCode {
	return (SUPPORTED_CURRENCIES as readonly string[]).includes(value)
}

/**
 * Locale-based initial currency suggestion (not jurisdiction proof).
 * Existing Russian installs keep RUB via migration default.
 */
export function suggestCurrencyForLocale (locale: AppLocale): CurrencyCode {
	switch (locale) {
		case 'ru':
			return 'RUB'
		case 'en':
			return 'USD'
		case 'de':
		case 'fr':
		case 'it':
		case 'es':
			return 'EUR'
		case 'pt-BR':
			return 'BRL'
		case 'pl':
			return 'PLN'
		case 'tr':
			return 'TRY'
		case 'id':
			return 'IDR'
		default:
			return 'USD'
	}
}

export function normalizeCurrencyCode (
	raw: string | null | undefined,
	fallback: CurrencyCode = 'RUB',
): CurrencyCode {
	if (raw && isCurrencyCode(raw)) {
		return raw
	}
	return fallback
}

/**
 * Format integer minor units with Intl currency style.
 * For IDR (scale 1), minor === major unit.
 */
export function formatMoneyFromMinor (
	minor: number,
	currency: CurrencyCode,
	locale: AppLocale,
): string {
	const scale = currencyMinorScale(currency)
	const safe = Number.isFinite(minor) ? Math.trunc(minor) : 0
	const major = scale === 1 ? safe : safe / scale
	try {
		return new Intl.NumberFormat(toIntlLocale(locale), {
			style: 'currency',
			currency,
			currencyDisplay: 'symbol',
			maximumFractionDigits: scale === 1 ? 0 : 2,
			minimumFractionDigits: scale === 1 ? 0 : undefined,
		}).format(major)
	} catch {
		return `${major} ${currency}`
	}
}

/**
 * Plain editable string for a minor-unit amount (no currency symbol or
 * thousand separators), e.g. `450`, `450,5` or `450.50`.
 * Uses the locale decimal separator; `parseMoneyToMinor` accepts both.
 * Returns an empty string for zero / invalid input so fields stay blank.
 */
export function formatMoneyInputFromMinor (
	minor: number,
	currency: CurrencyCode,
	locale: AppLocale,
): string {
	if (!Number.isInteger(minor) || minor <= 0) {
		return ''
	}
	const scale = currencyMinorScale(currency)
	if (scale === 1) {
		return String(minor)
	}
	const whole = Math.floor(minor / scale)
	const fraction = minor % scale
	if (fraction === 0) {
		return String(whole)
	}
	// Resolve the decimal separator from Intl; fall back to a dot.
	let separator = '.'
	try {
		const part = new Intl.NumberFormat(toIntlLocale(locale))
			.formatToParts(1.1)
			.find((item) => item.type === 'decimal')
		separator = part?.value ?? '.'
	} catch {
		separator = '.'
	}
	// Trim one trailing zero: 450.50 -> 450.5, keep 450.05 as is.
	const digits = String(fraction).padStart(2, '0').replace(/0$/, '')
	return `${whole}${separator}${digits}`
}

export function formatMoneyDeltaFromMinor (
	minor: number,
	currency: CurrencyCode,
	locale: AppLocale,
): string {
	if (minor === 0) {
		return formatMoneyFromMinor(0, currency, locale)
	}
	const formatted = formatMoneyFromMinor(Math.abs(minor), currency, locale)
	return minor < 0 ? `−${formatted}` : `+${formatted}`
}

/**
 * Parse a user money string into minor units for the active currency.
 * Accepts comma or dot decimals when scale > 1.
 */
export function parseMoneyToMinor (
	raw: string,
	currency: CurrencyCode,
): { ok: true; value: number } | { ok: false; messageKey: 'money.error.empty' | 'money.error.invalid' | 'money.error.negative' | 'money.error.tooLarge' } {
	const scale = currencyMinorScale(currency)
	const trimmed = raw
		.trim()
		.replace(/\u00a0/g, '')
		.replace(/\s+/g, '')
	if (trimmed.length === 0) {
		return { ok: false, messageKey: 'money.error.empty' }
	}
	if (trimmed.startsWith('-')) {
		return { ok: false, messageKey: 'money.error.negative' }
	}
	if (scale === 1) {
		if (!/^\d+$/.test(trimmed)) {
			return { ok: false, messageKey: 'money.error.invalid' }
		}
		const value = Number(trimmed)
		if (!Number.isSafeInteger(value) || value > 10_000_000_000) {
			return { ok: false, messageKey: 'money.error.tooLarge' }
		}
		return { ok: true, value }
	}
	if (!/^\d+([.,]\d{1,2})?$/.test(trimmed)) {
		return { ok: false, messageKey: 'money.error.invalid' }
	}
	const normalized = trimmed.replace(',', '.')
	const [wholePart, fractionPart = ''] = normalized.split('.')
	const frac = Number((fractionPart + '00').slice(0, 2))
	const whole = Number(wholePart)
	if (!Number.isSafeInteger(whole) || !Number.isInteger(frac)) {
		return { ok: false, messageKey: 'money.error.invalid' }
	}
	const minor = whole * scale + frac
	if (minor > 10_000_000 * scale) {
		return { ok: false, messageKey: 'money.error.tooLarge' }
	}
	return { ok: true, value: minor }
}
