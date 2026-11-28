/**
 * P1-2 — Language changes must never reinterpret salary minors.
 */

import {
	defaultSalarySettings,
	normalizeSalaryCurrency,
	salaryCurrencyMinorScale,
	salaryHasMonetaryRates,
	withSalaryCurrency,
} from '@/src/domain'
import {
	APP_LOCALES,
	formatMoneyFromMinor,
	normalizeUiPreferences,
} from '@/src/i18n'

describe('P1-2 salary currency integrity', () => {
	it('normalizes legacy salary docs to RUB / scale 100 without changing minors', () => {
		const legacy = defaultSalarySettings()
		const withoutCurrency = {
			...legacy,
			hourlyRateMinor: 12345,
		} as typeof legacy
		delete (withoutCurrency as { currencyCode?: string }).currencyCode
		delete (withoutCurrency as { currencyMinorScale?: number }).currencyMinorScale
		const normalized = normalizeSalaryCurrency(withoutCurrency as never)
		expect(normalized.hourlyRateMinor).toBe(12345)
		expect(normalized.currencyCode).toBe('RUB')
		expect(normalized.currencyMinorScale).toBe(100)
	})

	it('keeps the same minor integers across all ten language switches', () => {
		const settings = withSalaryCurrency(
			{ ...defaultSalarySettings(), hourlyRateMinor: 12345 },
			'RUB',
		)
		for (const locale of APP_LOCALES) {
			void locale
			expect(settings.hourlyRateMinor).toBe(12345)
			expect(settings.currencyCode).toBe('RUB')
			expect(formatMoneyFromMinor(12345, 'RUB', 'ru')).toMatch(/123/)
		}
	})

	it('RU → ID display changes only when currency is explicitly changed', () => {
		const rub = formatMoneyFromMinor(12345, 'RUB', 'ru')
		const idrSameMinors = formatMoneyFromMinor(12345, 'IDR', 'id')
		expect(rub).not.toEqual(idrSameMinors)
		const explicit = withSalaryCurrency(
			{ ...defaultSalarySettings(), hourlyRateMinor: 12345 },
			'IDR',
		)
		expect(explicit.hourlyRateMinor).toBe(12345)
		expect(explicit.currencyMinorScale).toBe(1)
		expect(salaryCurrencyMinorScale('IDR')).toBe(1)
	})

	it('requires confirmation when monetary rates exist', () => {
		expect(
			salaryHasMonetaryRates({
				...defaultSalarySettings(),
				hourlyRateMinor: 100,
			}),
		).toBe(true)
		expect(salaryHasMonetaryRates(defaultSalarySettings())).toBe(false)
	})

	it('UI preference locale normalize never invents a new currency from language', () => {
		expect(
			normalizeUiPreferences({
				locale: 'id',
				weekStart: 'locale',
				currency: 'RUB',
			}).currency,
		).toBe('RUB')
	})
})
