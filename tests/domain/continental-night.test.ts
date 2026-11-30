/**
 * B-03 — Continental 8h night is 22:00–06:00 without changing legacy night.
 */

import {
	BUILTIN_SHIFT_TYPES,
	createWorkScheduleFromPreset,
	requireDefaultShiftType,
	requireSchedulePreset,
	SHIFT_TYPE_NIGHT_ID,
	workDurationMinutes,
} from '@/src/domain'

const STAMP = new Date('2027-04-05T12:00:00.000Z')

describe('B-03 Continental night hours', () => {
	it('creates continental night as 22:00–06:00 (8 hours)', () => {
		const schedule = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('continental-223'),
			startDate: '2027-04-05',
			now: STAMP,
		})
		const night = schedule.shiftTypes.find((s) => s.id === SHIFT_TYPE_NIGHT_ID)
		expect(night?.startTime).toBe('22:00')
		expect(night?.endTime).toBe('06:00')
		expect(workDurationMinutes(night!)).toBe(8 * 60)
		const morning = schedule.shiftTypes.find((s) => s.id === 'morning')
		expect(morning?.startTime).toBe('06:00')
		expect(morning?.endTime).toBe('14:00')
		const afternoon = schedule.shiftTypes.find((s) => s.id === 'afternoon')
		expect(afternoon?.startTime).toBe('14:00')
		expect(afternoon?.endTime).toBe('22:00')
	})

	it('does not change the global legacy night definition', () => {
		const legacy = requireDefaultShiftType(SHIFT_TYPE_NIGHT_ID)
		expect(legacy.startTime).toBe('20:00')
		expect(legacy.endTime).toBe('08:00')
		const fromBuiltin = BUILTIN_SHIFT_TYPES.find(
			(s) => s.id === SHIFT_TYPE_NIGHT_ID,
		)
		expect(fromBuiltin?.startTime).toBe('20:00')
	})

	it('preserves explicit caller shiftTypes (no silent rewrite)', () => {
		const customNight = {
			...requireDefaultShiftType(SHIFT_TYPE_NIGHT_ID),
			startTime: '21:00',
			endTime: '05:00',
		}
		const schedule = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('continental-223'),
			startDate: '2027-04-05',
			shiftTypes: [
				requireDefaultShiftType('morning'),
				requireDefaultShiftType('afternoon'),
				customNight,
				requireDefaultShiftType('off'),
			],
			now: STAMP,
		})
		const night = schedule.shiftTypes.find((s) => s.id === SHIFT_TYPE_NIGHT_ID)
		expect(night?.startTime).toBe('21:00')
		expect(night?.endTime).toBe('05:00')
	})

	it('keeps legacy 2-2 night at 20:00–08:00', () => {
		const schedule = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('2-2'),
			startDate: '2026-09-01',
			now: STAMP,
		})
		const night = schedule.shiftTypes.find((s) => s.id === SHIFT_TYPE_NIGHT_ID)
		// 2-2 cycle has no night id in types — day/off only.
		expect(night).toBeUndefined()
		const dayNight = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('day-night-48'),
			startDate: '2026-09-01',
			now: STAMP,
		})
		const n = dayNight.shiftTypes.find((s) => s.id === SHIFT_TYPE_NIGHT_ID)
		expect(n?.startTime).toBe('20:00')
		expect(n?.endTime).toBe('08:00')
	})
})
