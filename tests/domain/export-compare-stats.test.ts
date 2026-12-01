import { seedExportSource } from '@/tests/export/source-fixture'
/**
 * B-06 — combined export common-off stats match comparison classifier.
 */

import {
	buildMonthExportModel,
	buildScheduleProfile,
	compareSchedulesInMonth,
	createWorkScheduleFromPreset,
	emptyOverrideMap,
	requireSchedulePreset,
	upsertOverride,
	validateDayOverride,
	buildDayOverride,
} from '@/src/domain'

const STAMP = new Date('2026-11-01T12:00:00.000Z')

function profile (name: string, start = '2026-11-01') {
	return buildScheduleProfile({
		name,
		schedule: createWorkScheduleFromPreset({
			preset: requireSchedulePreset('2-2'),
			startDate: start,
			now: STAMP,
		}),
		overrides: emptyOverrideMap(),
		accent: 'blue',
		isPrimary: name === 'A',
	})
}

describe('B-06 export comparison statistics', () => {
	it('does not count mutual sick leave as common scheduled off', async () => {
		let a = profile('A')
		let b = profile('B')
		const sickA = validateDayOverride({
			date: '2026-11-28',
			type: 'sick',
		})
		const sickB = validateDayOverride({
			date: '2026-11-28',
			type: 'sick',
		})
		if (!sickA.ok || !sickB.ok) {
			throw new Error('override invalid')
		}
		a = {
			...a,
			overrides: upsertOverride(
				a.overrides,
				buildDayOverride(sickA.value, null, STAMP),
			),
		}
		b = {
			...b,
			overrides: upsertOverride(
				b.overrides,
				buildDayOverride(sickB.value, null, STAMP),
			),
		}

		const compare = compareSchedulesInMonth(a, b, 2026, 11)
		expect(compare.stats.commonScheduledOffDates).not.toContain(
			'2026-11-28',
		)
		expect(
			compare.days.find((d) => d.date === '2026-11-28')?.category,
		).toBe('mixed_nonwork')

		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			source: await seedExportSource(a, b)
		})
		expect(model.mode).toBe('combined')
		expect(model.commonOffCount).toBe(
			compare.stats.commonScheduledDaysOff,
		)
		expect(model.commonOffList.includes('28')).toBe(false)
	})
})
