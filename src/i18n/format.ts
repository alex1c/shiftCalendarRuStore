/**
 * Locale-aware date / time formatters for Shift Calendar.
 * Civil-date math stays in domain/dates — these are display-only.
 */

import type { AppLocale } from './locale'
import { toIntlLocale } from './locale'

export type WeekStartPreference = 'locale' | 'monday' | 'sunday'

/** Resolved first day of week: 0 = Sunday, 1 = Monday (JS Date.getDay style). */
export function resolveWeekStartsOn (
	preference: WeekStartPreference,
	locale: AppLocale,
): 0 | 1 {
	if (preference === 'monday') {
		return 1
	}
	if (preference === 'sunday') {
		return 0
	}
	// Locale default: US/EN often Sunday; most of Europe/Asia Monday.
	if (locale === 'en') {
		return 0
	}
	return 1
}

/** Short weekday labels starting at Monday (index 0 = Mon). */
export function weekdayLabelsMondayFirst (locale: AppLocale): string[] {
	const intl = toIntlLocale(locale)
	// 2024-01-01 was a Monday — walk seven days for stable short names.
	const labels: string[] = []
	for (let i = 0; i < 7; i += 1) {
		const date = new Date(Date.UTC(2024, 0, 1 + i))
		labels.push(
			capitalizeFirst(
				date.toLocaleDateString(intl, {
					weekday: 'short',
					timeZone: 'UTC',
				}),
				locale,
			),
		)
	}
	return labels
}

/** Short weekday labels ordered for the resolved week start. */
export function weekdayLabelsForWeekStart (
	locale: AppLocale,
	weekStartsOn: 0 | 1,
): string[] {
	const mondayFirst = weekdayLabelsMondayFirst(locale)
	if (weekStartsOn === 1) {
		return mondayFirst
	}
	// Sunday first: move Sunday (last) to front.
	return [mondayFirst[6]!, ...mondayFirst.slice(0, 6)]
}

/**
 * Upper-case the first character for headings (Intl returns lower-case
 * month / weekday names for ru, es, pt-BR, it, fr, pl).
 */
function capitalizeFirst (text: string, locale: AppLocale): string {
	if (text.length === 0) {
		return text
	}
	return text.charAt(0).toLocaleUpperCase(toIntlLocale(locale)) + text.slice(1)
}

export function formatMonthYear (
	year: number,
	month: number,
	locale: AppLocale,
): string {
	const date = new Date(Date.UTC(year, month - 1, 1))
	const formatted = date.toLocaleDateString(toIntlLocale(locale), {
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC',
	})
	// Russian Intl appends the year suffix " г." — drop it for a compact header.
	const compact = locale === 'ru'
		? formatted.replace(/\s*г\.$/, '')
		: formatted
	return capitalizeFirst(compact, locale)
}

export function formatDayMonth (iso: string, locale: AppLocale): string {
	const [y, m, d] = iso.split('-').map(Number)
	const date = new Date(Date.UTC(y!, m! - 1, d!))
	return date.toLocaleDateString(toIntlLocale(locale), {
		day: 'numeric',
		month: 'long',
		timeZone: 'UTC',
	})
}

export function formatDayMonthYear (iso: string, locale: AppLocale): string {
	const [y, m, d] = iso.split('-').map(Number)
	const date = new Date(Date.UTC(y!, m! - 1, d!))
	return date.toLocaleDateString(toIntlLocale(locale), {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC',
	})
}

export function formatWeekdayDayMonth (
	iso: string,
	locale: AppLocale,
): string {
	const [y, m, d] = iso.split('-').map(Number)
	const date = new Date(Date.UTC(y!, m! - 1, d!))
	return capitalizeFirst(
		date.toLocaleDateString(toIntlLocale(locale), {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			timeZone: 'UTC',
		}),
		locale,
	)
}

export function formatLongDate (date: Date, locale: AppLocale): string {
	return date.toLocaleDateString(toIntlLocale(locale), {
		day: 'numeric',
		month: 'long',
	})
}

export function formatShortDate (date: Date, locale: AppLocale): string {
	return date.toLocaleDateString(toIntlLocale(locale), {
		day: 'numeric',
		month: 'short',
	})
}

export function formatDateTime (date: Date, locale: AppLocale): string {
	return date.toLocaleString(toIntlLocale(locale), {
		day: 'numeric',
		month: 'long',
		hour: '2-digit',
		minute: '2-digit',
	})
}

/**
 * Format HH:mm clock. Uses locale hour12 preference unless forced.
 */
export function formatClock (
	hours: number,
	minutes: number,
	locale: AppLocale,
	options: { hour12?: boolean } = {},
): string {
	const date = new Date()
	date.setHours(hours, minutes, 0, 0)
	return date.toLocaleTimeString(toIntlLocale(locale), {
		hour: '2-digit',
		minute: '2-digit',
		hour12: options.hour12,
	})
}

/** `08:00–20:00` style range; keeps ASCII en-dash for PDF stability. */
export function formatShiftHoursRange (
	start: string,
	end: string,
): string {
	return `${start}–${end}`
}
