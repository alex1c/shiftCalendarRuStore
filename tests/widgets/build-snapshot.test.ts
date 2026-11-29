/**
 * Widget snapshot builder — uses the production calendar engine.
 * Expected sequences are derived independently from preset cycles.
 */

import {
	buildDayOverride,
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	emptyOverrideMap,
	requireSchedulePreset,
	upsertOverride,
	validateDayOverride,
} from '@/src/domain'
import {
	WIDGET_SNAPSHOT_FUTURE_DAYS,
	WIDGET_SNAPSHOT_PAST_DAYS,
	buildWidgetSnapshot,
} from '@/src/widgets'

describe('buildWidgetSnapshot', () => {
	const schedule = createWorkScheduleFromPreset({
		preset: requireSchedulePreset('2-2'),
		startDate: '2026-11-28',
	})
	const profile = buildScheduleProfile({
		name: 'Primary',
		schedule,
		overrides: emptyOverrideMap(),
		accent: 'blue',
		isPrimary: true,
	})

	it('covers the documented civil horizon', () => {
		const snap = buildWidgetSnapshot({
			profiles: [profile],
			activeProfileId: profile.id,
			locale: 'en',
			weekStartsOn: 1,
			use24HourClock: true,
			anchorDate: '2026-11-28',
			now: new Date('2026-11-28T12:00:00Z'),
		})
		expect(snap.horizonStart).toBe('2026-10-14')
		expect(snap.horizonEnd).toBe('2028-01-02')
		expect(WIDGET_SNAPSHOT_PAST_DAYS).toBe(45)
		expect(WIDGET_SNAPSHOT_FUTURE_DAYS).toBe(400)
		expect(Object.keys(snap.profiles[0].days).length).toBe(
			WIDGET_SNAPSHOT_PAST_DAYS + WIDGET_SNAPSHOT_FUTURE_DAYS + 1,
		)
		// Full current-month history is available for the monthly grid.
		expect(snap.profiles[0].days['2026-11-01']).toBeTruthy()
	})

	it('matches 2-2 cycle on anchor independently of labels', () => {
		const snap = buildWidgetSnapshot({
			profiles: [profile],
			activeProfileId: profile.id,
			locale: 'en',
			weekStartsOn: 1,
			use24HourClock: true,
			anchorDate: '2026-11-28',
		})
		const days = snap.profiles[0].days
		// 2026-11-28 is start → day, day, off, off
		expect(days['2026-11-28'].shiftId).toBe('day')
		expect(days['2026-11-29'].shiftId).toBe('day')
		expect(days['2026-11-30'].shiftId).toBe('off')
		expect(days['2026-12-01'].shiftId).toBe('off')
		expect(days['2026-12-02'].shiftId).toBe('day')
	})

	it('applies vacation override without changing adjacent cycle days', () => {
		const checked = validateDayOverride({
			date: '2026-11-28',
			type: 'vacation',
		})
		if (!checked.ok) {
			throw new Error(checked.message)
		}
		const withVacation = buildScheduleProfile({
			name: 'Primary',
			schedule,
			overrides: upsertOverride(
				emptyOverrideMap(),
				buildDayOverride(checked.value, null, new Date('2026-11-28T00:00:00.000Z')),
			),
			accent: 'blue',
			isPrimary: true,
		})
		const snap = buildWidgetSnapshot({
			profiles: [withVacation],
			activeProfileId: withVacation.id,
			locale: 'en',
			weekStartsOn: 1,
			use24HourClock: true,
			anchorDate: '2026-11-28',
		})
		expect(snap.profiles[0].days['2026-11-28'].kind).toBe('vacation')
		expect(snap.profiles[0].days['2026-11-28'].label).toBe('Vacation')
		expect(snap.profiles[0].days['2026-11-29'].shiftId).toBe('day')
	})

	it('marks overnight and 24h duty semantics', () => {
		const nightSchedule = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('day-night-48'),
			startDate: '2026-11-28',
		})
		const dutySchedule = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('24-48'),
			startDate: '2026-11-28',
		})
		const nightProfile = buildScheduleProfile({
			name: 'Night',
			schedule: nightSchedule,
			overrides: emptyOverrideMap(),
			accent: 'blue',
			isPrimary: true,
		})
		const dutyProfile = buildScheduleProfile({
			name: 'Duty',
			schedule: dutySchedule,
			overrides: emptyOverrideMap(),
			accent: 'green',
			isPrimary: false,
		})
		const snap = buildWidgetSnapshot({
			profiles: [nightProfile, dutyProfile],
			activeProfileId: nightProfile.id,
			locale: 'en',
			weekStartsOn: 1,
			use24HourClock: true,
			anchorDate: '2026-11-28',
		})
		const nightDay = snap.profiles[0].days['2026-11-29']
		expect(nightDay.shiftId).toBe('night')
		expect(nightDay.isOvernight).toBe(true)
		const dutyDay = snap.profiles[1].days['2026-11-28']
		expect(dutyDay.shiftId).toBe('duty24')
		expect(dutyDay.is24h).toBe(true)
	})

	it('localizes built-in labels while keeping custom names', () => {
		const snapEn = buildWidgetSnapshot({
			profiles: [profile],
			activeProfileId: profile.id,
			locale: 'en',
			weekStartsOn: 0,
			use24HourClock: false,
			anchorDate: '2026-11-28',
		})
		const snapRu = buildWidgetSnapshot({
			profiles: [profile],
			activeProfileId: profile.id,
			locale: 'ru',
			weekStartsOn: 1,
			use24HourClock: true,
			anchorDate: '2026-11-28',
		})
		expect(snapEn.profiles[0].days['2026-11-28'].label).toBe('Day')
		expect(snapRu.profiles[0].days['2026-11-28'].label).toBe('Дневная')
		expect(snapEn.copy.tomorrow).toBe('Tomorrow')
		expect(snapRu.copy.tomorrow).toBe('Завтра')
		expect(snapEn.profiles[0].name).toBe('Primary')
	})

	it('includes panama / pitman international templates in multi-profile snaps', () => {
		const panama = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('panama-223'),
			startDate: '2026-01-01',
		})
		const pitman = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('pitman-223'),
			startDate: '2026-01-01',
		})
		const snap = buildWidgetSnapshot({
			profiles: [
				buildScheduleProfile({
					name: 'P',
					schedule: panama,
					overrides: emptyOverrideMap(),
					accent: 'blue',
					isPrimary: true,
				}),
				buildScheduleProfile({
					name: 'T',
					schedule: pitman,
					overrides: emptyOverrideMap(),
					accent: 'teal',
					isPrimary: false,
				}),
			],
			activeProfileId: null,
			locale: 'en',
			weekStartsOn: 1,
			use24HourClock: true,
			anchorDate: '2026-01-01',
		})
		expect(snap.profiles).toHaveLength(2)
		expect(snap.profiles[0].days['2026-01-01'].kind).toBe('day')
		expect(snap.profiles[0].days['2026-01-01'].isWork).toBe(true)
		expect(snap.profiles[1].days['2026-01-01'].shiftId).toBe('day')
	})

	it('omits salary fields from the portable snapshot', () => {
		const snap = buildWidgetSnapshot({
			profiles: [profile],
			activeProfileId: profile.id,
			locale: 'en',
			weekStartsOn: 1,
			use24HourClock: true,
			anchorDate: '2026-11-28',
		})
		const json = JSON.stringify(snap)
		expect(json).not.toMatch(/"salary"|kopeck|"hourlyRate"|bonusMinor/i)
	})

	it('title-cases month headings for locales with lowercase CLDR months', () => {
		const ru = buildWidgetSnapshot({
			profiles: [profile],
			activeProfileId: profile.id,
			locale: 'ru',
			weekStartsOn: 1,
			use24HourClock: true,
			anchorDate: '2026-11-28',
		})
		expect(ru.monthLabels[10]).toMatch(/^Н/)
		const en = buildWidgetSnapshot({
			profiles: [profile],
			activeProfileId: profile.id,
			locale: 'en',
			weekStartsOn: 1,
			use24HourClock: true,
			anchorDate: '2026-11-28',
		})
		expect(en.monthLabels[10]).toBe('November')
	})
})
