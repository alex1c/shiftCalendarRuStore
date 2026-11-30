/**
 * RFC 5545 iCalendar (.ics) serializer for shift schedules.
 *
 * Time-zone strategy (documented):
 * - Schedule clock times are civil HH:mm without an embedded zone.
 * - Timed events use **floating local DATE-TIME** (FORM #1, no Z, no TZID)
 *   so 08:00 stays 08:00 wall-clock on import without claiming a false zone.
 * - We never append Z to unconverted local timestamps.
 * - All-day leave uses VALUE=DATE with exclusive DTEND.
 * - Overnight / 24h shifts use the real following-day DTEND (never truncated,
 *   never zero-duration).
 * - DST / leap-day civil dates are iterated via the calendar-date helpers;
 *   floating times do not shift duration across DST boundaries.
 *
 * ICS export is a **file export**, not live calendar sync. Repeated imports
 * may create duplicates in some apps even when UIDs are stable.
 */

import type { DayOverrideMap, WorkSchedule } from '@/src/types'
import { addCalendarDays, parseCalendarDate } from './dates'
import { isWorkShift } from './duration'
import {
	getEffectiveDay,
	isEffectiveWorkDay,
	type EffectiveDay,
} from './overrides'
import { clockTimeToMinutes } from './time'
import {
	iterateCivilDates,
	type ExportDateRange,
	validateExportDateRange,
} from './export-range'

export const ICS_PRODUCT_ID = '-//ForestMusic//ShiftCalendar//EN'
export const ICS_CONTRACT_VERSION = 1 as const

/** Privacy-safe UID host — no personal data. */
export const ICS_UID_HOST = 'shiftcalendar.forest-music.ru'

export type IcsLeaveInclusion = {
	/** Cycle / manual day-off labels. Default false. */
	includeDaysOff: boolean
	/** Vacation overrides. Default false (sensitive). */
	includeVacation: boolean
	/** Sick-leave overrides. Default false (sensitive). */
	includeSick: boolean
}

export const DEFAULT_ICS_LEAVE_INCLUSION: IcsLeaveInclusion = {
	includeDaysOff: false,
	includeVacation: false,
	includeSick: false,
}

export type IcsBuildInput = {
	schedule: WorkSchedule
	overrides: DayOverrideMap
	range: ExportDateRange
	/** Stable profile id for UID namespace (never embedded as plain text name). */
	profileId: string
	/** Localized calendar name (X-WR-CALNAME). */
	calendarName: string
	/** DTSTAMP instant (UTC). Inject for tests. */
	now?: Date
	leave?: Partial<IcsLeaveInclusion>
	/**
	 * Summary builder — domain stays locale-agnostic.
	 * Receives effective day + civil date.
	 */
	formatSummary: (day: EffectiveDay) => string
	/** Optional privacy-safe description (no notes/salary). */
	formatDescription?: (day: EffectiveDay) => string | null
}

export type IcsEventKind = 'timed_work' | 'all_day_leave'

export type IcsEventModel = {
	uid: string
	kind: IcsEventKind
	summary: string
	description: string | null
	/** Civil start date YYYY-MM-DD. */
	startDate: string
	/** Civil end date for timed overnight, or exclusive all-day end. */
	endDate: string
	startTime: string | null
	endTime: string | null
	dtstamp: string
}

export type IcsBuildResult = {
	contractVersion: typeof ICS_CONTRACT_VERSION
	ics: string
	events: IcsEventModel[]
	fileName: string
	range: ExportDateRange
	timeStrategy: 'floating_local'
}

/** Escape TEXT values per RFC 5545 §3.3.11. */
export function escapeIcsText (value: string): string {
	return value
		.replace(/\\/g, '\\\\')
		.replace(/;/g, '\\;')
		.replace(/,/g, '\\,')
		.replace(/\r\n|\n|\r/g, '\\n')
}

/**
 * Fold content lines to ≤75 octets (UTF-8 aware).
 * Continuation lines start with a single space.
 */
export function foldIcsLine (line: string): string {
	const encoder = new TextEncoder()
	const bytes = encoder.encode(line)
	if (bytes.length <= 75) {
		return line
	}
	const decoder = new TextDecoder()
	const parts: string[] = []
	let offset = 0
	let first = true
	while (offset < bytes.length) {
		const budget = first ? 75 : 74
		let end = Math.min(offset + budget, bytes.length)
		// Avoid splitting a UTF-8 multibyte sequence.
		while (end > offset && (bytes[end] & 0xc0) === 0x80) {
			end -= 1
		}
		if (end === offset) {
			end = Math.min(offset + budget, bytes.length)
		}
		const chunk = decoder.decode(bytes.subarray(offset, end))
		parts.push(first ? chunk : ` ${chunk}`)
		first = false
		offset = end
	}
	return parts.join('\r\n')
}

function pad2 (n: number): string {
	return String(n).padStart(2, '0')
}

/** Format UTC Date as ICS UTC timestamp ending with Z. */
export function formatIcsUtcStamp (date: Date): string {
	return (
		`${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}` +
		`${pad2(date.getUTCDate())}T` +
		`${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}` +
		`${pad2(date.getUTCSeconds())}Z`
	)
}

/** Civil date → YYYYMMDD. */
export function formatIcsDateValue (iso: string): string {
	const { year, month, day } = parseCalendarDate(iso)
	return `${year}${pad2(month)}${pad2(day)}`
}

/** Civil date + HH:mm → floating local DATE-TIME (no Z). */
export function formatIcsFloatingDateTime (
	iso: string,
	clock: string,
): string {
	const { year, month, day } = parseCalendarDate(iso)
	const [hh, mm] = clock.split(':')
	return (
		`${year}${pad2(month)}${pad2(day)}T` +
		`${hh}${mm}00`
	)
}

/**
 * Deterministic privacy-safe UID.
 * Uses profile id + schedule id + civil date + shift/leave key — never names.
 */
export function buildIcsEventUid (input: {
	profileId: string
	scheduleId: string
	date: string
	eventKey: string
}): string {
	const safe = (value: string) =>
		value.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'x'
	return (
		`sc-${safe(input.profileId)}-${safe(input.scheduleId)}-` +
		`${input.date}-${safe(input.eventKey)}@${ICS_UID_HOST}`
	)
}

function leaveEventKey (day: EffectiveDay): string | null {
	const type = day.override?.type
	if (type === 'vacation') return 'vacation'
	if (type === 'sick') return 'sick'
	if (type === 'dayOff' || type === 'off') return 'dayoff'
	if (!isEffectiveWorkDay(day) && day.shift.kind === 'off') return 'off'
	return null
}

function shouldExportLeave (
	day: EffectiveDay,
	leave: IcsLeaveInclusion,
): boolean {
	const key = leaveEventKey(day)
	if (!key) return false
	if (key === 'vacation') return leave.includeVacation
	if (key === 'sick') return leave.includeSick
	return leave.includeDaysOff
}

/**
 * Resolve timed work window for ICS.
 * Equal start/end ⇒ 24h ending next civil day at the same clock (never 0).
 */
export function resolveIcsWorkWindow (
	date: string,
	startTime: string,
	endTime: string,
): { startDate: string; endDate: string; startTime: string; endTime: string } {
	const startMin = clockTimeToMinutes(startTime)
	const endMin = clockTimeToMinutes(endTime)
	if (endMin === startMin) {
		// 24-hour duty: end is next day at the same clock (exclusive of zero length).
		return {
			startDate: date,
			endDate: addCalendarDays(date, 1),
			startTime,
			endTime,
		}
	}
	if (endMin < startMin) {
		return {
			startDate: date,
			endDate: addCalendarDays(date, 1),
			startTime,
			endTime,
		}
	}
	return {
		startDate: date,
		endDate: date,
		startTime,
		endTime,
	}
}

function buildEventModels (input: IcsBuildInput): IcsEventModel[] {
	const leave: IcsLeaveInclusion = {
		...DEFAULT_ICS_LEAVE_INCLUSION,
		...input.leave,
	}
	const now = input.now ?? new Date()
	const dtstamp = formatIcsUtcStamp(now)
	const events: IcsEventModel[] = []

	for (const date of iterateCivilDates(input.range)) {
		const day = getEffectiveDay(input.schedule, date, input.overrides)

		if (isEffectiveWorkDay(day) && isWorkShift(day.shift)) {
			const startTime = day.shift.startTime
			const endTime = day.shift.endTime
			if (!startTime || !endTime) {
				continue
			}
			const window = resolveIcsWorkWindow(date, startTime, endTime)
			const eventKey =
				day.override?.type === 'extraShift'
					? `extra-${day.shift.id}`
					: day.override?.type === 'overtime'
						? `ot-${day.shift.id}`
						: day.shift.id
			events.push({
				uid: buildIcsEventUid({
					profileId: input.profileId,
					scheduleId: input.schedule.id,
					date,
					eventKey,
				}),
				kind: 'timed_work',
				summary: input.formatSummary(day),
				description: input.formatDescription?.(day) ?? null,
				startDate: window.startDate,
				endDate: window.endDate,
				startTime: window.startTime,
				endTime: window.endTime,
				dtstamp,
			})
			continue
		}

		if (shouldExportLeave(day, leave)) {
			const key = leaveEventKey(day) ?? 'off'
			events.push({
				uid: buildIcsEventUid({
					profileId: input.profileId,
					scheduleId: input.schedule.id,
					date,
					eventKey: key,
				}),
				kind: 'all_day_leave',
				summary: input.formatSummary(day),
				description: input.formatDescription?.(day) ?? null,
				startDate: date,
				endDate: addCalendarDays(date, 1),
				startTime: null,
				endTime: null,
				dtstamp,
			})
		}
	}

	return events
}

function serializeEvent (event: IcsEventModel): string[] {
	const lines: string[] = ['BEGIN:VEVENT', `UID:${event.uid}`, `DTSTAMP:${event.dtstamp}`]
	if (event.kind === 'all_day_leave') {
		lines.push(`DTSTART;VALUE=DATE:${formatIcsDateValue(event.startDate)}`)
		lines.push(`DTEND;VALUE=DATE:${formatIcsDateValue(event.endDate)}`)
	} else if (event.startTime && event.endTime) {
		// Floating local — intentionally no Z / TZID.
		lines.push(
			`DTSTART:${formatIcsFloatingDateTime(event.startDate, event.startTime)}`,
		)
		lines.push(
			`DTEND:${formatIcsFloatingDateTime(event.endDate, event.endTime)}`,
		)
	}
	lines.push(`SUMMARY:${escapeIcsText(event.summary)}`)
	if (event.description) {
		lines.push(`DESCRIPTION:${escapeIcsText(event.description)}`)
	}
	lines.push('END:VEVENT')
	return lines
}

/** ASCII-safe ICS filename. */
export function buildIcsFileName (
	yearMonthHint: string,
	profileSlug: string,
): string {
	const slug = profileSlug.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24)
	const base = slug ? `shift_schedule_${slug}_${yearMonthHint}` : `shift_schedule_${yearMonthHint}`
	return `${base}.ics`
}

/**
 * Build a complete VCALENDAR document (CRLF, folded, UTF-8 text).
 */
export function buildIcsCalendar (input: IcsBuildInput): IcsBuildResult {
	const validated = validateExportDateRange(
		input.range.startDate,
		input.range.endDate,
	)
	if (!validated.ok) {
		throw new Error(`ICS_RANGE_${validated.code.toUpperCase()}`)
	}

	const events = buildEventModels({ ...input, range: validated.range })
	const rawLines = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		`PRODID:${ICS_PRODUCT_ID}`,
		'CALSCALE:GREGORIAN',
		'METHOD:PUBLISH',
		`X-WR-CALNAME:${escapeIcsText(input.calendarName)}`,
		`X-SHIFT-CALENDAR-CONTRACT:${ICS_CONTRACT_VERSION}`,
		`X-SHIFT-CALENDAR-TIME-STRATEGY:floating_local`,
	]
	for (const event of events) {
		rawLines.push(...serializeEvent(event))
	}
	rawLines.push('END:VCALENDAR')

	const ics = rawLines.map(foldIcsLine).join('\r\n') + '\r\n'
	const start = parseCalendarDate(validated.range.startDate)
	const ym = `${start.year}-${pad2(start.month)}`
	return {
		contractVersion: ICS_CONTRACT_VERSION,
		ics,
		events,
		fileName: buildIcsFileName(ym, input.profileId.slice(0, 8)),
		range: validated.range,
		timeStrategy: 'floating_local',
	}
}
