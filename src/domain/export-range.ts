/**
 * Export period presets and validation for ICS / multi-month exports.
 * Bounds resource use — no unbounded custom ranges.
 */

import {
	addCalendarDays,
	addMonths,
	calendarDaysBetween,
	daysInMonth,
	formatCalendarDate,
	parseCalendarDate,
} from './dates'

/** Inclusive maximum span for a single ICS export (≈ 12 months). */
export const MAX_ICS_EXPORT_DAYS = 366

export type ExportPeriodPresetId =
	| 'current_month'
	| 'next_3_months'
	| 'next_6_months'
	| 'next_12_months'
	| 'custom'

export type ExportDateRange = {
	startDate: string
	endDate: string
}

export type ExportPeriodPreset = {
	id: ExportPeriodPresetId
	/** Inclusive civil range. */
	range: ExportDateRange
}

export type ExportRangeValidation =
	| { ok: true; range: ExportDateRange; dayCount: number }
	| { ok: false; code: 'invalid_order' | 'too_long' | 'invalid_date' }

/** Inclusive day count for a civil range. */
export function inclusiveDayCount (range: ExportDateRange): number {
	return calendarDaysBetween(range.startDate, range.endDate) + 1
}

/**
 * Validate a custom inclusive range.
 * Rejects inverted ranges and spans longer than MAX_ICS_EXPORT_DAYS.
 */
export function validateExportDateRange (
	startDate: string,
	endDate: string,
	maxDays: number = MAX_ICS_EXPORT_DAYS,
): ExportRangeValidation {
	try {
		parseCalendarDate(startDate)
		parseCalendarDate(endDate)
	} catch {
		return { ok: false, code: 'invalid_date' }
	}
	if (startDate > endDate) {
		return { ok: false, code: 'invalid_order' }
	}
	const dayCount = inclusiveDayCount({ startDate, endDate })
	if (dayCount > maxDays) {
		return { ok: false, code: 'too_long' }
	}
	return { ok: true, range: { startDate, endDate }, dayCount }
}

/** Civil first/last day of a calendar month. */
export function monthDateRange (
	year: number,
	month: number,
): ExportDateRange {
	return {
		startDate: formatCalendarDate(year, month, 1),
		endDate: formatCalendarDate(year, month, daysInMonth(year, month)),
	}
}

/**
 * Resolve a preset relative to an anchor month (usually the visible calendar).
 * `next_N_months` starts at the anchor month's first day and spans N months.
 */
export function resolveExportPeriodPreset (
	preset: ExportPeriodPresetId,
	anchorYear: number,
	anchorMonth: number,
	custom?: ExportDateRange | null,
): ExportRangeValidation {
	if (preset === 'custom') {
		if (!custom) {
			return { ok: false, code: 'invalid_date' }
		}
		return validateExportDateRange(custom.startDate, custom.endDate)
	}

	const start = formatCalendarDate(anchorYear, anchorMonth, 1)
	let months = 1
	if (preset === 'next_3_months') months = 3
	else if (preset === 'next_6_months') months = 6
	else if (preset === 'next_12_months') months = 12

	const endMonth = addMonths(anchorYear, anchorMonth, months - 1)
	const end = formatCalendarDate(
		endMonth.year,
		endMonth.month,
		daysInMonth(endMonth.year, endMonth.month),
	)
	return validateExportDateRange(start, end)
}

/** Iterate every civil date in an inclusive range (bounded). */
export function iterateCivilDates (
	range: ExportDateRange,
): string[] {
	const checked = validateExportDateRange(range.startDate, range.endDate)
	if (!checked.ok) {
		return []
	}
	const dates: string[] = []
	let cursor = range.startDate
	while (cursor <= range.endDate) {
		dates.push(cursor)
		cursor = addCalendarDays(cursor, 1)
	}
	return dates
}
