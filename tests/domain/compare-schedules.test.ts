/**
 * Golden vectors for schedule-day comparison (civil days only).
 */

import {
	buildDayOverride,
	buildScheduleProfile,
	COMPARE_FUTURE_SEARCH_DAYS,
	buildCompareSchedulesBundle,
	classifyProfileDay,
	compareDayCategory,
	compareSchedulesInMonth,
	compareSchedulesOnDate,
	createWorkScheduleFromPreset,
	emptyOverrideMap,
	findCompareForwardOutlook,
	getEffectiveDay,
	requireSchedulePreset,
	upsertOverride,
	validateDayOverride,
	type DayOverride,
	type DayOverrideInput,
} from '@/src/domain'

function overrideFrom (input: DayOverrideInput): DayOverride {
	const checked = validateDayOverride(input)
	if (!checked.ok) {
		throw new Error(checked.message)
	}
	return buildDayOverride(checked.value, null)
}

function profile2_2 (name: string, startDate: string) {
	const schedule = createWorkScheduleFromPreset({
		preset: requireSchedulePreset('2-2'),
		startDate,
	})
	return buildScheduleProfile({
		name,
		schedule,
		overrides: emptyOverrideMap(),
		accent: 'blue',
		isPrimary: name === 'A',
	})
}

describe('compare-schedules domain', () => {
	const a = profile2_2('A', '2026-11-28')
	// Offset peer so phases differ: B starts one day later → opposite pattern.
	const b = profile2_2('B', '2026-11-29')

	it('classifies work vs scheduled off from the effective engine', () => {
		const dayA = getEffectiveDay(a.schedule, '2026-11-28', a.overrides)
		const dayB = getEffectiveDay(b.schedule, '2026-11-28', b.overrides)
		expect(classifyProfileDay(dayA)).toBe('work')
		expect(classifyProfileDay(dayB)).toBe('scheduled_off')
		expect(compareDayCategory('work', 'scheduled_off')).toBe('only_first_works')
	})

	it('marks both_scheduled_off only for recreational leave (not sick)', () => {
		expect(compareDayCategory('scheduled_off', 'vacation')).toBe(
			'both_scheduled_off',
		)
		expect(compareDayCategory('scheduled_off', 'sick')).toBe('mixed_nonwork')
		expect(compareDayCategory('sick', 'sick')).toBe('mixed_nonwork')
	})

	it('applies sick override without counting as common recreational off', () => {
		const aSick = {
			...a,
			overrides: upsertOverride(
				a.overrides,
				overrideFrom({ date: '2026-11-30', type: 'sick' }),
			),
		}
		// 2-2 from 2026-11-28: day,day,off,off → 30 is off for A; B from 29: day on 29, off 30?
		// A start 28: 28 D, 29 D, 30 V, 1 V
		// B start 29: 29 D, 30 D, 1 V, 2 V
		const on30 = compareSchedulesOnDate(aSick, b, '2026-11-30')
		expect(on30.first.dayClass).toBe('sick')
		expect(on30.isCommonScheduledOff).toBe(false)
		expect(on30.category).toBe('only_second_works')
	})

	it('computes month category tallies without mutating schedules', () => {
		const before = JSON.stringify(a.schedule)
		const { stats } = compareSchedulesInMonth(a, b, 2026, 11)
		expect(JSON.stringify(a.schedule)).toBe(before)
		expect(stats.commonScheduledDaysOff + stats.bothWork + stats.onlyFirstWorks + stats.onlySecondWorks + stats.mixedNonwork).toBe(30)
		expect(stats.commonScheduledDaysOff).toBeGreaterThan(0)
		expect(stats.bothWork).toBeGreaterThan(0)
	})

	it('finds next common scheduled off and a consecutive block within horizon', () => {
		// Identical schedules → every off day is common.
		const twin = profile2_2('Twin', '2026-11-28')
		const outlook = findCompareForwardOutlook(a, twin, '2026-11-28')
		expect(outlook.searchDays).toBe(COMPARE_FUTURE_SEARCH_DAYS)
		expect(outlook.nextCommonScheduledOff).toBe('2026-11-30')
		expect(outlook.nextCommonOffBlock).toEqual({
			startDate: '2026-11-30',
			endDate: '2026-12-01',
			dayCount: 2,
		})
	})

	it('bundles portable contract metadata', () => {
		const bundle = buildCompareSchedulesBundle({
			first: a,
			second: b,
			year: 2026,
			month: 11,
			fromDate: '2026-11-28',
		})
		expect(bundle.contractVersion).toBe(1)
		expect(bundle.semantics).toBe('schedule_day_comparison')
		expect(bundle.month.stats.year).toBe(2026)
	})

	it('flags overnight / 24h work when the effective shift crosses midnight', () => {
		const duty = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('24-48'),
			startDate: '2026-11-28',
		})
		const p = buildScheduleProfile({
			name: 'Duty',
			schedule: duty,
			overrides: emptyOverrideMap(),
			accent: 'teal',
			isPrimary: true,
		})
		// Find the first work day in the cycle so we assert on duty24, not OFF.
		let workDate = '2026-11-28'
		for (let i = 0; i < 5; i += 1) {
			const iso = `2026-11-${String(28 + i).padStart(2, '0')}`
			const sample = compareSchedulesOnDate(p, a, iso)
			if (sample.first.dayClass === 'work') {
				workDate = iso
				expect(sample.first.crossesMidnight).toBe(true)
				expect(sample.isCommonScheduledOff).toBe(false)
				return
			}
		}
		throw new Error(`no work day near ${workDate}`)
	})
})
