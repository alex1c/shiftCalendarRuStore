/**
 * I18n provider — preference persistence + immediate UI switch.
 * Pattern adapted from bloodPressureDiaryRuStore; storage is AsyncStorage.
 */

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
	type ReactNode,
} from 'react'

import type { CurrencyCode } from './currency'
import { suggestCurrencyForLocale } from './currency'
import { resolveLocaleFromPreference } from './device-locale'
import type { WeekStartPreference } from './format'
import {
	readUiPreferences,
	writeUiPreferences,
	type UiPreferences,
} from './preferences'
import {
	LOCALE_NATIVE_NAMES,
	type AppLocale,
	type LocalePreference,
} from './locale'
import { translate, type TranslateParams } from './translate'
import type { MessageKey } from './dictionaries'

type I18nContextValue = {
	preference: LocalePreference
	locale: AppLocale
	weekStart: WeekStartPreference
	currency: CurrencyCode
	t: (key: MessageKey, params?: TranslateParams) => string
	setLocalePreference: (next: LocalePreference) => Promise<void>
	setWeekStartPreference: (next: WeekStartPreference) => Promise<void>
	setCurrencyPreference: (next: CurrencyCode) => Promise<void>
	nativeName: (pref: LocalePreference) => string
	reloadPreferences: () => Promise<void>
}

const I18nContext = createContext<I18nContextValue | null>(null)

type I18nProviderProps = {
	children: ReactNode
	/** Optional hook after locale changes (notifications refresh). */
	onLocaleChanged?: (locale: AppLocale) => Promise<void> | void
}

export function I18nProvider ({
	children,
	onLocaleChanged,
}: I18nProviderProps) {
	const [prefs, setPrefs] = useState<UiPreferences>({
		locale: 'system',
		weekStart: 'locale',
		currency: 'RUB',
	})
	const [locale, setLocale] = useState<AppLocale>(() =>
		resolveLocaleFromPreference('system'),
	)

	const applyPrefs = useCallback(async (next: UiPreferences) => {
		const resolved = resolveLocaleFromPreference(next.locale)
		setPrefs(next)
		setLocale(resolved)
		await writeUiPreferences(next)
		if (onLocaleChanged) {
			await onLocaleChanged(resolved)
		}
	}, [onLocaleChanged])

	useEffect(() => {
		let cancelled = false
		void (async () => {
			const stored = await readUiPreferences()
			if (cancelled) {
				return
			}
			const resolved = resolveLocaleFromPreference(stored.locale)
			setPrefs(stored)
			setLocale(resolved)
			if (onLocaleChanged) {
				await onLocaleChanged(resolved)
			}
		})()
		return () => {
			cancelled = true
		}
	}, [onLocaleChanged])

	const setLocalePreference = useCallback(
		async (next: LocalePreference) => {
			const resolved = resolveLocaleFromPreference(next)
			// Suggest currency only when still on legacy default RUB and leaving RU —
			// never silently convert amounts; only change the display code if unused.
			const currency =
				prefs.currency === 'RUB' && next !== 'ru' && next !== 'system'
					? suggestCurrencyForLocale(resolved)
					: prefs.currency
			await applyPrefs({ ...prefs, locale: next, currency })
		},
		[applyPrefs, prefs],
	)

	const setWeekStartPreference = useCallback(
		async (next: WeekStartPreference) => {
			await applyPrefs({ ...prefs, weekStart: next })
		},
		[applyPrefs, prefs],
	)

	const setCurrencyPreference = useCallback(
		async (next: CurrencyCode) => {
			await applyPrefs({ ...prefs, currency: next })
		},
		[applyPrefs, prefs],
	)

	const reloadPreferences = useCallback(async () => {
		const stored = await readUiPreferences()
		const resolved = resolveLocaleFromPreference(stored.locale)
		setPrefs(stored)
		setLocale(resolved)
	}, [])

	const t = useCallback(
		(key: MessageKey, params?: TranslateParams) =>
			translate(locale, key, params),
		[locale],
	)

	const value = useMemo(
		() => ({
			preference: prefs.locale,
			locale,
			weekStart: prefs.weekStart,
			currency: prefs.currency,
			t,
			setLocalePreference,
			setWeekStartPreference,
			setCurrencyPreference,
			nativeName: (pref: LocalePreference) => {
				if (pref === 'system') {
					return t('language.system')
				}
				return LOCALE_NATIVE_NAMES[pref]
			},
			reloadPreferences,
		}),
		[
			prefs,
			locale,
			t,
			setLocalePreference,
			setWeekStartPreference,
			setCurrencyPreference,
			reloadPreferences,
		],
	)

	return (
		<I18nContext.Provider value={value}>{children}</I18nContext.Provider>
	)
}

export function useI18n (): I18nContextValue {
	const ctx = useContext(I18nContext)
	if (!ctx) {
		throw new Error('useI18n must be used within I18nProvider')
	}
	return ctx
}

export function useOptionalI18n (): I18nContextValue {
	const ctx = useContext(I18nContext)
	if (ctx) {
		return ctx
	}
	const locale = resolveLocaleFromPreference('system')
	return {
		preference: 'system',
		locale,
		weekStart: 'locale',
		currency: 'RUB',
		t: (key, params) => translate(locale, key, params),
		setLocalePreference: async () => {},
		setWeekStartPreference: async () => {},
		setCurrencyPreference: async () => {},
		nativeName: (pref) => LOCALE_NATIVE_NAMES[pref],
		reloadPreferences: async () => {},
	}
}
