/**
 * Night-interval overlap and unpaid-break allocation for salary estimates.
 * Does not alter schedule start/end, widgets, notifications, or ICS.
 */

import { addCalendarDays, parseCalendarDate } from './dates'
import { clockTimeToMinutes, shiftDurationMinutes } from './time'

/** How unpaid break minutes are removed from day/night buckets. */
export type BreakAllocationPolicy =
	| 'from_day_first'
	| 'from_night_first'
	| 'proportional'

const MINUTES_PER_DAY = 24 * 60

export type ClockSpan = {
	/** Absolute minutes from an arbitrary epoch (shift start = 0). */
	start: number
	end: number
}

/**
 * Build a half-open [start, end) span in absolute minutes for a civil shift.
 * Overnight / 24h: end > start by the true duration.
 */
export function shiftAbsoluteSpan (
	startTime: string,
	endTime: string,
): ClockSpan {
	const duration = shiftDurationMinutes(startTime, endTime)
	const start = clockTimeToMinutes(startTime)
	return { start, end: start + duration }
}

/**
 * Night window as absolute spans covering every civil day the shift touches.
 * Supports intervals crossing midnight (e.g. 22:00–06:00).
 *
 * For wrapping windows, also include the **previous** civil day's night so
 * early-morning hours (00:00–nightEnd) that continue yesterday's night are
 * counted. Spans stay half-open; overlaps are summed without inventing a
 * break position.
 */
export function nightAbsoluteSpans (
	nightStart: string,
	nightEnd: string,
	shiftStartAbs: number,
	shiftEndAbs: number,
): ClockSpan[] {
	const ns = clockTimeToMinutes(nightStart)
	const ne = clockTimeToMinutes(nightEnd)
	const spans: ClockSpan[] = []
	const dayStart =
		Math.floor(shiftStartAbs / MINUTES_PER_DAY) * MINUTES_PER_DAY
	const dayEnd =
		Math.floor((shiftEndAbs - 1) / MINUTES_PER_DAY) * MINUTES_PER_DAY
	// Wrapping / full-day nights may begin on the previous civil day.
	const iterStart =
		ne <= ns ? dayStart - MINUTES_PER_DAY : dayStart
	for (let day = iterStart; day <= dayEnd; day += MINUTES_PER_DAY) {
		if (ne > ns) {
			spans.push({ start: day + ns, end: day + ne })
		} else if (ne === ns) {
			// Full 24h night definition — treat as entire civil day.
			spans.push({ start: day, end: day + MINUTES_PER_DAY })
		} else {
			// Evening segment on `day`, morning continuation on `day + 1`.
			spans.push({ start: day + ns, end: day + MINUTES_PER_DAY })
			spans.push({
				start: day + MINUTES_PER_DAY,
				end: day + MINUTES_PER_DAY + ne,
			})
		}
	}
	return spans
}

export function overlapMinutes (a: ClockSpan, b: ClockSpan): number {
	const start = Math.max(a.start, b.start)
	const end = Math.min(a.end, b.end)
	return Math.max(0, end - start)
}

/**
 * Split scheduled minutes into night vs day using a configurable night window.
 */
export function splitScheduledNightDayMinutes (input: {
	startTime: string
	endTime: string
	nightStart: string
	nightEnd: string
}): { scheduledMinutes: number; nightMinutes: number; dayMinutes: number } {
	const shift = shiftAbsoluteSpan(input.startTime, input.endTime)
	const scheduledMinutes = shift.end - shift.start
	const nightSpans = nightAbsoluteSpans(
		input.nightStart,
		input.nightEnd,
		shift.start,
		shift.end,
	)
	let nightMinutes = 0
	for (const span of nightSpans) {
		nightMinutes += overlapMinutes(shift, span)
	}
	nightMinutes = Math.min(nightMinutes, scheduledMinutes)
	return {
		scheduledMinutes,
		nightMinutes,
		dayMinutes: scheduledMinutes - nightMinutes,
	}
}

/**
 * Allocate unpaid break across day/night scheduled buckets.
 * Policy is explicit — never invents a wall-clock break position.
 *
 * - `from_day_first`: deduct from day minutes, then night
 * - `from_night_first`: deduct from night minutes, then day
 * - `proportional`: split break by day/night share of scheduled time
 */
export function allocateUnpaidBreak (input: {
	dayMinutes: number
	nightMinutes: number
	unpaidBreakMinutes: number
	policy: BreakAllocationPolicy
}): { paidDayMinutes: number; paidNightMinutes: number; unpaidBreakMinutes: number } {
	const scheduled = input.dayMinutes + input.nightMinutes
	const breakMinutes = Math.max(
		0,
		Math.min(input.unpaidBreakMinutes, scheduled),
	)
	if (breakMinutes === 0 || scheduled === 0) {
		return {
			paidDayMinutes: input.dayMinutes,
			paidNightMinutes: input.nightMinutes,
			unpaidBreakMinutes: breakMinutes,
		}
	}

	if (input.policy === 'proportional') {
		const nightShare = Math.floor(
			(breakMinutes * input.nightMinutes) / scheduled,
		)
		const dayShare = breakMinutes - nightShare
		return {
			paidDayMinutes: Math.max(0, input.dayMinutes - dayShare),
			paidNightMinutes: Math.max(0, input.nightMinutes - nightShare),
			unpaidBreakMinutes: breakMinutes,
		}
	}

	if (input.policy === 'from_night_first') {
		const fromNight = Math.min(breakMinutes, input.nightMinutes)
		const fromDay = breakMinutes - fromNight
		return {
			paidDayMinutes: Math.max(0, input.dayMinutes - fromDay),
			paidNightMinutes: Math.max(0, input.nightMinutes - fromNight),
			unpaidBreakMinutes: breakMinutes,
		}
	}

	// from_day_first (default)
	const fromDay = Math.min(breakMinutes, input.dayMinutes)
	const fromNight = breakMinutes - fromDay
	return {
		paidDayMinutes: Math.max(0, input.dayMinutes - fromDay),
		paidNightMinutes: Math.max(0, input.nightMinutes - fromNight),
		unpaidBreakMinutes: breakMinutes,
	}
}

/** Monday=0 … Sunday=6 from civil ISO (UTC noon trick avoided — use UTC YMD). */
export function civilWeekdayMondayFirst (iso: string): number {
	const { year, month, day } = parseCalendarDate(iso)
	const sundayFirst = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
	return (sundayFirst + 6) % 7
}

export function isWeekendCivilDate (iso: string): boolean {
	const wd = civilWeekdayMondayFirst(iso)
	return wd === 5 || wd === 6 // Saturday / Sunday
}

export function isHolidayCivilDate (
	iso: string,
	holidayDates: readonly string[],
): boolean {
	return holidayDates.includes(iso)
}

/** Re-export for callers that need next-day math without importing dates. */
export { addCalendarDays }
