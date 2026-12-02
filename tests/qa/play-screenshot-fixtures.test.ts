/**
 * Play screenshot fixtures stay isolated per locale and refuse production.
 */

import { setAppVariantForTests } from '@/src/config/app-identity'
import { localizedShiftShortName } from '@/src/i18n/shift-labels'
import {
	PLAY_FIXTURE_HOURLY_MAJOR,
	PlayFixtureUnavailableError,
	applyPlayScreenshotFixture,
	assertPlayFixturesAvailable,
	buildPlayFixtureProfiles,
	buildPlayFixtureSalary,
	describePlayFixture,
	parsePlayFixtureLocale,
} from '@/src/qa/play-screenshot-fixtures'

const LOCALES = [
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

describe('play screenshot fixtures', () => {
	afterEach(() => {
		setAppVariantForTests(null)
	})

	it('refuses to apply fixtures when identity is production', async () => {
		setAppVariantForTests('production')
		expect(() => assertPlayFixturesAvailable()).toThrow(
			PlayFixtureUnavailableError,
		)
		await expect(applyPlayScreenshotFixture('pl')).rejects.toBeInstanceOf(
			PlayFixtureUnavailableError,
		)
	})

	it('assigns the documented currency and hourly rate to every locale', () => {
		const expected: Record<string, [string, number, number]> = {
			ru: ['RUB', 500, 50000],
			en: ['USD', 23, 2300],
			de: ['EUR', 20, 2000],
			es: ['EUR', 15, 1500],
			fr: ['EUR', 18, 1800],
			'pt-BR': ['BRL', 25, 2500],
			it: ['EUR', 16, 1600],
			pl: ['PLN', 35, 3500],
			tr: ['TRY', 200, 20000],
			id: ['IDR', 35000, 35000],
		}
		for (const locale of LOCALES) {
			const proof = describePlayFixture(locale)
			const [currency, major, minor] = expected[locale]!
			expect(proof.currency).toBe(currency)
			expect(proof.hourlyRateMajor).toBe(major)
			expect(proof.hourlyRateMinor).toBe(minor)
			expect(PLAY_FIXTURE_HOURLY_MAJOR[locale]).toBe(major)
			const salary = buildPlayFixtureSalary(locale)
			expect(salary.currencyCode).toBe(currency)
			expect(salary.hourlyRateMinor).toBe(minor)
			expect(salary.nightBonusEnabled).toBe(true)
			expect(salary.nightBonusBps).toBe(2000)
			expect(salary.enabled).toBe(true)
		}
	})

	it('uses different cycles and does not share profile names across locales', () => {
		const ru = buildPlayFixtureProfiles('ru')
		const pl = buildPlayFixtureProfiles('pl')
		expect(ru.profiles[0]?.name).toBe('Я')
		expect(pl.profiles[0]?.name).toBe('Ja')
		expect(ru.profiles[0]?.schedule.presetId).toBe('day-night-48')
		expect(ru.profiles[1]?.schedule.presetId).toBe('2-2')
		expect(ru.profiles[0]?.schedule.cycle).not.toEqual(
			ru.profiles[1]?.schedule.cycle,
		)
		expect(ru.profiles[0]?.overrides['2026-12-15']?.type).toBe('vacation')
		// Built-in shift templates only — no stored Cyrillic custom shorts.
		for (const profile of pl.profiles) {
			for (const shift of profile.schedule.shiftTypes) {
				expect(['day', 'night', 'off', 'morning', 'afternoon', 'duty24']).toContain(
					shift.id,
				)
			}
		}
	})

	it('localizes built-in shorts and keeps a user-authored short name', () => {
		expect(localizedShiftShortName({ id: 'day', shortName: 'Д' }, 'en')).toBe('D')
		expect(localizedShiftShortName({ id: 'day', shortName: 'Д' }, 'de')).toBe('T')
		expect(localizedShiftShortName({ id: 'night', shortName: 'Н' }, 'fr')).toBe('N')
		expect(localizedShiftShortName({ id: 'off', shortName: 'В' }, 'pl')).toBe('W')
		expect(localizedShiftShortName({ id: 'day', shortName: 'Д' }, 'ru')).toBe('Д')
		expect(
			localizedShiftShortName(
				{ id: 'user-extra', shortName: 'ДС' },
				'en',
			),
		).toBe('ДС')
	})

	it('parses the fixture deep link and ignores other urls', () => {
		expect(
			parsePlayFixtureLocale('shiftcalendarqa://play-fixture?locale=pt-BR'),
		).toBe('pt-BR')
		expect(parsePlayFixtureLocale('shiftcalendarqa://today')).toBeNull()
		expect(
			parsePlayFixtureLocale('shiftcalendarqa://play-fixture?locale=xx'),
		).toBeNull()
	})
})
