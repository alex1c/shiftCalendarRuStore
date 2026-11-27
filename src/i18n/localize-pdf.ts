/**
 * Localize calendar PDF export model labels without changing layout math.
 */

import type { CalendarExportModel } from '@/src/domain'
import {
	SHIFT_TYPE_DAY_ID,
	SHIFT_TYPE_NIGHT_ID,
	SHIFT_TYPE_OFF_ID,
} from '@/src/domain/shift-types'
import { formatMonthYear, weekdayLabelsMondayFirst } from './format'
import type { AppLocale } from './locale'
import { translate } from './translate'
import {
	localizedShiftName,
	localizedShiftShortName,
} from './shift-labels'

function localizeLegendLabel (
	shortName: string,
	fallback: string,
	locale: AppLocale,
): string {
	// Match common built-in short letters across locales after localization.
	if (
		shortName === 'Д' ||
		shortName === 'D' ||
		shortName === translate(locale, 'shift.dayShort')
	) {
		return translate(locale, 'pdf.legend.day')
	}
	if (
		shortName === 'Н' ||
		shortName === 'N' ||
		shortName === translate(locale, 'shift.nightShort')
	) {
		return translate(locale, 'pdf.legend.night')
	}
	if (
		shortName === 'В' ||
		shortName === 'O' ||
		shortName === translate(locale, 'shift.offShort')
	) {
		return translate(locale, 'pdf.legend.off')
	}
	return fallback
}

function localizeBuiltInShort (
	shortName: string,
	locale: AppLocale,
): string {
	if (shortName === 'Д') {
		return localizedShiftShortName(
			{ id: SHIFT_TYPE_DAY_ID, shortName },
			locale,
		)
	}
	if (shortName === 'Н') {
		return localizedShiftShortName(
			{ id: SHIFT_TYPE_NIGHT_ID, shortName },
			locale,
		)
	}
	if (shortName === 'В') {
		return localizedShiftShortName(
			{ id: SHIFT_TYPE_OFF_ID, shortName },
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
			primaryShortName: localizeBuiltInShort(
				cell.primaryShortName,
				locale,
			),
			secondaryShortName:
				cell.secondaryShortName == null
					? null
					: localizeBuiltInShort(cell.secondaryShortName, locale),
		})),
		legend: model.legend.map((item) => ({
			shortName: localizeBuiltInShort(item.shortName, locale),
			label: localizeLegendLabel(item.shortName, item.label, locale),
		})),
		summaryLines: model.summaryLines.map((line, index) => {
			// Domain summary order is stable: work days, hours, nights, offs…
			const keys = [
				'stats.workDays',
				'stats.hours',
				'stats.nightShifts',
				'stats.daysOff',
				'stats.overtime',
				'stats.extraShifts',
			] as const
			const key = keys[index]
			return {
				label: key ? translate(locale, key) : line.label,
				value: line.value,
			}
		}),
	}
}

// Keep name helper available for future legend expansions.
void localizedShiftName
