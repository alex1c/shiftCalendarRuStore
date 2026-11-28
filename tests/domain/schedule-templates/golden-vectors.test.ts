/**
 * Independently authored golden vectors for international templates.
 * Expected shift ids come from docs/google-play/specs JSON — not from the
 * implementation under test beyond reading the catalog cycle definitions.
 */

import fs from 'fs'
import path from 'path'

import {
	BUILTIN_SHIFT_TYPES,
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
