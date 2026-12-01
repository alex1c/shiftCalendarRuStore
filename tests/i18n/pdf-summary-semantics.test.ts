import { seedExportSource } from '@/tests/export/source-fixture'
/**
 * P1-3 — PDF summary rows localize by semantic id, not array index.
 */

import {
	buildMonthExportModel,
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	requireSchedulePreset,
} from '@/src/domain'
import { localizeCalendarExportModel } from '@/src/i18n/localize-pdf'

const STAMP = new Date('2026-11-01T12:00:00.000Z')

function novemberProfile () {
	const schedule = createWorkScheduleFromPreset({
		preset: requireSchedulePreset('2-2'),
		startDate: '2026-11-01',
		now: STAMP,
	})
	return buildScheduleProfile({
		name: 'Alex',
		schedule,
		accent: 'blue',
		isPrimary: true,
		now: STAMP,
	})
}

describe('P1-3 PDF summary semantic ids', () => {
	it('keeps off-days labeled as days off after EN localization', async () => {
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			source: await seedExportSource(novemberProfile())
		})
		const off = model.summaryLines.find((line) => line.id === 'offDays')
		expect(off).toBeTruthy()
		expect(Number(off!.value)).toBeGreaterThan(0)
		const en = localizeCalendarExportModel(model, 'en')
		const enOff = en.summaryLines.find((line) => line.id === 'offDays')
		expect(enOff?.label.toLowerCase()).toMatch(/off|day/)
		expect(enOff?.value).toBe(off!.value)
		const night = en.summaryLines.find((line) => line.id === 'workShifts')
		expect(night?.label.toLowerCase()).not.toMatch(/night/)
	})

	it('preserves custom short names that look like built-in letters', async () => {
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			source: await seedExportSource(novemberProfile())
		})
		const withCustom = {
			...model,
			legend: [
				...model.legend,
				{
					shortName: 'Д',
					label: 'Доплата',
					shiftTypeId: 'custom-user-d',
				},
			],
			cells: model.cells,
		}
		const en = localizeCalendarExportModel(withCustom, 'en')
		const custom = en.legend.find((item) => item.shiftTypeId === 'custom-user-d')
		expect(custom?.shortName).toBe('Д')
		expect(custom?.label).toBe('Доплата')
	})

	it('English work hours use localized units, not Russian ч', async () => {
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			source: await seedExportSource(novemberProfile())
		})
		const hours = model.summaryLines.find((line) => line.id === 'workHours')
		expect(hours?.quantity.unit).toBe('minutes')
		const en = localizeCalendarExportModel(model, 'en')
		const enHours = en.summaryLines.find((line) => line.id === 'workHours')
		expect(enHours?.value).toMatch(/\d/)
		expect(enHours?.value).not.toMatch(/ч|мин/)
		expect(enHours?.value.toLowerCase()).toMatch(/h|min|hour/)
	})

	it('localizes leave-day quantities without Russian plurals', async () => {
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			source: await seedExportSource(novemberProfile())
		})
		const withLeave = {
			...model,
			summaryLines: [
				...model.summaryLines,
				{
					id: 'vacation' as const,
					label: 'Отпуск',
					value: '3',
					quantity: { unit: 'days' as const, amount: 3 },
				},
				{
					id: 'sick' as const,
					label: 'Больничный',
					value: '1',
					quantity: { unit: 'days' as const, amount: 1 },
				},
			],
		}
		const en = localizeCalendarExportModel(withLeave, 'en')
		const vacation = en.summaryLines.find((line) => line.id === 'vacation')
		const sick = en.summaryLines.find((line) => line.id === 'sick')
		expect(vacation?.value.toLowerCase()).toMatch(/day/)
		expect(vacation?.value).not.toMatch(/день|дня|дней/)
		expect(sick?.value.toLowerCase()).toMatch(/day/)
	})

	it('localizes RU/DE/ID summary ids consistently', async () => {
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			source: await seedExportSource(novemberProfile())
		})
		for (const locale of ['ru', 'de', 'id'] as const) {
			const localized = localizeCalendarExportModel(model, locale)
			expect(localized.summaryLines.map((l) => l.id)).toEqual(
				model.summaryLines.map((l) => l.id),
			)
			expect(
				localized.summaryLines.find((l) => l.id === 'offDays')?.value,
			).toBe(model.summaryLines.find((l) => l.id === 'offDays')?.value)
		}
	})
})
