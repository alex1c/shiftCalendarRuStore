/**
 * Localized ICS event summaries — privacy-safe, no notes/salary.
 */

import type { EffectiveDay } from '@/src/domain'
import type { AppLocale } from './locale'
import { translate } from './translate'
import { localizeEffectiveShift } from './ui-copy'

/** Build a short SUMMARY for one effective day. */
export function formatIcsEventSummary (
	day: EffectiveDay,
	locale: AppLocale,
): string {
	const shift = localizeEffectiveShift(day, locale)
	const hours =
		shift.startTime && shift.endTime
			? ` ${shift.startTime}–${shift.endTime}`
			: ''
	if (day.override?.type === 'vacation') {
		return translate(locale, 'ics.summary.vacation')
	}
	if (day.override?.type === 'sick') {
		return translate(locale, 'ics.summary.sick')
	}
	if (day.override?.type === 'dayOff' || day.override?.type === 'off') {
		return translate(locale, 'ics.summary.dayOff')
	}
	if (!day.shift.startTime) {
		return shift.name
	}
	return `${shift.name}${hours}`
}

/** Optional DESCRIPTION — hours only, never notes. */
export function formatIcsEventDescription (
	day: EffectiveDay,
	locale: AppLocale,
): string | null {
	const shift = localizeEffectiveShift(day, locale)
	if (!shift.startTime || !shift.endTime) {
		return null
	}
	return translate(locale, 'ics.description.hours', {
		start: shift.startTime,
		end: shift.endTime,
	})
}
