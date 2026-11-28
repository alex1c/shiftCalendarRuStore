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
	it('keeps off-days labeled as days off after EN localization', () => {
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			primary: novemberProfile(),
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

	it('preserves custom short names that look like built-in letters', () => {
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			primary: novemberProfile(),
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

	it('localizes RU/DE/ID summary ids consistently', () => {
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			primary: novemberProfile(),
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
