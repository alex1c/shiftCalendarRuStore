/**
 * Catalog integrity — no duplicate IDs, categories valid, cycles non-empty.
 */

import {
	SCHEDULE_PRESETS,
	SCHEDULE_TEMPLATE_DEFINITIONS,
	filterSchedulePresets,
	rotateCycleToStartIndex,
} from '@/src/domain'

describe('schedule template catalog', () => {
	it('has unique ids', () => {
		const ids = SCHEDULE_TEMPLATE_DEFINITIONS.map((item) => item.id)
		expect(new Set(ids).size).toBe(ids.length)
	})

	it('exposes the same ids through SCHEDULE_PRESETS', () => {
		expect(SCHEDULE_PRESETS.map((item) => item.id).sort()).toEqual(
			SCHEDULE_TEMPLATE_DEFINITIONS.map((item) => item.id).sort(),
		)
	})

	it('keeps every cycle within custom builder max length', () => {
		for (const template of SCHEDULE_TEMPLATE_DEFINITIONS) {
			expect(template.cycle.length).toBeGreaterThan(0)
			expect(template.cycle.length).toBeLessThanOrEqual(31)
		}
	})

	it('finds Panama via aliases without duplicating Pitman id', () => {
		const hits = filterSchedulePresets('panama')
		expect(hits.some((item) => item.id === 'panama-223')).toBe(true)
		expect(hits.some((item) => item.id === 'pitman-223')).toBe(false)
	})

	it('maps 12/36 search to the 1-1 alias', () => {
		const hits = filterSchedulePresets('12/36')
		expect(hits.map((item) => item.id)).toContain('1-1')
	})
})

describe('rotateCycleToStartIndex', () => {
	it('rotates without mutating the source', () => {
		const source = ['day', 'day', 'off', 'off'] as const
		const rotated = rotateCycleToStartIndex(source, 2)
		expect(rotated).toEqual(['off', 'off', 'day', 'day'])
		expect([...source]).toEqual(['day', 'day', 'off', 'off'])
	})

	it('is a no-op for index 0', () => {
		expect(rotateCycleToStartIndex(['a', 'b'], 0)).toEqual(['a', 'b'])
	})
})
