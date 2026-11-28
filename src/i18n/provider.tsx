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

import { registerLocalDataProviderReset } from '@/src/privacy/clear-local-data'
import {
	getLocalDataClearGeneration,
	isLocalDataGenerationCurrent,
	runLocalDataWrite,
} from '@/src/privacy/local-data-mutation-gate'

import type { CurrencyCode } from './currency'
import { resolveLocaleFromPreference } from './device-locale'
import type { WeekStartPreference } from './format'
import {
	DEFAULT_UI_PREFERENCES,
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
		// Register the durable write with the shared wipe gate so deletion
		// drains it before storage scrub. Do not nest gate acquisition.
		const writeResult = await runLocalDataWrite(async () => {
			await writeUiPreferences(next)
		})
		if (!writeResult.ok) {
			// Wipe invalidated this mutation — provider reset owns RAM state.
			return
		}
		setPrefs(next)
		setLocale(resolved)
		if (onLocaleChanged) {
			await onLocaleChanged(resolved)
		}
	}, [onLocaleChanged])

	useEffect(() => {
		let cancelled = false
		void (async () => {
			const generation = getLocalDataClearGeneration()
			const stored = await readUiPreferences()
			if (cancelled || !isLocalDataGenerationCurrent(generation)) {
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

	useEffect(() => {
		// Wipe must clear RAM prefs so language effects cannot rebuild reminders.
		return registerLocalDataProviderReset(() => {
			setPrefs({ ...DEFAULT_UI_PREFERENCES })
			setLocale(resolveLocaleFromPreference('system'))
		})
	}, [])

	const setLocalePreference = useCallback(
		async (next: LocalePreference) => {
			// Language must never reinterpret or rewrite monetary denomination.
			// Currency changes are explicit via setCurrencyPreference only.
			void resolveLocaleFromPreference(next)
			await applyPrefs({ ...prefs, locale: next })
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
		const generation = getLocalDataClearGeneration()
		const stored = await readUiPreferences()
		if (!isLocalDataGenerationCurrent(generation)) {
			return
		}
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
