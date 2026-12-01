/**
 * Calendar month export — pure domain model for PDF generation.
 * No native print/share APIs here.
 */

import type { DayOverrideMap, ShiftType, WorkSchedule } from '@/src/types'
import { buildMonthGrid, type MonthGridCell } from './calendar-grid'
import { formatCalendarDate, daysInMonth } from './dates'
import {
	WEEKDAY_LABELS_MONDAY_FIRST,
	formatDayListInMonth,
	formatMonthYear,
} from './format'
import {
	OVERRIDE_TYPE_LABELS,
	getEffectiveDay,
	type EffectiveDay,
} from './overrides'
import { compareSchedulesInMonth } from './compare-schedules'
import { type ScheduleProfile } from './profiles'
import {
	computePeriodStats,
	type PeriodStats,
} from './stats'

export const PDF_APP_TITLE = 'Мой график смен'
export const PDF_OVERRIDE_MARKER = '*'
export const PDF_OVERRIDE_LEGEND = '* — изменено вручную'
/**
 * Published RuStore listing URL (constant kept for tests / RuStore docs).
 * Runtime PDF footers should use `releaseConfig.pdfAppUrl` via buildPdfFooter.
 */
export const RUSTORE_APP_URL =
	'https://www.rustore.ru/catalog/app/com.calculatorplatform.shiftcalendar'

export type CalendarExportMode = 'single' | 'combined'

export type CalendarExportLegendItem = {
	shortName: string
	label: string
	/** Built-in or custom shift type id — used for safe localization. */
	shiftTypeId: string
}

export type CalendarExportSummaryId =
	| 'workShifts'
	| 'workHours'
	| 'offDays'
	| 'vacation'
	| 'sick'
	| 'dayOff'
	| 'extraShifts'
	| 'overtime'

/** Structured quantity — localize units in i18n, never preformatted Russian. */
export type CalendarExportSummaryQuantity =
	| { unit: 'count'; amount: number }
	| { unit: 'minutes'; amount: number }
	| { unit: 'days'; amount: number }

export type CalendarExportSummaryLine = {
	/** Stable semantic id — localize by this, never by array index. */
	id: CalendarExportSummaryId
	label: string
	/**
	 * Display string produced by localize-pdf from `quantity`.
	 * Domain may leave a neutral numeric placeholder.
	 */
	value: string
	quantity: CalendarExportSummaryQuantity
}

export type CalendarExportCell = {
	date: string
	day: number
	inCurrentMonth: boolean
	/** Single-profile short name, or left profile when combined. */
	primaryShortName: string
	/** Right profile short name when combined; null otherwise. */
	secondaryShortName: string | null
	primaryShiftTypeId: string
	secondaryShiftTypeId: string | null
	isOverridden: boolean
	/** Soft tint hint — never the only meaning carrier. */
	kind: ShiftType['kind'] | 'mixed'
}

export type CalendarExportModel = {
	mode: CalendarExportMode
	appTitle: string
	monthLabel: string
	year: number
	month: number
	primaryName: string
	secondaryName: string | null
	weekdayLabels: readonly string[]
	cells: CalendarExportCell[]
	legend: CalendarExportLegendItem[]
	summaryLines: CalendarExportSummaryLine[]
	commonOffCount: number
	commonOffList: string
	/** Localized “shared days off” heading; filled by i18n overlay. */
	commonOffLabel?: string | null
	/** Localized combined-mode hint; filled by i18n overlay. */
	combinedHint?: string | null
	/** Localized footer CTA label; filled by i18n overlay. */
	footerLabel?: string | null
	fileName: string
	/**
	 * Wipe-generation that owned the live schedule data when this model
	 * was built. Capture/share must use this epoch — never mint a fresh
	 * generation for a retained stale model after deletion.
	 */
	sourceEpoch: number
}

const CYRILLIC_TO_LATIN: Record<string, string> = {
	а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh',
	з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
	п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts',
	ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu',
	я: 'ya',
}

/** Escape text for safe inclusion in HTML attribute/text nodes. */
export function escapeHtml (value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;')
}

/** ASCII slug for filenames — Cyrillic transliterated, other non-ASCII dropped. */
export function toAsciiFileSlug (raw: string): string {
	const lower = raw.trim().toLowerCase()
	let out = ''
	for (const char of lower) {
		if (CYRILLIC_TO_LATIN[char] !== undefined) {
			out += CYRILLIC_TO_LATIN[char]
			continue
		}
		if (/[a-z0-9]/.test(char)) {
			out += char
			continue
		}
		if (/[\s_-]/.test(char)) {
			out += '_'
		}
	}
	return out.replace(/_+/g, '_').replace(/^_|_$/g, '').slice(0, 32)
}

function pad2 (value: number): string {
	return String(value).padStart(2, '0')
}

/**
 * Safe ASCII PDF filename.
 * Single: `Moi_grafik_smen_2026-09.pdf`
 * Named secondary active: `Moi_grafik_smen_Marina_2026-09.pdf`
 * Combined: `Moi_grafik_smen_combined_Ya_Marina_2026-09.pdf`
 */
export function buildCalendarPdfFileName (input: {
	year: number
	month: number
	mode: CalendarExportMode
	primaryName: string
	secondaryName?: string | null
	isPrimaryProfile?: boolean
}): string {
	const ym = `${input.year}-${pad2(input.month)}`
	if (input.mode === 'combined') {
		const left = toAsciiFileSlug(input.primaryName) || 'A'
		const right = toAsciiFileSlug(input.secondaryName ?? '') || 'B'
		return `Moi_grafik_smen_combined_${left}_${right}_${ym}.pdf`
	}
	if (input.isPrimaryProfile === false) {
		const slug = toAsciiFileSlug(input.primaryName)
		if (slug) {
			return `Moi_grafik_smen_${slug}_${ym}.pdf`
		}
	}
	return `Moi_grafik_smen_${ym}.pdf`
}

type LegendEntry = { shortName: string; label: string; shiftTypeId: string }

function addLegend (
	map: Map<string, LegendEntry>,
	shortName: string,
	label: string,
	shiftTypeId: string,
): void {
	const key = shortName.trim()
	if (!key || map.has(key)) {
		return
	}
	map.set(key, { shortName: key, label, shiftTypeId })
}

function legendFromDay (
	map: Map<string, LegendEntry>,
	day: EffectiveDay,
): void {
	const shift = day.shift
	addLegend(map, shift.shortName, shift.name, shift.id)
	if (day.override?.type === 'extraShift') {
		addLegend(
			map,
			shift.shortName,
			OVERRIDE_TYPE_LABELS.extraShift,
			shift.id,
		)
	}
}

function buildSummaryLines (stats: PeriodStats): CalendarExportSummaryLine[] {
	const lines: CalendarExportSummaryLine[] = []
	lines.push({
		id: 'workShifts',
		label: 'Смен',
		value: String(stats.workShifts),
		quantity: { unit: 'count', amount: stats.workShifts },
	})
	lines.push({
		id: 'workHours',
		label: 'Рабочих часов',
		value: String(stats.workMinutes),
		quantity: { unit: 'minutes', amount: stats.workMinutes },
	})
	lines.push({
		id: 'offDays',
		label: 'Выходных',
		value: String(stats.offDays),
		quantity: { unit: 'count', amount: stats.offDays },
	})
	if (stats.vacationDays > 0) {
		lines.push({
			id: 'vacation',
			label: 'Отпуск',
			value: String(stats.vacationDays),
			quantity: { unit: 'days', amount: stats.vacationDays },
		})
	}
	if (stats.sickDays > 0) {
		lines.push({
			id: 'sick',
			label: 'Больничный',
			value: String(stats.sickDays),
			quantity: { unit: 'days', amount: stats.sickDays },
		})
	}
	if (stats.dayOffDays > 0) {
		lines.push({
			id: 'dayOff',
			label: 'Отгул',
			value: String(stats.dayOffDays),
			quantity: { unit: 'days', amount: stats.dayOffDays },
		})
	}
	if (stats.extraShifts > 0) {
		lines.push({
			id: 'extraShifts',
			label: 'Доп. смены',
			value: String(stats.extraShifts),
			quantity: { unit: 'count', amount: stats.extraShifts },
		})
	}
	if (stats.overtimeMinutes > 0) {
		lines.push({
			id: 'overtime',
			label: 'Переработка',
			value: String(stats.overtimeMinutes),
			quantity: { unit: 'minutes', amount: stats.overtimeMinutes },
		})
	}
	return lines
}

function cellFromDay (
	gridCell: MonthGridCell,
	day: EffectiveDay,
	secondary: EffectiveDay | null,
): CalendarExportCell {
	if (secondary) {
		return {
			date: gridCell.date,
			day: gridCell.day,
			inCurrentMonth: gridCell.inCurrentMonth,
			primaryShortName: day.shift.shortName,
			secondaryShortName: secondary.shift.shortName,
			primaryShiftTypeId: day.shift.id,
			secondaryShiftTypeId: secondary.shift.id,
			isOverridden: day.isOverridden || secondary.isOverridden,
			kind:
				day.shift.kind === secondary.shift.kind
					? day.shift.kind
					: 'mixed',
		}
	}
	return {
		date: gridCell.date,
		day: gridCell.day,
		inCurrentMonth: gridCell.inCurrentMonth,
		primaryShortName: day.shift.shortName,
		secondaryShortName: null,
		primaryShiftTypeId: day.shift.id,
		secondaryShiftTypeId: null,
		isOverridden: day.isOverridden,
		kind: day.shift.kind,
	}
}

export type BuildMonthExportModelInput = {
	year: number
	month: number
	primary: ScheduleProfile
	secondary?: ScheduleProfile | null
	combined?: boolean
	/** Display week start — does not alter cycle math. Default Monday. */
	weekStartsOn?: 0 | 1
	/** Localized weekday headings; defaults to Monday-first Russian labels. */
	weekdayLabels?: readonly string[]
	/**
	 * Required provenance from an ExportSourceContext acquired while data
	 * was live. Rebuilding must pass the same epoch — never omit / refresh.
	 */
	sourceEpoch: number
}

/**
 * Build the month export document model from effective days.
 * Combined mode requires a valid secondary profile; otherwise falls back
 * to a single-profile export of `primary`.
 * Provenance is copied from `input.sourceEpoch` — never minted here.
 */
export function buildMonthExportModel (
	input: BuildMonthExportModelInput,
): CalendarExportModel {
	const { year, month, primary } = input
	if (
		typeof input.sourceEpoch !== 'number' ||
		!Number.isFinite(input.sourceEpoch)
	) {
		throw new Error('EXPORT_SOURCE_PROVENANCE_REQUIRED')
	}
	const sourceEpoch = input.sourceEpoch
	const secondary =
		input.combined && input.secondary ? input.secondary : null
	const mode: CalendarExportMode = secondary ? 'combined' : 'single'
	const weekStartsOn = input.weekStartsOn ?? 1
	const cellsGrid = buildMonthGrid(year, month, weekStartsOn)
	const legendMap = new Map<string, LegendEntry>()
	const cells: CalendarExportCell[] = []

	for (const gridCell of cellsGrid) {
		const left = getEffectiveDay(
			primary.schedule,
			gridCell.date,
			primary.overrides,
		)
		legendFromDay(legendMap, left)
		let right: EffectiveDay | null = null
		if (secondary) {
			right = getEffectiveDay(
				secondary.schedule,
				gridCell.date,
				secondary.overrides,
			)
			legendFromDay(legendMap, right)
		}
		cells.push(cellFromDay(gridCell, left, right))
	}

	const startDate = formatCalendarDate(year, month, 1)
	const endDate = formatCalendarDate(year, month, daysInMonth(year, month))
	const stats = computePeriodStats(
		primary.schedule,
		primary.overrides as DayOverrideMap,
		startDate,
		endDate,
	)

	// Combined export must reuse the production comparison classifier so
	// sick leave is never counted as recreational common scheduled off.
	const commonOff = secondary
		? compareSchedulesInMonth(primary, secondary, year, month).stats
			.commonScheduledOffDates
		: []

	const legend: CalendarExportLegendItem[] = [...legendMap.values()]
	legend.sort((a, b) => a.shortName.localeCompare(b.shortName, 'ru'))

	return {
		mode,
		appTitle: PDF_APP_TITLE,
		monthLabel: formatMonthYear(year, month),
		year,
		month,
		primaryName: primary.name,
		secondaryName: secondary?.name ?? null,
		weekdayLabels: input.weekdayLabels ?? WEEKDAY_LABELS_MONDAY_FIRST,
		cells,
		legend,
		summaryLines: buildSummaryLines(stats),
		commonOffCount: commonOff.length,
		commonOffList: formatDayListInMonth(commonOff),
		fileName: buildCalendarPdfFileName({
			year,
			month,
			mode,
			primaryName: primary.name,
			secondaryName: secondary?.name ?? null,
			isPrimaryProfile: primary.isPrimary,
		}),
		sourceEpoch,
	}
}

/**
 * PNG filename twin of the PDF helper (same slug rules, `.png` suffix).
 */
export function buildCalendarPngFileName (
	input: Parameters<typeof buildCalendarPdfFileName>[0],
): string {
	return buildCalendarPdfFileName(input).replace(/\.pdf$/i, '.png')
}

/** Convenience for tests — effective short names in-month only. */
export function collectInMonthShortNames (
	schedule: WorkSchedule,
	year: number,
	month: number,
	overrides: DayOverrideMap = {},
): string[] {
	const names: string[] = []
	const days = daysInMonth(year, month)
	for (let day = 1; day <= days; day += 1) {
		const date = formatCalendarDate(year, month, day)
		const effective = getEffectiveDay(schedule, date, overrides)
		names.push(effective.shift.shortName)
	}
	return names
}
