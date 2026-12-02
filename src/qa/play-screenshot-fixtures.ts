/**
 * Deterministic Google Play screenshot fixtures (QA / development only).
 *
 * Replaces flaky in-app language, rename, and currency taps. Each locale
 * gets an isolated pair of profiles, built-in shift cycles, one vacation
 * override, and an explicit salary denomination. Amounts are never
 * converted from another currency — minors are stored in the selected code.
 *
 * Production identity must call `assertPlayFixturesAvailable` and stop.
 * This module does not touch ads, analytics, or RuStore billing.
 */

import {
	buildDayOverride,
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	defaultSalarySettingsForCurrency,
	emptyOverrideMap,
	requireSchedulePreset,
	salaryCurrencyMinorScale,
	upsertOverride,
	type SalaryCurrencyCode,
	type SalarySettings,
	type ScheduleProfile,
} from '@/src/domain'
import {
	isProductionAppIdentity,
	resolveAuthoritativeAppVariant,
} from '@/src/config/app-identity'
import type { AppLocale } from '@/src/i18n/locale'
import {
	writeUiPreferences,
	type UiPreferences,
} from '@/src/i18n/preferences'
import {
	saveActiveProfileId,
	saveProfiles,
	saveSalarySettings,
} from '@/src/storage'

/** Illustrative demo hourly rates (major units). Not market claims. */
export const PLAY_FIXTURE_HOURLY_MAJOR: Record<AppLocale, number> = {
	ru: 500,
	en: 23,
	de: 20,
	es: 15,
	fr: 18,
	'pt-BR': 25,
	it: 16,
	pl: 35,
	tr: 200,
	id: 35000,
}

const PLAY_FIXTURE_CURRENCY: Record<AppLocale, SalaryCurrencyCode> = {
	ru: 'RUB',
	en: 'USD',
	de: 'EUR',
	es: 'EUR',
	fr: 'EUR',
	'pt-BR': 'BRL',
	it: 'EUR',
	pl: 'PLN',
	tr: 'TRY',
	id: 'IDR',
}

const PLAY_FIXTURE_NAMES: Record<
	AppLocale,
	{ primary: string; secondary: string }
> = {
	ru: { primary: 'Я', secondary: 'Анна' },
	en: { primary: 'Me', secondary: 'Anna' },
	de: { primary: 'Ich', secondary: 'Anna' },
	es: { primary: 'Yo', secondary: 'Ana' },
	fr: { primary: 'Moi', secondary: 'Anna' },
	'pt-BR': { primary: 'Eu', secondary: 'Ana' },
	it: { primary: 'Io', secondary: 'Anna' },
	pl: { primary: 'Ja', secondary: 'Anna' },
	tr: { primary: 'Ben', secondary: 'Anna' },
	id: { primary: 'Saya', secondary: 'Anna' },
}

/** Cycle origin shared by every locale so December 2026 grids stay comparable. */
export const PLAY_FIXTURE_CYCLE_START = '2026-12-01'

/** Vacation override — localized by override type, not a stored Cyrillic short. */
export const PLAY_FIXTURE_VACATION_DATE = '2026-12-15'

/** 20% night premium, explicit per fixture (not inherited from a prior locale). */
export const PLAY_FIXTURE_NIGHT_BONUS_BPS = 2000

const FIXTURE_NOW = new Date('2026-12-01T09:00:00.000Z')

export type PlayFixtureProof = {
	locale: AppLocale
	currency: SalaryCurrencyCode
	hourlyRateMajor: number
	hourlyRateMinor: number
	nightBonusBps: number
	primary: string
	secondary: string
	primaryPresetId: string
	secondaryPresetId: string
	vacationDate: string
}

export class PlayFixtureUnavailableError extends Error {
	constructor () {
		super('play_fixture_unavailable_in_production')
		this.name = 'PlayFixtureUnavailableError'
	}
}

/**
 * Production builds must not inject demo schedules or currencies.
 * QA and local development are the only allowed identities.
 */
export function assertPlayFixturesAvailable (): void {
	if (isProductionAppIdentity()) {
		throw new PlayFixtureUnavailableError()
	}
	const variant = resolveAuthoritativeAppVariant()
	if (variant !== 'qa' && variant !== 'development') {
		throw new PlayFixtureUnavailableError()
	}
}

export function isPlayFixtureLocale (value: string): value is AppLocale {
	return Object.prototype.hasOwnProperty.call(PLAY_FIXTURE_CURRENCY, value)
}

/** Parse `shiftcalendarqa://play-fixture?locale=pl`. */
export function parsePlayFixtureLocale (url: string | null): AppLocale | null {
	if (!url || !url.includes('play-fixture')) {
		return null
	}
	const match = /[?&]locale=([^&]+)/.exec(url)
	if (!match || !match[1]) {
		return null
	}
	let decoded = match[1]
	try {
		decoded = decodeURIComponent(decoded)
	} catch {
		return null
	}
	return isPlayFixtureLocale(decoded) ? decoded : null
}

export function hourlyMinorForPlayFixture (
	currency: SalaryCurrencyCode,
	major: number,
): number {
	// IDR is zero-decimal (scale 1). Every other code stores cents.
	return major * salaryCurrencyMinorScale(currency)
}

export function buildPlayFixtureProfiles (
	locale: AppLocale,
): { profiles: ScheduleProfile[]; activeId: string } {
	const names = PLAY_FIXTURE_NAMES[locale]
	// Primary: day / night / off / off. Secondary: 2-on / 2-off, shifted
	// so comparison cells are not identical and common days off still exist.
	const primarySchedule = createWorkScheduleFromPreset({
		preset: requireSchedulePreset('day-night-48'),
		startDate: PLAY_FIXTURE_CYCLE_START,
		now: FIXTURE_NOW,
	})
	const secondarySchedule = createWorkScheduleFromPreset({
		preset: requireSchedulePreset('2-2'),
		startDate: '2026-11-30',
		now: FIXTURE_NOW,
	})
	const vacation = buildDayOverride(
		{
			date: PLAY_FIXTURE_VACATION_DATE,
			type: 'vacation',
			shiftTypeId: null,
			note: null,
		},
		null,
		FIXTURE_NOW,
	)
	const primary = buildScheduleProfile({
		name: names.primary,
		schedule: primarySchedule,
		overrides: upsertOverride(emptyOverrideMap(), vacation),
		accent: 'blue',
		isPrimary: true,
		now: FIXTURE_NOW,
	})
	const secondary = buildScheduleProfile({
		name: names.secondary,
		schedule: secondarySchedule,
		overrides: emptyOverrideMap(),
		accent: 'green',
		isPrimary: false,
		now: FIXTURE_NOW,
	})
	return { profiles: [primary, secondary], activeId: primary.id }
}

export function buildPlayFixtureSalary (locale: AppLocale): SalarySettings {
	const currency = PLAY_FIXTURE_CURRENCY[locale]
	const major = PLAY_FIXTURE_HOURLY_MAJOR[locale]
	const base = defaultSalarySettingsForCurrency(currency, FIXTURE_NOW)
	return {
		...base,
		enabled: true,
		mode: 'hourly',
		hourlyRateMinor: hourlyMinorForPlayFixture(currency, major),
		shiftRateMinor: 0,
		nightBonusEnabled: true,
		nightBonusBps: PLAY_FIXTURE_NIGHT_BONUS_BPS,
		nightPayMode: 'whole_shift_kind',
		// Do not carry weekend/holiday premiums or another locale's holidays.
		weekendPremiumEnabled: false,
		holidayPremiumEnabled: false,
		holidayDates: [],
		overtimeEnabled: false,
		profileId: null,
	}
}

export function buildPlayFixturePreferences (
	locale: AppLocale,
): UiPreferences {
	return {
		locale,
		weekStart: 'monday',
		currency: PLAY_FIXTURE_CURRENCY[locale],
	}
}

export function describePlayFixture (locale: AppLocale): PlayFixtureProof {
	const currency = PLAY_FIXTURE_CURRENCY[locale]
	const major = PLAY_FIXTURE_HOURLY_MAJOR[locale]
	const names = PLAY_FIXTURE_NAMES[locale]
	return {
		locale,
		currency,
		hourlyRateMajor: major,
		hourlyRateMinor: hourlyMinorForPlayFixture(currency, major),
		nightBonusBps: PLAY_FIXTURE_NIGHT_BONUS_BPS,
		primary: names.primary,
		secondary: names.secondary,
		primaryPresetId: 'day-night-48',
		secondaryPresetId: '2-2',
		vacationDate: PLAY_FIXTURE_VACATION_DATE,
	}
}

/**
 * Replace schedule, salary, and UI preferences for one locale.
 * Previous locale data is overwritten — never merged — so captures
 * cannot leak names, abbreviations, or currencies.
 */
export async function applyPlayScreenshotFixture (
	locale: AppLocale,
): Promise<PlayFixtureProof> {
	assertPlayFixturesAvailable()
	const built = buildPlayFixtureProfiles(locale)
	const salary = buildPlayFixtureSalary(locale)
	const prefs = buildPlayFixturePreferences(locale)
	const proof = describePlayFixture(locale)

	await saveProfiles(built.profiles)
	await saveActiveProfileId(built.activeId)
	// Bind salary to the primary profile after ids exist.
	await saveSalarySettings({
		...salary,
		profileId: built.activeId,
	})
	await writeUiPreferences(prefs)

	const storedSalary = salary.hourlyRateMinor
	if (storedSalary !== proof.hourlyRateMinor) {
		throw new Error('play_fixture_rate_mismatch')
	}
	if (salary.currencyCode !== proof.currency) {
		throw new Error('play_fixture_currency_mismatch')
	}
	if (built.profiles[0]?.name !== proof.primary) {
		throw new Error('play_fixture_profile_mismatch')
	}
	if (built.profiles[1]?.name !== proof.secondary) {
		throw new Error('play_fixture_profile_mismatch')
	}
	return proof
}
