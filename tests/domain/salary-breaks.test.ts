/**
 * Phase 5.5 — unpaid breaks, night intervals, premium stacking.
 */

import {
	allocateUnpaidBreak,
	buildDayOverride,
	computeSalaryForPeriod,
	createWorkScheduleFromCustom,
	createWorkScheduleFromPreset,
	DEFAULT_SHIFT_TYPES,
	defaultSalarySettings,
	normalizeSalarySettings,
	payForMinutes,
	requireSchedulePreset,
	resolveUnpaidBreakMinutes,
	splitScheduledNightDayMinutes,
	getEffectiveDay,
	upsertOverride,
	validateDayOverride,
	type DayOverride,
	type DayOverrideInput,
	type SalarySettings,
} from '@/src/domain'

const STAMP = new Date('2026-09-01T12:00:00.000Z')
const HOURLY = 45_000 // 450 major / hour at scale 100
const SHIFT = 500_000

function settings (partial: Partial<SalarySettings> = {}): SalarySettings {
	return {
		...defaultSalarySettings(STAMP),
		enabled: true,
		mode: 'hourly',
		hourlyRateMinor: HOURLY,
		...partial,
	}
}

function overrideFrom (input: DayOverrideInput): DayOverride {
	const checked = validateDayOverride(input)
	if (!checked.ok) {
		throw new Error(checked.message)
	}
	return buildDayOverride(checked.value, null, STAMP)
}

function twoTwo (start = '2026-09-01') {
	return createWorkScheduleFromPreset({
		preset: requireSchedulePreset('2-2'),
		startDate: start,
		shiftTypes: DEFAULT_SHIFT_TYPES,
		now: STAMP,
	})
}

describe('unpaid breaks', () => {
	it('keeps legacy hourly pay when break fields stay zero', () => {
		const schedule = twoTwo()
		const legacy = computeSalaryForPeriod(
			schedule,
			{},
			settings(),
			'2026-09-01',
			'2026-09-01',
		)
		expect(legacy.regularMinutes).toBe(12 * 60)
		expect(legacy.unpaidBreakMinutes).toBe(0)
		expect(legacy.scheduledMinutes).toBe(12 * 60)
		expect(legacy.totalPayMinor).toBe(540_000)
	})

	it('reduces hourly pay by unpaid break minutes', () => {
		const schedule = twoTwo()
		const totals = computeSalaryForPeriod(
			schedule,
			{},
			settings({ defaultUnpaidBreakMinutes: 60 }),
			'2026-09-01',
			'2026-09-01',
		)
		expect(totals.scheduledMinutes).toBe(12 * 60)
		expect(totals.unpaidBreakMinutes).toBe(60)
		expect(totals.regularMinutes).toBe(11 * 60)
		expect(totals.regularPayMinor).toBe(payForMinutes(11 * 60, HOURLY))
	})

	it('does not reduce fixed per-shift payment when breaks are set', () => {
		const schedule = twoTwo()
		const totals = computeSalaryForPeriod(
			schedule,
			{},
			settings({
				mode: 'shift',
				hourlyRateMinor: 0,
				shiftRateMinor: SHIFT,
				defaultUnpaidBreakMinutes: 90,
			}),
			'2026-09-01',
			'2026-09-01',
		)
		expect(totals.unpaidBreakMinutes).toBe(90)
		expect(totals.regularShifts).toBe(1)
		expect(totals.regularPayMinor).toBe(SHIFT)
		expect(totals.totalPayMinor).toBe(SHIFT)
	})

	it('clamps unpaid break to scheduled duration', () => {
		const schedule = twoTwo()
		const totals = computeSalaryForPeriod(
			schedule,
			{},
			settings({ defaultUnpaidBreakMinutes: 20 * 60 }),
			'2026-09-01',
			'2026-09-01',
		)
		expect(totals.unpaidBreakMinutes).toBe(12 * 60)
		expect(totals.regularMinutes).toBe(0)
		expect(totals.regularPayMinor).toBe(0)
	})

	it('uses shift-type break override over default', () => {
		const schedule = twoTwo()
		const day = getEffectiveDay(schedule, '2026-09-01', {})
		const cfg = settings({
			defaultUnpaidBreakMinutes: 30,
			shiftTypeBreakMinutes: { [day.shift.id]: 60 },
		})
		expect(resolveUnpaidBreakMinutes(day, cfg)).toBe(60)
	})
})

describe('night interval + break allocation', () => {
	it('splits overnight 20:00–08:00 against 22:00–06:00', () => {
		const split = splitScheduledNightDayMinutes({
			startTime: '20:00',
			endTime: '08:00',
			nightStart: '22:00',
			nightEnd: '06:00',
		})
		expect(split.scheduledMinutes).toBe(12 * 60)
		expect(split.nightMinutes).toBe(8 * 60)
		expect(split.dayMinutes).toBe(4 * 60)
	})

	it('allocates break from day first without inventing a clock position', () => {
		const allocated = allocateUnpaidBreak({
			dayMinutes: 4 * 60,
			nightMinutes: 8 * 60,
			unpaidBreakMinutes: 60,
			policy: 'from_day_first',
		})
		expect(allocated.paidDayMinutes).toBe(3 * 60)
		expect(allocated.paidNightMinutes).toBe(8 * 60)
	})

	it('pays interval night bonus only on paid night minutes', () => {
		const schedule = createWorkScheduleFromCustom({
			name: 'Night',
			startDate: '2026-09-01',
			cycle: ['n1'],
			shiftTypes: [
				{
					id: 'n1',
					name: 'Night',
					shortName: 'N',
					kind: 'night',
					startTime: '20:00',
					endTime: '08:00',
					breakMinutes: 0,
					color: 'night',
				},
			],
			now: STAMP,
		})
		const totals = computeSalaryForPeriod(
			schedule,
			{},
			settings({
				nightBonusEnabled: true,
				nightBonusBps: 2000,
				nightPayMode: 'interval',
				nightIntervalStart: '22:00',
				nightIntervalEnd: '06:00',
				defaultUnpaidBreakMinutes: 60,
				breakAllocation: 'from_day_first',
			}),
			'2026-09-01',
			'2026-09-01',
		)
		// Day portion 4h − 1h break = 3h; night 8h untouched.
		expect(totals.nightMinutes).toBe(8 * 60)
		expect(totals.regularMinutes).toBe(11 * 60)
		expect(totals.nightBonusMinor).toBe(
			Math.round((payForMinutes(8 * 60, HOURLY) * 2000) / 10_000),
		)
	})
})

describe('weekend / holiday premium stacking', () => {
	it('applies weekend premium only when not a night-kind shift', () => {
		// 2026-09-05 is Saturday; 2-2 from Sep 1: 1D 2D 3O 4O 5D …
		const schedule = twoTwo('2026-09-01')
		const totals = computeSalaryForPeriod(
			schedule,
			{},
			settings({
				weekendPremiumEnabled: true,
				weekendPremiumBps: 1000,
			}),
			'2026-09-05',
			'2026-09-05',
		)
		expect(totals.weekendMinutes).toBe(12 * 60)
		expect(totals.weekendPremiumMinor).toBeGreaterThan(0)
		expect(totals.nightBonusMinor).toBe(0)
	})

	it('does not stack night and weekend premiums on the same shift', () => {
		const schedule = createWorkScheduleFromCustom({
			name: 'Sat night',
			startDate: '2026-09-05',
			cycle: ['n1'],
			shiftTypes: [
				{
					id: 'n1',
					name: 'Night',
					shortName: 'N',
					kind: 'night',
					startTime: '20:00',
					endTime: '08:00',
					breakMinutes: 0,
					color: 'night',
				},
			],
			now: STAMP,
		})
		const totals = computeSalaryForPeriod(
			schedule,
			{},
			settings({
				nightBonusEnabled: true,
				nightBonusBps: 2000,
				weekendPremiumEnabled: true,
				weekendPremiumBps: 1000,
			}),
			'2026-09-05',
			'2026-09-05',
		)
		expect(totals.nightMinutes).toBe(12 * 60)
		expect(totals.weekendMinutes).toBe(0)
		expect(totals.weekendPremiumMinor).toBe(0)
		expect(totals.nightBonusMinor).toBeGreaterThan(0)
	})

	it('applies holiday premium from explicit dates only', () => {
		const schedule = twoTwo('2026-09-01')
		const totals = computeSalaryForPeriod(
			schedule,
			{},
			settings({
				holidayPremiumEnabled: true,
				holidayPremiumBps: 1000,
				holidayDates: ['2026-09-01'],
			}),
			'2026-09-01',
			'2026-09-01',
		)
		expect(totals.holidayMinutes).toBe(12 * 60)
		expect(totals.holidayPremiumMinor).toBe(
			Math.round((payForMinutes(12 * 60, HOURLY) * 1000) / 10_000),
		)
	})
})

describe('24-hour shifts, overtime, overrides, templates', () => {
	it('handles a 24-hour shift with unpaid break', () => {
		const schedule = createWorkScheduleFromCustom({
			name: '24h',
			startDate: '2026-09-01',
			cycle: ['d24'],
			shiftTypes: [
				{
					id: 'd24',
					name: 'Day24',
					shortName: '24',
					kind: 'day',
					startTime: '08:00',
					endTime: '08:00',
					breakMinutes: 0,
					color: 'day',
				},
			],
			now: STAMP,
		})
		const totals = computeSalaryForPeriod(
			schedule,
			{},
			settings({ defaultUnpaidBreakMinutes: 60 }),
			'2026-09-01',
			'2026-09-01',
		)
		expect(totals.scheduledMinutes).toBe(24 * 60)
		expect(totals.unpaidBreakMinutes).toBe(60)
		expect(totals.regularMinutes).toBe(23 * 60)
	})

	it('pays overtime separately without double-counting base minutes', () => {
		const schedule = twoTwo()
		const overrides = upsertOverride(
			{},
			overrideFrom({
				date: '2026-09-01',
				type: 'overtime',
				overtimeMinutes: 120,
			}),
		)
		const totals = computeSalaryForPeriod(
			schedule,
			overrides,
			settings({
				overtimeEnabled: true,
				overtimeMultiplierHundredths: 150,
			}),
			'2026-09-01',
			'2026-09-01',
		)
		expect(totals.regularMinutes).toBe(12 * 60)
		expect(totals.overtimeMinutes).toBe(120)
		expect(totals.overtimePayMinor).toBe(
			Math.round((payForMinutes(120, HOURLY) * 150) / 100),
		)
		expect(totals.totalPayMinor).toBe(
			totals.regularPayMinor + totals.overtimePayMinor,
		)
	})

	it('respects custom day override start/end for paid hours', () => {
		const schedule = twoTwo()
		const overrides = upsertOverride(
			{},
			overrideFrom({
				date: '2026-09-01',
				type: 'custom',
				isWork: true,
				customName: 'Short',
				customShortName: 'S',
				startTime: '09:00',
				endTime: '17:00',
				breakMinutes: 30,
			}),
		)
		const totals = computeSalaryForPeriod(
			schedule,
			overrides,
			settings(),
			'2026-09-01',
			'2026-09-01',
		)
		expect(totals.scheduledMinutes).toBe(8 * 60)
		expect(totals.unpaidBreakMinutes).toBe(30)
		expect(totals.regularMinutes).toBe(7 * 60 + 30)
	})

	it('keeps international 2-2 template pay across a month boundary', () => {
		const schedule = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('2-2'),
			startDate: '2026-02-28',
			shiftTypes: DEFAULT_SHIFT_TYPES,
			now: STAMP,
		})
		const feb = computeSalaryForPeriod(
			schedule,
			{},
			settings(),
			'2026-02-28',
			'2026-03-01',
		)
		// Non-leap 2026: Feb 28 + Mar 1 → two work days in 2-2 from Feb 28.
		expect(feb.regularShifts).toBe(2)
		expect(feb.regularMinutes).toBe(24 * 60)
	})

	it('treats zero-length unpaid break as a no-op', () => {
		const schedule = twoTwo()
		const totals = computeSalaryForPeriod(
			schedule,
			{},
			settings({ defaultUnpaidBreakMinutes: 0 }),
			'2026-09-01',
			'2026-09-01',
		)
		expect(totals.unpaidBreakMinutes).toBe(0)
		expect(totals.totalPayMinor).toBe(540_000)
	})
})

describe('currency rounding and language isolation', () => {
	it('rounds hourly pay with mulDiv half-up in minor units', () => {
		// 7 minutes × 100 minor/hour → 12 after half-up (700/60 = 11.666…).
		expect(payForMinutes(7, 100)).toBe(12)
	})

	it('preserves IDR zero-decimal minors without reinterpretation', () => {
		const schedule = twoTwo()
		const totals = computeSalaryForPeriod(
			schedule,
			{},
			settings({
				currencyCode: 'IDR',
				currencyMinorScale: 1,
				hourlyRateMinor: 50_000,
			}),
			'2026-09-01',
			'2026-09-01',
		)
		expect(totals.regularPayMinor).toBe(payForMinutes(12 * 60, 50_000))
	})

	it('normalize fills Phase 5.5 defaults without changing rates', () => {
		const legacy = {
			enabled: true,
			mode: 'hourly' as const,
			hourlyRateMinor: 45_000,
			shiftRateMinor: 0,
			nightBonusEnabled: false,
			nightBonusBps: 2000,
			overtimeEnabled: false,
			overtimeMultiplierHundredths: 150,
			overtimeHourlyRateMinor: 0,
			extraShiftMultiplierHundredths: 100,
			createdAt: STAMP.toISOString(),
			updatedAt: STAMP.toISOString(),
		}
		const normalized = normalizeSalarySettings(legacy)
		expect(normalized.defaultUnpaidBreakMinutes).toBe(0)
		expect(normalized.weekendPremiumEnabled).toBe(false)
		expect(normalized.nightPayMode).toBe('whole_shift_kind')
		expect(normalized.hourlyRateMinor).toBe(45_000)
		expect(normalized.currencyCode).toBe('RUB')
	})

	it('does not change scheduled clock span when salary breaks are configured', () => {
		const schedule = twoTwo()
		const day = getEffectiveDay(schedule, '2026-09-01', {})
		expect(day.shift.startTime).toBe('08:00')
		expect(day.shift.endTime).toBe('20:00')
		const withBreak = computeSalaryForPeriod(
			schedule,
			{},
			settings({ defaultUnpaidBreakMinutes: 60 }),
			'2026-09-01',
			'2026-09-01',
		)
		expect(withBreak.scheduledMinutes).toBe(12 * 60)
		expect(day.shift.startTime).toBe('08:00')
		expect(day.shift.endTime).toBe('20:00')
	})
})
