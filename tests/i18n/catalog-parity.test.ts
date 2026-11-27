/**
 * Translation catalog parity + locale resolution regression.
 */

import {
	APP_LOCALES,
	assertCatalogCompleteness,
	catalogs,
	createTranslator,
	formatMoneyFromMinor,
	mapSystemLanguageTag,
	normalizeLocalePreference,
	resolveAppLocale,
	resolveWeekStartsOn,
	translate,
} from '@/src/i18n'
import { buildMonthGrid } from '@/src/domain/calendar-grid'
import { ru } from '@/src/i18n/dictionaries/ru'

describe('i18n catalogs', () => {
	it('keeps key parity across all locales', () => {
		const result = assertCatalogCompleteness()
		expect(result.ok).toBe(true)
		expect(result.missing).toEqual({})
	})

	it('exposes every AppLocale catalog', () => {
		for (const locale of APP_LOCALES) {
			expect(catalogs[locale]).toBeTruthy()
			expect(Object.keys(catalogs[locale]).length).toBe(
				Object.keys(ru).length,
			)
		}
	})

	it('falls back to English then Russian for missing keys', () => {
		expect(translate('de', 'tabs.calendar').length).toBeGreaterThan(0)
		const t = createTranslator('en')
		expect(t('common.cancel')).toBe('Cancel')
	})
})

describe('locale resolution', () => {
	it('maps system tags including pt-BR', () => {
		expect(mapSystemLanguageTag('ru-RU')).toBe('ru')
		expect(mapSystemLanguageTag('pt-BR')).toBe('pt-BR')
		expect(mapSystemLanguageTag('pt_BR')).toBe('pt-BR')
		expect(mapSystemLanguageTag('de-AT')).toBe('de')
		expect(mapSystemLanguageTag('zh-CN')).toBe('en')
	})

	it('lets explicit preference win over system', () => {
		expect(resolveAppLocale('tr', 'ru-RU')).toBe('tr')
		expect(resolveAppLocale('system', 'id-ID')).toBe('id')
	})

	it('normalizes unknown preference to system', () => {
		expect(normalizeLocalePreference('nope')).toBe('system')
		expect(normalizeLocalePreference('pt')).toBe('pt-BR')
	})
})

describe('calendar week-start independence', () => {
	it('reflows grid without changing civil dates in month', () => {
		const monday = buildMonthGrid(2026, 11, 1)
		const sunday = buildMonthGrid(2026, 11, 0)
		const monDays = monday
			.filter((c) => c.inCurrentMonth)
			.map((c) => c.date)
		const sunDays = sunday
			.filter((c) => c.inCurrentMonth)
			.map((c) => c.date)
		expect(monDays).toEqual(sunDays)
		expect(resolveWeekStartsOn('monday', 'en')).toBe(1)
		expect(resolveWeekStartsOn('sunday', 'en')).toBe(0)
	})
})

describe('currency formatting', () => {
	it('formats without converting amounts', () => {
		expect(formatMoneyFromMinor(45000, 'RUB', 'ru')).toMatch(/450/)
		expect(formatMoneyFromMinor(45000, 'USD', 'en')).toMatch(/450/)
		expect(formatMoneyFromMinor(1000, 'IDR', 'id')).toMatch(/1.?000/)
	})
})
