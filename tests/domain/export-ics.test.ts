/**
 * ICS serializer — syntax, UIDs, overnight/24h, all-day, escaping, range.
 */

import {
	ICS_PRODUCT_ID,
	buildDayOverride,
	buildIcsCalendar,
	buildIcsEventUid,
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	emptyOverrideMap,
	escapeIcsText,
	foldIcsLine,
	formatIcsFloatingDateTime,
	monthDateRange,
	requireSchedulePreset,
	resolveIcsWorkWindow,
	upsertOverride,
	validateDayOverride,
	validateExportDateRange,
	type DayOverride,
	type DayOverrideInput,
} from '@/src/domain'

function overrideFrom (input: DayOverrideInput): DayOverride {
	const checked = validateDayOverride(input)
	if (!checked.ok) throw new Error(checked.message)
	return buildDayOverride(checked.value, null, new Date('2026-11-01T12:00:00Z'))
}

function profile2_2 (startDate: string) {
	const schedule = createWorkScheduleFromPreset({
		preset: requireSchedulePreset('2-2'),
		startDate,
	})
	return buildScheduleProfile({
		name: 'Tester',
		schedule,
		overrides: emptyOverrideMap(),
		accent: 'blue',
		isPrimary: true,
	})
}

describe('export-ics domain', () => {
	const fixedNow = new Date('2026-11-30T10:00:00Z')

	it('emits RFC skeleton with CRLF and PRODID', () => {
		const profile = profile2_2('2026-11-01')
		const result = buildIcsCalendar({
			schedule: profile.schedule,
			overrides: profile.overrides,
			range: monthDateRange(2026, 11),
			profileId: profile.id,
			calendarName: 'Shift',
			now: fixedNow,
			formatSummary: (day) => day.shift.name,
		})
		expect(result.ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
		expect(result.ics).toContain(`PRODID:${ICS_PRODUCT_ID}`)
		expect(result.ics).toContain('VERSION:2.0')
		expect(result.ics.endsWith('\r\n')).toBe(true)
		expect(result.timeStrategy).toBe('floating_local')
	})

	it('uses floating local DATE-TIME without Z for work shifts', () => {
		const profile = profile2_2('2026-11-28')
		const result = buildIcsCalendar({
			schedule: profile.schedule,
			overrides: profile.overrides,
			range: { startDate: '2026-11-28', endDate: '2026-11-28' },
			profileId: 'prf_test',
			calendarName: 'A',
			now: fixedNow,
			formatSummary: (day) => day.shift.shortName,
		})
		expect(result.events.length).toBe(1)
		expect(result.ics).toMatch(/DTSTART:\d{8}T\d{6}(?!Z)/)
		expect(result.ics).not.toMatch(/DTSTART:\d{8}T\d{6}Z/)
	})

	it('keeps overnight end on the following civil day', () => {
		const window = resolveIcsWorkWindow('2026-11-28', '20:00', '08:00')
		expect(window.endDate).toBe('2026-11-29')
		expect(formatIcsFloatingDateTime(window.endDate, window.endTime)).toBe(
			'20261129T080000',
		)
	})

	it('never emits zero-duration 24h shifts', () => {
		const window = resolveIcsWorkWindow('2026-03-01', '08:00', '08:00')
		expect(window.endDate).toBe('2026-03-02')
		expect(window.startDate).not.toBe(window.endDate)
	})

	it('exports optional all-day leave with exclusive DTEND', () => {
		const profile = profile2_2('2026-11-28')
		// 30 Nov is off on 2-2 from 28; mark vacation.
		const withLeave = {
			...profile,
			overrides: upsertOverride(
				profile.overrides,
				overrideFrom({ date: '2026-11-30', type: 'vacation' }),
			),
		}
		const excluded = buildIcsCalendar({
			schedule: withLeave.schedule,
			overrides: withLeave.overrides,
			range: { startDate: '2026-11-30', endDate: '2026-11-30' },
			profileId: withLeave.id,
			calendarName: 'A',
			now: fixedNow,
			formatSummary: () => 'Off',
		})
		expect(excluded.events.length).toBe(0)

		const included = buildIcsCalendar({
			schedule: withLeave.schedule,
			overrides: withLeave.overrides,
			range: { startDate: '2026-11-30', endDate: '2026-11-30' },
			profileId: withLeave.id,
			calendarName: 'A',
			now: fixedNow,
			leave: { includeVacation: true },
			formatSummary: () => 'Vacation',
		})
		expect(included.events.length).toBe(1)
		expect(included.ics).toContain('DTSTART;VALUE=DATE:20261130')
		expect(included.ics).toContain('DTEND;VALUE=DATE:20261201')
	})

	it('keeps UIDs stable and free of profile names', () => {
		const a = buildIcsEventUid({
			profileId: 'prf_abc',
			scheduleId: 'sch_1',
			date: '2026-11-28',
			eventKey: 'day',
		})
		const b = buildIcsEventUid({
			profileId: 'prf_abc',
			scheduleId: 'sch_1',
			date: '2026-11-28',
			eventKey: 'day',
		})
		expect(a).toBe(b)
		expect(a).not.toMatch(/Marina|Тестер|Tester/i)
		expect(a).toContain('@shiftcalendar.forest-music.ru')
	})

	it('escapes TEXT and folds long UTF-8 lines', () => {
		expect(escapeIcsText('A;B,C\\D\nE')).toBe('A\\;B\\,C\\\\D\\nE')
		const long = `SUMMARY:${'Ж'.repeat(80)}`
		const folded = foldIcsLine(long)
		expect(folded.includes('\r\n ')).toBe(true)
		for (const part of folded.split('\r\n')) {
			expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75)
		}
	})

	it('rejects excessive custom ranges', () => {
		const bad = validateExportDateRange('2026-01-01', '2027-12-31')
		expect(bad.ok).toBe(false)
		if (!bad.ok) expect(bad.code).toBe('too_long')
	})

	it('includes manual extra-shift overrides as work events', () => {
		const profile = profile2_2('2026-11-28')
		// 30 is off — force extra work.
		const patched = {
			...profile,
			overrides: upsertOverride(
				profile.overrides,
				overrideFrom({
					date: '2026-11-30',
					type: 'extraShift',
					shiftTypeId: profile.schedule.shiftTypes.find((s) => s.kind === 'day')?.id,
					startTime: '09:00',
					endTime: '18:00',
				}),
			),
		}
		const result = buildIcsCalendar({
			schedule: patched.schedule,
			overrides: patched.overrides,
			range: { startDate: '2026-11-30', endDate: '2026-11-30' },
			profileId: patched.id,
			calendarName: 'A',
			now: fixedNow,
			formatSummary: (day) => day.shift.shortName,
		})
		expect(result.events.length).toBe(1)
		expect(result.ics).toContain('DTSTART:20261130T090000')
	})

	it('handles month boundary and leap day in range iteration', () => {
		const profile = profile2_2('2024-02-28')
		const result = buildIcsCalendar({
			schedule: profile.schedule,
			overrides: profile.overrides,
			range: { startDate: '2024-02-28', endDate: '2024-03-01' },
			profileId: profile.id,
			calendarName: 'Leap',
			now: fixedNow,
			formatSummary: (day) => day.shift.shortName,
		})
		expect(result.events.length).toBeGreaterThan(0)
		const dates = result.events.map((e) => e.startDate)
		expect(dates).toContain('2024-02-29')
	})
})
