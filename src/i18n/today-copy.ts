/**
 * Localized copy for the Today tab.
 *
 * `getTodayOverview` (domain) already resolves live shift state and keeps a
 * Russian text model for legacy callers. This module re-renders the same
 * model through the message catalogs so the screen never shows hard-coded
 * Russian. Clock ranges (`08:00–20:00`) are locale-neutral and reused as is.
 */

import { calendarDaysBetween } from '@/src/domain/dates'
import { formatShiftHours } from '@/src/domain/format'
import {
	effectiveWorkMinutes,
	isEffectiveWorkDay,
	type EffectiveDay,
} from '@/src/domain/overrides'
import type { TodayOverview } from '@/src/domain/today'

import { formatDayMonth } from './format'
import type { AppLocale } from './locale'
import {
	formatDurationLabel,
	isPlainDayOff,
	localizeEffectiveShift,
	localizedBaseShiftTitle,
	localizedEffectiveTitle,
	type Translator,
} from './ui-copy'

/** Ready-to-render Today strings (all user-visible text localized). */
export type TodayCopy = {
	headline: string
	hoursLine: string | null
	statusLine: string | null
	completedMeta: string | null
	durationLine: string | null
	breakLine: string | null
	overtimeLine: string | null
	nextWhen: string | null
	nextTitle: string | null
	nextEmptyMessage: string | null
	tomorrowLine: string
}

type BuildTodayCopyInput = {
	t: Translator
	locale: AppLocale
	overview: TodayOverview
	/** Minutes until start / end while a countdown is relevant. */
	remainingMinutes: number | null
	/** Effective day of the next work shift when one exists. */
	nextDay: EffectiveDay | null
}

/** Headline for a non-working display day. */
function restHeadline (
	t: Translator,
	locale: AppLocale,
	day: EffectiveDay,
): string {
	switch (day.override?.type) {
		case 'vacation':
			return t('today.vacation')
		case 'sick':
			return t('today.sick')
		case 'dayOff':
			return t('today.leave')
		case 'extraShift':
			return t('today.extraShift')
		default:
			break
	}
	if (isPlainDayOff(day.shift)) {
		return t('today.dayOff')
	}
	return t('today.prefix', {
		name: localizeEffectiveShift(day, locale).name,
	})
}

/** Phrase after the dash for working states (`Day shift`, `Extra shift`). */
function workingPhrase (
	t: Translator,
	locale: AppLocale,
	day: EffectiveDay,
): string {
	if (day.override?.type === 'extraShift') {
		return t('override.extraShift')
	}
	if (day.override?.type === 'overtime') {
		return localizedBaseShiftTitle(day.baseShift, locale)
	}
	return localizedEffectiveTitle(day, locale)
}

/** Time prefix shared by "next shift" lines: `, 08:00` or an empty string. */
function startTimeSuffix (startTime: string | null | undefined): string {
	return startTime ? `, ${startTime}` : ''
}

/** Builds localized Today strings from the domain overview model. */
export function buildTodayCopy ({
	t,
	locale,
	overview,
	remainingMinutes,
	nextDay,
}: BuildTodayCopyInput): TodayCopy {
	const { activeDay, timeState, today, tomorrow, next } = overview

	let headline: string
	if (timeState === 'nonWorking') {
		headline = restHeadline(t, locale, activeDay)
	} else if (timeState === 'afterShift') {
		headline = t('today.completed')
	} else {
		const phrase = workingPhrase(t, locale, activeDay)
		headline = timeState === 'inShift'
			? t('today.now', { name: phrase })
			: t('today.prefix', { name: phrase })
	}

	let statusLine: string | null = null
	if (remainingMinutes != null) {
		if (timeState === 'beforeShift') {
			statusLine = t('today.countdownStart', {
				duration: formatDurationLabel(t, remainingMinutes),
			})
		} else if (timeState === 'inShift') {
			statusLine = t('today.countdownEnd', {
				duration: formatDurationLabel(t, remainingMinutes),
			})
		}
	}

	const shownHours = formatShiftHours(activeDay.shift)
	const completedMeta = overview.completedMeta != null && shownHours
		? `${localizeEffectiveShift(activeDay, locale).name} • ${shownHours}`
		: null

	const durationLine = overview.durationLine != null
		? formatDurationLabel(t, effectiveWorkMinutes(activeDay))
		: null

	const breakLine = overview.breakLine != null
		? t('day.breakLine', {
			duration: formatDurationLabel(t, activeDay.shift.breakMinutes),
		})
		: null

	const overtimeMinutes = today.override?.type === 'overtime'
		? today.override.overtimeMinutes
		: 0
	const overtimeLine = overview.overtimeLine != null && overtimeMinutes > 0
		? `+${formatDurationLabel(t, overtimeMinutes)}`
		: null

	let nextWhen: string | null = null
	if (next.found) {
		const suffix = startTimeSuffix(next.shift.startTime)
		nextWhen = calendarDaysBetween(overview.todayDate, next.date) === 1
			? `${t('common.tomorrow')}${suffix}`
			: `${formatDayMonth(next.date, locale)}${suffix}`
	}

	const tomorrowHours = formatShiftHours(tomorrow.shift)
	let tomorrowLine: string
	if (!isEffectiveWorkDay(tomorrow) || !tomorrowHours) {
		tomorrowLine = isPlainDayOff(tomorrow.shift)
			? t('shift.off')
			: localizeEffectiveShift(tomorrow, locale).name
	} else {
		tomorrowLine =
			`${localizeEffectiveShift(tomorrow, locale).name} • ${tomorrowHours}`
	}

	return {
		headline,
		hoursLine: overview.hoursLine,
		statusLine,
		completedMeta,
		durationLine,
		breakLine,
		overtimeLine,
		nextWhen,
		nextTitle: nextDay ? localizedEffectiveTitle(nextDay, locale) : null,
		nextEmptyMessage: next.found ? null : t('calendar.noWorkShifts'),
		tomorrowLine,
	}
}
