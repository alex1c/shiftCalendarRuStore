/**
 * PNG export data model — grid completeness, six-row months, combined compare.
 */

import {
	MONTH_GRID_CELL_COUNT,
	buildCalendarPngFileName,
	buildMonthExportModel,
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	emptyOverrideMap,
	requireSchedulePreset,
} from '@/src/domain'

function profile (name: string, startDate: string, primary = false) {
	return buildScheduleProfile({
		name,
		schedule: createWorkScheduleFromPreset({
			preset: requireSchedulePreset('2-2'),
			startDate,
		}),
		overrides: emptyOverrideMap(),
		accent: 'blue',
		isPrimary: primary,
	})
}

describe('export image model', () => {
	it('always emits a six-row (42-cell) grid', () => {
		// Aug 2026 starts Saturday — needs 6 rows with Monday-first weeks.
		const model = buildMonthExportModel({
			year: 2026,
			month: 8,
			primary: profile('A', '2026-08-01', true),
			weekStartsOn: 1,
			sourceEpoch: 0,
		})
		expect(model.cells).toHaveLength(MONTH_GRID_CELL_COUNT)
		expect(model.cells.filter((c) => c.inCurrentMonth)).toHaveLength(31)
	})

	it('supports Sunday week start without changing cycle labels', () => {
		const monday = buildMonthExportModel({
			year: 2026,
			month: 11,
			primary: profile('A', '2026-11-01', true),
			weekStartsOn: 1,
			sourceEpoch: 0,
		})
		const sunday = buildMonthExportModel({
			year: 2026,
			month: 11,
			primary: profile('A', '2026-11-01', true),
			weekStartsOn: 0,
			sourceEpoch: 0,
		})
		const inMonth = (m: typeof monday) =>
			m.cells.filter((c) => c.inCurrentMonth).map((c) => c.primaryShortName)
		expect(inMonth(sunday)).toEqual(inMonth(monday))
		expect(sunday.cells[0]?.date).not.toBe(monday.cells[0]?.date)
	})

	it('builds combined comparison cells with dual abbreviations', () => {
		const a = profile('Alex', '2026-11-28', true)
		const b = profile('Sam', '2026-11-29', false)
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			primary: a,
			secondary: b,
			combined: true,
			sourceEpoch: 0,
		})
		expect(model.mode).toBe('combined')
		const day28 = model.cells.find((c) => c.date === '2026-11-28')
		expect(day28?.secondaryShortName).toBeTruthy()
		expect(model.summaryLines.some((l) => l.id === 'workShifts')).toBe(true)
	})

	it('preserves custom-looking short names in the legend', () => {
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			primary: profile('A', '2026-11-01', true),
			sourceEpoch: 0,
		})
		expect(model.legend.length).toBeGreaterThan(0)
		expect(model.legend.every((item) => item.shortName.length > 0)).toBe(true)
	})

	it('uses .png filenames', () => {
		expect(
			buildCalendarPngFileName({
				year: 2026,
				month: 11,
				mode: 'single',
				primaryName: 'Я',
				isPrimaryProfile: true,
			}),
		).toMatch(/\.png$/)
	})
})
