/**
 * Export period presets and range bounds.
 */

import {
	MAX_ICS_EXPORT_DAYS,
	inclusiveDayCount,
	iterateCivilDates,
	monthDateRange,
	resolveExportPeriodPreset,
	validateExportDateRange,
} from '@/src/domain'

describe('export-range', () => {
	it('builds current month ranges', () => {
		const range = monthDateRange(2026, 11)
		expect(range).toEqual({
			startDate: '2026-11-01',
			endDate: '2026-11-30',
		})
		expect(inclusiveDayCount(range)).toBe(30)
	})

	it('resolves next-12-months within the documented max', () => {
		const resolved = resolveExportPeriodPreset(
			'next_12_months',
			2026,
			11,
		)
		expect(resolved.ok).toBe(true)
		if (!resolved.ok) return
		expect(resolved.dayCount).toBeLessThanOrEqual(MAX_ICS_EXPORT_DAYS)
		expect(resolved.range.startDate).toBe('2026-11-01')
		expect(resolved.range.endDate).toBe('2027-10-31')
	})

	it('rejects inverted and oversized custom ranges', () => {
		expect(validateExportDateRange('2026-12-01', '2026-11-01').ok).toBe(false)
		expect(
			validateExportDateRange('2026-01-01', '2027-12-31').ok,
		).toBe(false)
	})

	it('iterates leap-day inclusive spans', () => {
		const dates = iterateCivilDates({
			startDate: '2024-02-28',
			endDate: '2024-03-01',
		})
		expect(dates).toEqual([
			'2024-02-28',
			'2024-02-29',
			'2024-03-01',
		])
	})
})
