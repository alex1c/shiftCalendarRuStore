/**
 * Date/plural formatting + backup independence from UI language prefs.
 */

import {
	BACKUP_APP_ID,
	BACKUP_VERSION,
	buildBackupPayload,
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	defaultNotificationSettings,
	defaultSalarySettings,
	parseBackupJson,
	requireSchedulePreset,
	serializeBackupPayload,
	validateBackup,
} from '@/src/domain'
import {
	formatDayMonth,
	formatMonthYear,
	formatMoneyFromMinor,
	pluralCategory,
	selectPlural,
	UI_PREFERENCES_STORAGE_KEY,
	normalizeUiPreferences,
} from '@/src/i18n'

const STAMP = new Date('2026-11-27T12:00:00.000Z')

describe('date formatting', () => {
	it('formats month headers per locale without changing civil math', () => {
		expect(formatMonthYear(2026, 11, 'en')).toMatch(/2026/)
		expect(formatMonthYear(2026, 11, 'ru')).toMatch(/2026/)
		expect(formatDayMonth('2026-11-27', 'de').length).toBeGreaterThan(0)
	})
})

describe('plural categories', () => {
	it('uses Slavic one/few/many rules for ru and pl', () => {
		expect(pluralCategory('ru', 1)).toBe('one')
		expect(pluralCategory('ru', 2)).toBe('few')
		expect(pluralCategory('ru', 5)).toBe('many')
		expect(pluralCategory('pl', 3)).toBe('few')
		expect(pluralCategory('en', 1)).toBe('one')
		expect(pluralCategory('en', 2)).toBe('other')
	})

	it('selects plural forms with fallbacks', () => {
		expect(
			selectPlural('ru', 2, {
				one: 'день',
				few: 'дня',
				many: 'дней',
				other: 'дней',
			}),
		).toBe('дня')
		expect(
			selectPlural('en', 2, {
				one: 'day',
				other: 'days',
			}),
		).toBe('days')
	})
})

describe('currency formatting without FX', () => {
	it('keeps the same minor units across display currencies', () => {
		const minor = 12_345
		expect(formatMoneyFromMinor(minor, 'RUB', 'ru')).toMatch(/123/)
		expect(formatMoneyFromMinor(minor, 'EUR', 'de')).toMatch(/123/)
		expect(formatMoneyFromMinor(minor, 'IDR', 'id')).toBeTruthy()
	})
})

describe('backup vs UI language preference', () => {
	it('keeps UI prefs on a separate AsyncStorage key from backup payload', () => {
		expect(UI_PREFERENCES_STORAGE_KEY).toBe(
			'@shiftcalendar/ui-preferences-v1',
		)
		const schedule = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('2-2'),
			startDate: '2026-11-01',
			now: STAMP,
		})
		const profile = buildScheduleProfile({
			name: 'Alex',
			schedule,
			accent: 'blue',
			isPrimary: true,
			now: STAMP,
		})
		const payload = buildBackupPayload({
			profiles: [profile],
			activeProfileId: profile.id,
			salarySettings: defaultSalarySettings(STAMP),
			notificationSettings: defaultNotificationSettings(STAMP),
			now: STAMP,
		})
		const json = serializeBackupPayload(payload)
		expect(json).not.toContain(UI_PREFERENCES_STORAGE_KEY)
		expect(json).not.toContain('"locale"')
		const parsed = parseBackupJson(json)
		expect(parsed.ok).toBe(true)
		if (!parsed.ok) {
			return
		}
		const validated = validateBackup(parsed.value)
		expect(validated.ok).toBe(true)
		expect(payload.app).toBe(BACKUP_APP_ID)
		expect(payload.backupVersion).toBe(BACKUP_VERSION)
		// Language prefs stay local and do not block restore across locales.
		expect(
			normalizeUiPreferences({
				locale: 'tr',
				weekStart: 'monday',
				currency: 'TRY',
			}).locale,
		).toBe('tr')
	})
})
