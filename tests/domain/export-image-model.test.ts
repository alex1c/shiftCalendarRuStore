import { seedExportSource } from '@/tests/export/source-fixture'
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
	it('always emits a six-row (42-cell) grid', async () => {
		// Aug 2026 starts Saturday — needs 6 rows with Monday-first weeks.
		const model = buildMonthExportModel({
			year: 2026,
			month: 8,
			weekStartsOn: 1,
			source: await seedExportSource(profile('A', '2026-08-01', true))
		})
		expect(model.cells).toHaveLength(MONTH_GRID_CELL_COUNT)
		expect(model.cells.filter((c) => c.inCurrentMonth)).toHaveLength(31)
	})

	it('supports Sunday week start without changing cycle labels', async () => {
		const monday = buildMonthExportModel({
			year: 2026,
			month: 11,
			weekStartsOn: 1,
			source: await seedExportSource(profile('A', '2026-11-01', true))
		})
		const sunday = buildMonthExportModel({
			year: 2026,
			month: 11,
			weekStartsOn: 0,
			source: await seedExportSource(profile('A', '2026-11-01', true))
		})
		const inMonth = (m: typeof monday) =>
			m.cells.filter((c) => c.inCurrentMonth).map((c) => c.primaryShortName)
		expect(inMonth(sunday)).toEqual(inMonth(monday))
		expect(sunday.cells[0]?.date).not.toBe(monday.cells[0]?.date)
	})

	it('builds combined comparison cells with dual abbreviations', async () => {
		const a = profile('Alex', '2026-11-28', true)
		const b = profile('Sam', '2026-11-29', false)
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			source: await seedExportSource(a, b)
		})
		expect(model.mode).toBe('combined')
		const day28 = model.cells.find((c) => c.date === '2026-11-28')
		expect(day28?.secondaryShortName).toBeTruthy()
		expect(model.summaryLines.some((l) => l.id === 'workShifts')).toBe(true)
	})

	it('preserves custom-looking short names in the legend', async () => {
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			source: await seedExportSource(profile('A', '2026-11-01', true))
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
