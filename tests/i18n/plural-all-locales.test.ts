/**
 * Pluralization regression across all supported locales.
 */

import { APP_LOCALES, pluralCategory } from '@/src/i18n'

describe('plural categories for all locales', () => {
	it('Polish 21 is never singular', () => {
		expect(pluralCategory('pl', 21)).not.toBe('one')
		expect(pluralCategory('pl', 1)).toBe('one')
		expect(pluralCategory('pl', 2)).toBe('few')
		expect(pluralCategory('pl', 5)).toBe('many')
	})

	it('Russian teens use many', () => {
		expect(pluralCategory('ru', 11)).toBe('many')
		expect(pluralCategory('ru', 21)).toBe('one')
	})

	it('every AppLocale returns a defined category for 0..30', () => {
		for (const locale of APP_LOCALES) {
			for (let n = 0; n <= 30; n += 1) {
				const cat = pluralCategory(locale, n)
				expect(['one', 'few', 'many', 'other']).toContain(cat)
			}
		}
	})
})
