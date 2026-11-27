/**
 * UI preference persistence (locale / week-start / currency).
 */

import {
	normalizeUiPreferences,
	UI_PREFERENCES_STORAGE_KEY,
} from '@/src/i18n/preferences'

describe('ui preferences', () => {
	it('exposes a stable AsyncStorage key', () => {
		expect(UI_PREFERENCES_STORAGE_KEY).toBe(
			'@shiftcalendar/ui-preferences-v1',
		)
	})

	it('normalizes partial documents safely', () => {
		expect(normalizeUiPreferences(null)).toEqual({
			locale: 'system',
			weekStart: 'locale',
			currency: 'RUB',
		})
		expect(
			normalizeUiPreferences({
				locale: 'de',
				weekStart: 'sunday',
				currency: 'EUR',
			}),
		).toEqual({
			locale: 'de',
			weekStart: 'sunday',
			currency: 'EUR',
		})
		expect(
			normalizeUiPreferences({
				locale: 'garbage',
				weekStart: 'nope',
				currency: 'XYZ',
			}),
		).toEqual({
			locale: 'system',
			weekStart: 'locale',
			currency: 'RUB',
		})
	})
})
