/**
 * Phase 5.7 — remaining B-02A / B-02B regressions + decision table.
 * Expected outcomes are independently derived (not from applyCategoryPremiums).
 */

import {
	computeSalaryForPeriod,
	createWorkScheduleFromCustom,
	defaultSalarySettings,
	type SalarySettings,
} from '@/src/domain'

const STAMP = new Date('2026-09-01T12:00:00.000Z')
const SAT = '2026-09-05' // Saturday

function settings (partial: Partial<SalarySettings> = {}): SalarySettings {
	return {
		...defaultSalarySettings(STAMP),
		enabled: true,
		...partial,
	}
}

function customShift (input: {
	kind: 'night' | 'day'
	startTime: string
	endTime: string
	breakMinutes?: number
}) {
	return createWorkScheduleFromCustom({
		name: 'Custom',
		startDate: SAT,
		cycle: ['c1'],
		shiftTypes: [
			{
				id: 'c1',
				name: 'C',
				shortName: 'C',
				kind: input.kind,
				startTime: input.startTime,
				endTime: input.endTime,
				breakMinutes: input.breakMinutes ?? 0,
				color: 'night',
			},
		],
		now: STAMP,
	})
}

describe('B-02A interval fixed-pay eligibility uses overlap only', () => {
	it('night-kind 08:00–16:00 with zero overlap pays weekend not night', () => {
		const totals = computeSalaryForPeriod(
			customShift({ kind: 'night', startTime: '08:00', endTime: '16:00' }),
			{},
			settings({
				mode: 'shift',
				shiftRateMinor: 100_000,
				nightBonusEnabled: true,
				nightBonusBps: 2000,
				weekendPremiumEnabled: true,
				weekendPremiumBps: 10_000,
				nightPayMode: 'interval',
				nightIntervalStart: '22:00',
				nightIntervalEnd: '06:00',
			}),
			SAT,
			SAT,
		)
		expect(totals.nightMinutes).toBe(0)
		expect(totals.nightBonusMinor).toBe(0)
		expect(totals.weekendPremiumMinor).toBe(100_000)
		expect(totals.totalPayMinor).toBe(200_000)
	})

	it('day-kind 20:00–08:00 with overlap still qualifies for night premium', () => {
		const totals = computeSalaryForPeriod(
			customShift({ kind: 'day', startTime: '20:00', endTime: '08:00' }),
			{},
			settings({
				mode: 'shift',
				shiftRateMinor: 100_000,
				nightBonusEnabled: true,
				nightBonusBps: 2000,
				weekendPremiumEnabled: true,
				weekendPremiumBps: 10_000,
				nightPayMode: 'interval',
				nightIntervalStart: '22:00',
				nightIntervalEnd: '06:00',
			}),
			SAT,
			SAT,
		)
		expect(totals.nightMinutes).toBe(480)
		expect(totals.nightBonusMinor).toBe(20_000)
		expect(totals.weekendPremiumMinor).toBe(0)
		expect(totals.totalPayMinor).toBe(120_000)
	})
})

describe('B-02B paid night hours report actual overlap', () => {
	it('fixed 20:00–08:00 reports 480 paid night minutes not 720', () => {
		const totals = computeSalaryForPeriod(
			customShift({ kind: 'night', startTime: '20:00', endTime: '08:00' }),
			{},
			settings({
				mode: 'shift',
				shiftRateMinor: 100_000,
				nightBonusEnabled: true,
				nightBonusBps: 2000,
				nightPayMode: 'interval',
				nightIntervalStart: '22:00',
				nightIntervalEnd: '06:00',
			}),
			SAT,
			SAT,
		)
		expect(totals.scheduledMinutes).toBe(720)
		expect(totals.regularMinutes).toBe(720)
		expect(totals.nightMinutes).toBe(480)
		expect(totals.totalPayMinor).toBe(120_000)
	})

	it('shows paid night hours when night premium is disabled', () => {
		const totals = computeSalaryForPeriod(
			customShift({ kind: 'day', startTime: '20:00', endTime: '08:00' }),
			{},
			settings({
				mode: 'hourly',
				hourlyRateMinor: 10_000,
				nightBonusEnabled: false,
				weekendPremiumEnabled: true,
				weekendPremiumBps: 10_000,
				nightPayMode: 'interval',
				nightIntervalStart: '22:00',
				nightIntervalEnd: '06:00',
			}),
			SAT,
			SAT,
		)
		expect(totals.nightMinutes).toBe(480)
		expect(totals.nightBonusMinor).toBe(0)
		expect(totals.weekendPremiumMinor).toBe(120_000)
	})

	it('unpaid break reducing night overlap updates paid night hours', () => {
		const totals = computeSalaryForPeriod(
			customShift({
				kind: 'night',
				startTime: '20:00',
				endTime: '08:00',
			}),
			{},
			settings({
				mode: 'hourly',
				hourlyRateMinor: 10_000,
				nightBonusEnabled: true,
				nightBonusBps: 2000,
				nightPayMode: 'interval',
				nightIntervalStart: '22:00',
				nightIntervalEnd: '06:00',
				defaultUnpaidBreakMinutes: 60,
				breakAllocation: 'from_night_first',
			}),
			SAT,
			SAT,
		)
		expect(totals.nightMinutes).toBe(420)
		expect(totals.regularMinutes).toBe(660)
	})
})

describe('premium eligibility decision table (independent expectations)', () => {
	type Row = {
		id: string
		kind: 'night' | 'day'
		start: string
		end: string
		mode: 'hourly' | 'shift'
		nightPayMode: 'interval' | 'whole_shift_kind'
		nightOn: boolean
		weekendOn: boolean
		expectNightBonus: boolean
		expectWeekend: boolean
		expectNightMinutes: number
	}

	const RATE = 100_000
	const HOURLY = 10_000

	const rows: Row[] = [
		{
			id: 'interval-nightkind-day-hours',
			kind: 'night',
			start: '08:00',
			end: '16:00',
			mode: 'shift',
			nightPayMode: 'interval',
			nightOn: true,
			weekendOn: true,
			expectNightBonus: false,
			expectWeekend: true,
			expectNightMinutes: 0,
		},
		{
			id: 'interval-daykind-overnight',
			kind: 'day',
			start: '20:00',
			end: '08:00',
			mode: 'shift',
			nightPayMode: 'interval',
			nightOn: true,
			weekendOn: true,
			expectNightBonus: true,
			expectWeekend: false,
			expectNightMinutes: 480,
		},
		{
			id: 'legacy-nightkind-day-hours',
			kind: 'night',
			start: '08:00',
			end: '16:00',
			mode: 'shift',
			nightPayMode: 'whole_shift_kind',
			nightOn: true,
			weekendOn: true,
			expectNightBonus: true,
			expectWeekend: false,
			expectNightMinutes: 480,
		},
		{
			id: 'legacy-night-disabled-weekend',
			kind: 'night',
			start: '20:00',
			end: '08:00',
			mode: 'hourly',
			nightPayMode: 'whole_shift_kind',
			nightOn: false,
			weekendOn: true,
			expectNightBonus: false,
			expectWeekend: true,
			expectNightMinutes: 720,
		},
		{
			id: 'interval-no-overlap-weekend',
			kind: 'day',
			start: '09:00',
			end: '17:00',
			mode: 'shift',
			nightPayMode: 'interval',
			nightOn: true,
			weekendOn: true,
			expectNightBonus: false,
			expectWeekend: true,
			expectNightMinutes: 0,
		},
		{
			id: 'interval-full-night-window',
			kind: 'day',
			start: '22:00',
			end: '06:00',
			mode: 'hourly',
			nightPayMode: 'interval',
			nightOn: true,
			weekendOn: false,
			expectNightBonus: true,
			expectWeekend: false,
			expectNightMinutes: 480,
		},
	]

	it.each(rows)('$id', (row) => {
		const totals = computeSalaryForPeriod(
			customShift({
				kind: row.kind,
				startTime: row.start,
				endTime: row.end,
			}),
			{},
			settings({
				mode: row.mode,
				shiftRateMinor: RATE,
				hourlyRateMinor: HOURLY,
				nightBonusEnabled: row.nightOn,
				nightBonusBps: 2000,
				weekendPremiumEnabled: row.weekendOn,
				weekendPremiumBps: 10_000,
				nightPayMode: row.nightPayMode,
				nightIntervalStart: '22:00',
				nightIntervalEnd: '06:00',
			}),
			SAT,
			SAT,
		)
		expect(totals.nightMinutes).toBe(row.expectNightMinutes)
		expect(totals.nightBonusMinor > 0).toBe(row.expectNightBonus)
		expect(totals.weekendPremiumMinor > 0).toBe(row.expectWeekend)
	})
})
