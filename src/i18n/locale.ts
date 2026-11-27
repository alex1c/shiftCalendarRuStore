/**
 * Locale preference and resolved language types for Shift Calendar i18n.
 * Mirrored from bloodPressureDiaryRuStore (typed preference vs resolved locale).
 * UI language must never drive ads/privacy jurisdiction.
 */

/** User preference stored in AsyncStorage (manual override or follow system). */
export type LocalePreference =
	| 'system'
	| 'ru'
	| 'en'
	| 'de'
	| 'es'
	| 'fr'
	| 'pt-BR'
	| 'it'
	| 'pl'
	| 'tr'
	| 'id'

/** Concrete UI language after resolving system + preference. */
export type AppLocale =
	| 'ru'
	| 'en'
	| 'de'
	| 'es'
	| 'fr'
	| 'pt-BR'
	| 'it'
	| 'pl'
	| 'tr'
	| 'id'

export const LOCALE_PREFERENCES: readonly LocalePreference[] = [
	'system',
	'ru',
	'en',
	'de',
	'es',
	'fr',
	'pt-BR',
	'it',
	'pl',
	'tr',
	'id',
] as const

export const APP_LOCALES: readonly AppLocale[] = [
	'ru',
	'en',
	'de',
	'es',
	'fr',
	'pt-BR',
	'it',
	'pl',
	'tr',
	'id',
] as const

/** Native endonyms for the language selector (not translated via catalogs). */
export const LOCALE_NATIVE_NAMES: Record<LocalePreference, string> = {
	system: 'System default',
	ru: 'Русский',
	en: 'English',
	de: 'Deutsch',
	es: 'Español',
	fr: 'Français',
	'pt-BR': 'Português (Brasil)',
	it: 'Italiano',
	pl: 'Polski',
	tr: 'Türkçe',
	id: 'Bahasa Indonesia',
}

export function isLocalePreference (value: string): value is LocalePreference {
	return (LOCALE_PREFERENCES as readonly string[]).includes(value)
}

export function isAppLocale (value: string): value is AppLocale {
	return (APP_LOCALES as readonly string[]).includes(value)
}

/** Maps BCP-47 / OS language tags onto a supported AppLocale. */
export function mapSystemLanguageTag (
	tag: string | null | undefined,
): AppLocale {
	if (!tag) {
		return 'en'
	}
	const normalized = tag.trim().toLowerCase().replace('_', '-')
	if (normalized === 'pt-br' || normalized.startsWith('pt-br')) {
		return 'pt-BR'
	}
	const primary = normalized.split('-')[0] ?? ''
	switch (primary) {
		case 'ru':
			return 'ru'
		case 'de':
			return 'de'
		case 'es':
			return 'es'
		case 'fr':
			return 'fr'
		case 'pt':
			return 'pt-BR'
		case 'it':
			return 'it'
		case 'pl':
			return 'pl'
		case 'tr':
			return 'tr'
		case 'id':
			return 'id'
		case 'en':
			return 'en'
		default:
			return 'en'
	}
}

/**
 * Resolves stored preference against the current system language tag.
 * Explicit locale always wins; system falls through to mapSystemLanguageTag.
 */
export function resolveAppLocale (
	preference: LocalePreference,
	systemLanguageTag: string | null | undefined,
): AppLocale {
	if (preference !== 'system') {
		return preference
	}
	return mapSystemLanguageTag(systemLanguageTag)
}

/** Intl locale tag for date/number formatting. */
export function toIntlLocale (locale: AppLocale): string {
	switch (locale) {
		case 'ru':
			return 'ru-RU'
		case 'en':
			return 'en-US'
		case 'de':
			return 'de-DE'
		case 'es':
			return 'es-ES'
		case 'fr':
			return 'fr-FR'
		case 'pt-BR':
			return 'pt-BR'
		case 'it':
			return 'it-IT'
		case 'pl':
			return 'pl-PL'
		case 'tr':
			return 'tr-TR'
		case 'id':
			return 'id-ID'
		default: {
			const _exhaustive: never = locale
			return _exhaustive
		}
	}
}

/**
 * Normalizes legacy backup/settings locale values.
 * Unknown values fall back to system.
 */
export function normalizeLocalePreference (
	raw: string | null | undefined,
): LocalePreference {
	if (raw == null || raw === '') {
		return 'system'
	}
	if (isLocalePreference(raw)) {
		return raw
	}
	// Accept short aliases from older drafts.
	if (raw === 'pt') {
		return 'pt-BR'
	}
	return 'system'
}
