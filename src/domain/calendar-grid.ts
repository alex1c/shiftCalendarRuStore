/**
 * Month grid for the calendar UI.
 * Cells carry civil dates only — shift lookup stays in the cycle engine.
 * Week-start is a display preference and must not alter cycle math.
 */

import {
	addCalendarDays,
	daysInMonth,
	formatCalendarDate,
	mondayFirstWeekday,
	parseCalendarDate,
} from './dates'

export type MonthGridCell = {
	date: string
	day: number
	inCurrentMonth: boolean
}

export const MONTH_GRID_CELL_COUNT = 42

/**
 * Weekday index for grid leading cells.
 * `weekStartsOn`: 0 = Sunday, 1 = Monday (JS Date.getDay style).
 */
export function weekdayIndexForWeekStart (
	iso: string,
	weekStartsOn: 0 | 1,
): number {
	if (weekStartsOn === 1) {
		return mondayFirstWeekday(iso)
	}
	const { year, month, day } = parseCalendarDate(iso)
	return new Date(Date.UTC(year, month - 1, day)).getUTCDay()
}

/**
 * Six-week grid covering `year`/`month` (month is 1–12).
 * Leading/trailing cells belong to adjacent months and stay valid dates.
 * Changing `weekStartsOn` only reflows the grid — cycle phase is unchanged.
 */
export function buildMonthGrid (
	year: number,
	month: number,
	weekStartsOn: 0 | 1 = 1,
): MonthGridCell[] {
	const firstIso = formatCalendarDate(year, month, 1)
	const leading = weekdayIndexForWeekStart(firstIso, weekStartsOn)
	const gridStart = addCalendarDays(firstIso, -leading)
	const currentDays = daysInMonth(year, month)
	const cells: MonthGridCell[] = []

	for (let index = 0; index < MONTH_GRID_CELL_COUNT; index += 1) {
		const date = addCalendarDays(gridStart, index)
		const day = Number(date.slice(8, 10))
		const inCurrentMonth = index >= leading && index < leading + currentDays
		cells.push({ date, day, inCurrentMonth })
	}

	return cells
}
