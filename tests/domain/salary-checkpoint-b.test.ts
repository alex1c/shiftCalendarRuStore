/**
 * Checkpoint B regressions — B-01 night windows, B-02 premium precedence.
 * Expected values are independently derived from the documented policies.
 */

import {
	computeSalaryForPeriod,
	createWorkScheduleFromCustom,
	defaultSalarySettings,
	splitScheduledNightDayMinutes,
	type SalarySettings,
} from '@/src/domain'

const STAMP = new Date('2026-09-01T12:00:00.000Z')
// 2026-09-05 is Saturday.
const SAT = '2026-09-05'

function settings (partial: Partial<SalarySettings> = {}): SalarySettings {
	return {
		...defaultSalarySettings(STAMP),
		enabled: true,
		...partial,
	}
}

function overnightSchedule (kind: 'night' | 'day' = 'night') {
	return createWorkScheduleFromCustom({
		name: 'Overnight',
		startDate: SAT,
		cycle: ['n1'],
		shiftTypes: [
			{
				id: 'n1',
				name: 'Night',
				shortName: 'N',
				kind,
				startTime: '20:00',
				endTime: '08:00',
				breakMinutes: 0,
				color: 'night',
			},
		],
		now: STAMP,
	})
}

describe('B-01 early-morning night-window intersection', () => {
	const night = { nightStart: '22:00', nightEnd: '06:00' }

	it('counts 00:00–08:00 as 360 night minutes', () => {
		const split = splitScheduledNightDayMinutes({
			startTime: '00:00',
			endTime: '08:00',
			...night,
		})
		expect(split.scheduledMinutes).toBe(8 * 60)
		expect(split.nightMinutes).toBe(360)
		expect(split.dayMinutes).toBe(120)
	})

	it('counts 02:00–10:00 as 240 night minutes', () => {
		const split = splitScheduledNightDayMinutes({
			startTime: '02:00',
			endTime: '10:00',
			...night,
		})
		expect(split.scheduledMinutes).toBe(8 * 60)
		expect(split.nightMinutes).toBe(240)
		expect(split.dayMinutes).toBe(240)
	})

	it('counts midnight-to-midnight 24h as 480 night minutes', () => {
		const split = splitScheduledNightDayMinutes({
			startTime: '00:00',
			endTime: '00:00',
			...night,
		})
		expect(split.scheduledMinutes).toBe(24 * 60)
		expect(split.nightMinutes).toBe(480)
		expect(split.dayMinutes).toBe(16 * 60)
	})

	it('keeps evening 20:00–08:00 at 480 night minutes', () => {
		const split = splitScheduledNightDayMinutes({
			startTime: '20:00',
			endTime: '08:00',
			...night,
		})
		expect(split.nightMinutes).toBe(480)
		expect(split.dayMinutes).toBe(240)
	})

	it('handles non-wrapping night 22:00–23:00 without false morning hits', () => {
		const split = splitScheduledNightDayMinutes({
			startTime: '00:00',
			endTime: '08:00',
			nightStart: '22:00',
			nightEnd: '23:00',
		})
		expect(split.nightMinutes).toBe(0)
	})

	it('treats exact night boundaries as half-open [start, end)', () => {
		const atStart = splitScheduledNightDayMinutes({
			startTime: '22:00',
			endTime: '22:30',
			...night,
		})
		expect(atStart.nightMinutes).toBe(30)
		const atEnd = splitScheduledNightDayMinutes({
			startTime: '06:00',
			endTime: '07:00',
			...night,
		})
		expect(atEnd.nightMinutes).toBe(0)
	})
})

describe('B-02 premium precedence', () => {
	it('Case A: fixed Saturday overnight — night wins over weekend (interval)', () => {
		const totals = computeSalaryForPeriod(
			overnightSchedule('night'),
			{},
			settings({
				mode: 'shift',
				shiftRateMinor: 100_000,
				hourlyRateMinor: 0,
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
		// Base 100000 + night 20% only → 120000 (not 220000).
		expect(totals.totalPayMinor).toBe(120_000)
		expect(totals.nightBonusMinor).toBe(20_000)
		expect(totals.weekendPremiumMinor).toBe(0)
	})

	it('Case B: hourly Saturday overnight — disabled night must not suppress weekend', () => {
		const totals = computeSalaryForPeriod(
			overnightSchedule('night'),
			{},
			settings({
				mode: 'hourly',
				hourlyRateMinor: 10_000,
				nightBonusEnabled: false,
				weekendPremiumEnabled: true,
				weekendPremiumBps: 10_000,
				nightPayMode: 'whole_shift_kind',
			}),
			SAT,
			SAT,
		)
		// 12h × 10000 = 120000 base + 100% weekend = 240000.
		expect(totals.regularPayMinor).toBe(120_000)
		expect(totals.weekendPremiumMinor).toBe(120_000)
		expect(totals.nightBonusMinor).toBe(0)
		expect(totals.totalPayMinor).toBe(240_000)
	})

	it('does not stack holiday under an eligible night shift', () => {
		const totals = computeSalaryForPeriod(
			overnightSchedule('night'),
			{},
			settings({
				mode: 'shift',
				shiftRateMinor: 100_000,
				nightBonusEnabled: true,
				nightBonusBps: 2000,
				holidayPremiumEnabled: true,
				holidayPremiumBps: 10_000,
				holidayDates: [SAT],
			}),
			SAT,
			SAT,
		)
		expect(totals.totalPayMinor).toBe(120_000)
		expect(totals.holidayPremiumMinor).toBe(0)
	})
})
