/**
 * Locale-aware plural category helpers for shift-worker copy.
 * Prefer whole translated sentences in catalogs; use these only for counts.
 */

import type { AppLocale } from './locale'

export type PluralCategory = 'one' | 'few' | 'many' | 'other'

/** Russian/Polish-style one/few/many; others use one/other. */
export function pluralCategory (
	locale: AppLocale,
	count: number,
): PluralCategory {
	const n = Math.abs(Math.trunc(count))
	if (locale === 'ru' || locale === 'pl') {
		const mod100 = n % 100
		const mod10 = n % 10
		if (mod100 > 10 && mod100 < 20) {
			return 'many'
		}
		if (mod10 === 1) {
			return 'one'
		}
		if (mod10 >= 2 && mod10 <= 4) {
			return 'few'
		}
		return 'many'
	}
	if (locale === 'fr' || locale === 'pt-BR') {
		return n <= 1 ? 'one' : 'other'
	}
	return n === 1 ? 'one' : 'other'
}

/**
 * Pick one/few/many/other form. Missing categories fall back sensibly.
 */
export function selectPlural (
	locale: AppLocale,
	count: number,
	forms: {
		one: string
		few?: string
		many?: string
		other: string
	},
): string {
	const cat = pluralCategory(locale, count)
	if (cat === 'one') {
		return forms.one
	}
	if (cat === 'few') {
		return forms.few ?? forms.other
	}
	if (cat === 'many') {
		return forms.many ?? forms.other
	}
	return forms.other
}
