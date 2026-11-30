/**
 * Independently authored golden vectors for international templates.
 * Expected shift ids come from docs/google-play/specs JSON — not from the
 * implementation under test beyond reading the catalog cycle definitions.
 */

import fs from 'fs'
import path from 'path'

import {
	BUILTIN_SHIFT_TYPES,
	createWorkScheduleFromPreset,
	requireSchedulePreset,
	resolveShiftFromCycle,
	rotateCycleToStartIndex,
	workDurationMinutes,
} from '@/src/domain'

type GoldenFile = {
	vectors: Array<{
		id: string
		templateId: string
		startDate: string
		cycleStartIndex: number
		dates: Record<string, string>
	}>
}

const goldenPath = path.join(
	process.cwd(),
	'docs/google-play/specs/international-shift-templates.golden.json',
)

const golden = JSON.parse(fs.readFileSync(goldenPath, 'utf8')) as GoldenFile

describe('international template golden vectors', () => {
	for (const vector of golden.vectors) {
		it(vector.id, () => {
			const preset = requireSchedulePreset(vector.templateId)
			const cycle = rotateCycleToStartIndex(
				preset.cycle,
				vector.cycleStartIndex,
			)
			for (const [date, expectedId] of Object.entries(vector.dates)) {
				const shift = resolveShiftFromCycle(
					vector.startDate,
					cycle,
					BUILTIN_SHIFT_TYPES,
					date,
				)
				expect(shift.id).toBe(expectedId)
			}
		})
	}
})

describe('extended duty duration', () => {
	it('treats duty24 equal clock times as 24 hours', () => {
		const duty = BUILTIN_SHIFT_TYPES.find((item) => item.id === 'duty24')
		expect(duty).toBeTruthy()
		expect(workDurationMinutes(duty!)).toBe(24 * 60)
	})
})

describe('continental factory clocks', () => {
	it('persists 8h morning/afternoon/night for a full cycle sample', () => {
		const schedule = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('continental-223'),
			startDate: '2027-04-05',
			now: new Date('2027-04-05T12:00:00.000Z'),
		})
		const night = schedule.shiftTypes.find((s) => s.id === 'night')
		expect(night?.startTime).toBe('22:00')
		expect(night?.endTime).toBe('06:00')
		expect(workDurationMinutes(night!)).toBe(8 * 60)
		// Spot-check cycle ids still resolve against continental clocks.
		const shift = resolveShiftFromCycle(
			'2027-04-05',
			schedule.cycle,
			schedule.shiftTypes,
			'2027-04-09',
		)
		expect(shift.id).toBe('night')
		expect(shift.startTime).toBe('22:00')
		expect(shift.endTime).toBe('06:00')
	})
})

describe('legacy preset cycles unchanged', () => {
	it('keeps original 2-2 / 1-1 / day-night-48 sequences', () => {
		expect(requireSchedulePreset('2-2').cycle).toEqual([
			'day',
			'day',
			'off',
			'off',
		])
		expect(requireSchedulePreset('1-1').cycle).toEqual(['day', 'off'])
		expect(requireSchedulePreset('day-night-48').cycle).toEqual([
			'day',
			'night',
			'off',
			'off',
		])
	})
})
