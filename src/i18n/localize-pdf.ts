/**
 * Localize calendar PDF export model labels without changing layout math.
 * Summary rows are matched by stable semantic id — never by array position.
 * Built-in shift labels use type ids; custom names/abbreviations stay verbatim.
 */

import type {
	CalendarExportModel,
	CalendarExportSummaryId,
	CalendarExportSummaryLine,
} from '@/src/domain'
import {
	SHIFT_TYPE_DAY_ID,
	SHIFT_TYPE_NIGHT_ID,
	SHIFT_TYPE_OFF_ID,
} from '@/src/domain/shift-types'
import type { MessageKey } from './dictionaries'
import { formatMonthYear, weekdayLabelsMondayFirst } from './format'
import type { AppLocale } from './locale'
import { translate } from './translate'
import {
	localizedShiftName,
	localizedShiftShortName,
} from './shift-labels'
import {
	formatCountLabel,
	formatDurationLabel,
	type Translator,
} from './ui-copy'

const SUMMARY_LABEL_KEYS: Record<CalendarExportSummaryId, MessageKey> = {
	workShifts: 'pdf.summary.workShifts',
	workHours: 'pdf.summary.workHours',
	offDays: 'pdf.summary.offDays',
	vacation: 'pdf.summary.vacation',
	sick: 'pdf.summary.sick',
	dayOff: 'pdf.summary.dayOff',
	extraShifts: 'pdf.summary.extraShifts',
	overtime: 'pdf.summary.overtime',
}

function localizeSummaryValue (
	line: CalendarExportSummaryLine,
	locale: AppLocale,
	t: Translator,
): string {
	const quantity = line.quantity
	if (!quantity) {
		return line.value
	}
	if (quantity.unit === 'minutes') {
		return formatDurationLabel(t, quantity.amount)
	}
	if (quantity.unit === 'days') {
		return formatCountLabel(t, locale, 'days', quantity.amount)
	}
	return String(quantity.amount)
}

function localizeSummaryLine (
	line: CalendarExportSummaryLine,
	locale: AppLocale,
): CalendarExportSummaryLine {
	const key = SUMMARY_LABEL_KEYS[line.id]
	const t: Translator = (messageKey, params) =>
		translate(locale, messageKey, params)
	return {
		...line,
		label: key ? translate(locale, key) : line.label,
		value: localizeSummaryValue(line, locale, t),
	}
}

function localizeLegendItem (
	item: CalendarExportModel['legend'][number],
	locale: AppLocale,
): CalendarExportModel['legend'][number] {
	const id = item.shiftTypeId
	if (
		id === SHIFT_TYPE_DAY_ID ||
		id === SHIFT_TYPE_NIGHT_ID ||
		id === SHIFT_TYPE_OFF_ID
	) {
		return {
			...item,
			shortName: localizedShiftShortName(
				{ id, shortName: item.shortName },
				locale,
			),
			label: localizedShiftName(
				{ id, name: item.label, kind: 'day' },
				locale,
			),
		}
	}
	// Custom / user-authored abbreviations and names stay exact.
	return item
}

function localizeCellShort (
	shortName: string,
	shiftTypeId: string,
	locale: AppLocale,
): string {
	if (
		shiftTypeId === SHIFT_TYPE_DAY_ID ||
		shiftTypeId === SHIFT_TYPE_NIGHT_ID ||
		shiftTypeId === SHIFT_TYPE_OFF_ID
	) {
		return localizedShiftShortName(
			{ id: shiftTypeId, shortName },
			locale,
		)
	}
	return shortName
}

/**
 * Overlay locale-aware titles, weekdays, legend and summary labels.
 * Profile names remain as stored (user content).
 */
export function localizeCalendarExportModel (
	model: CalendarExportModel,
	locale: AppLocale,
): CalendarExportModel {
	const monthLabel = formatMonthYear(model.year, model.month, locale)
	const weekdayLabels = weekdayLabelsMondayFirst(locale)
	return {
		...model,
		appTitle: translate(locale, 'pdf.title'),
		monthLabel,
		weekdayLabels,
		cells: model.cells.map((cell) => ({
			...cell,
			primaryShortName: localizeCellShort(
				cell.primaryShortName,
				cell.primaryShiftTypeId,
				locale,
			),
			secondaryShortName:
				cell.secondaryShortName == null ||
				cell.secondaryShiftTypeId == null
					? cell.secondaryShortName
					: localizeCellShort(
						cell.secondaryShortName,
						cell.secondaryShiftTypeId,
						locale,
					),
		})),
		legend: model.legend.map((item) => localizeLegendItem(item, locale)),
		summaryLines: model.summaryLines.map((line) =>
			localizeSummaryLine(line, locale),
		),
		commonOffLabel: translate(locale, 'pdf.commonOff', {
			count: String(model.commonOffCount),
		}),
		combinedHint:
			model.mode === 'combined'
				? translate(locale, 'pdf.combinedHint', {
					primary: model.primaryName,
					secondary: model.secondaryName ?? '',
				})
				: null,
		footerLabel: translate(locale, 'pdf.footerDownload'),
	}
}
