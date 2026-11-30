/**
 * Build a native-readable widget snapshot from the production calendar engine.
 * Labels and colors are pre-resolved so AppWidgetProviders need no JS.
 */

import type { ScheduleProfile } from '@/src/domain/profiles'
import {
	addCalendarDays,
	parseCalendarDate,
	todayCalendarDate,
} from '@/src/domain/dates'
import { isWorkShift } from '@/src/domain/duration'
import { getEffectiveDay } from '@/src/domain/overrides'
import { clockTimeToMinutes } from '@/src/domain/time'
import {
	SHIFT_TYPE_AFTERNOON_ID,
	SHIFT_TYPE_DAY_ID,
	SHIFT_TYPE_DUTY24_ID,
	SHIFT_TYPE_MORNING_ID,
	SHIFT_TYPE_NIGHT_ID,
	SHIFT_TYPE_OFF_ID,
} from '@/src/domain/shift-types'
import type { AppLocale } from '@/src/i18n/locale'
import { toIntlLocale } from '@/src/i18n/locale'
import {
	localizedShiftName,
	localizedShiftShortName,
} from '@/src/i18n/shift-labels'
import { translate } from '@/src/i18n/translate'
import { colors, shiftPalette } from '@/src/theme/tokens'
import type { DayOverrideType, ShiftType } from '@/src/types'

import { resolveWidgetChipColors } from './contrast'
import {
	WIDGET_SNAPSHOT_FUTURE_DAYS,
	WIDGET_SNAPSHOT_PAST_DAYS,
	WIDGET_SNAPSHOT_VERSION,
	type WidgetDayKind,
	type WidgetSnapshot,
	type WidgetSnapshotDay,
	type WidgetSnapshotProfile,
} from './snapshot-types'

export type BuildWidgetSnapshotInput = {
	profiles: ScheduleProfile[]
	activeProfileId: string | null
	locale: AppLocale
	weekStartsOn: 0 | 1
	use24HourClock: boolean
	/** Civil anchor date; defaults to device today. */
	anchorDate?: string
	now?: Date
}

function resolveKind (
	shift: ShiftType,
	overrideType: DayOverrideType | null,
): WidgetDayKind {
	if (overrideType === 'vacation') return 'vacation'
	if (overrideType === 'sick') return 'sick'
	if (overrideType === 'dayOff') return 'dayOff'
	if (overrideType === 'extraShift') return 'extra'
	if (overrideType === 'overtime') return 'overtime'
	if (overrideType === 'custom') return 'custom'

	if (shift.id === SHIFT_TYPE_DAY_ID) return 'day'
	if (shift.id === SHIFT_TYPE_NIGHT_ID) return 'night'
	if (shift.id === SHIFT_TYPE_OFF_ID) return 'off'
	if (shift.id === SHIFT_TYPE_MORNING_ID) return 'morning'
	if (shift.id === SHIFT_TYPE_AFTERNOON_ID) return 'afternoon'
	if (shift.id === SHIFT_TYPE_DUTY24_ID) return 'duty24'
	if (shift.kind === 'night') return 'night'
	if (shift.kind === 'off') return 'off'
	return isWorkShift(shift) ? 'custom' : 'off'
}

function colorTokenForKind (kind: WidgetDayKind, shift: ShiftType): string {
	switch (kind) {
		case 'vacation':
			return 'vacation'
		case 'sick':
			return 'sick'
		case 'dayOff':
			return 'dayOff'
		case 'extra':
			return 'extra'
		case 'overtime':
			return 'overtime'
		case 'night':
			return 'night'
		case 'off':
			return 'off'
		case 'morning':
			return 'morning'
		case 'afternoon':
			return shift.color || 'evening'
		case 'duty24':
			return shift.color || 'day'
		case 'custom':
			return shift.color || 'custom'
		case 'day':
		default:
			return shift.color || 'day'
	}
}

function buildDay (
	date: string,
	profile: ScheduleProfile,
	locale: AppLocale,
): WidgetSnapshotDay {
	const effective = getEffectiveDay(
		profile.schedule,
		date,
		profile.overrides,
	)
	const shift = effective.shift
	const overrideType = effective.override?.type ?? null
	const kind = resolveKind(shift, overrideType)
	const token = colorTokenForKind(kind, shift)
	// Soften app shift chips for widget surfaces and enforce ≥4.5:1 text contrast.
	const lightRaw = shiftPalette(token, colors.light)
	const darkRaw = shiftPalette(token, colors.dark)
	const light = resolveWidgetChipColors(
		lightRaw.background,
		lightRaw.foreground,
		'light',
	)
	const dark = resolveWidgetChipColors(
		darkRaw.background,
		darkRaw.foreground,
		'dark',
	)

	const startTime = shift.startTime ?? null
	const endTime = shift.endTime ?? null
	let isOvernight = false
	let is24h = false
	if (startTime && endTime) {
		const start = clockTimeToMinutes(startTime)
		const end = clockTimeToMinutes(endTime)
		is24h = start === end
		isOvernight = !is24h && end <= start
	}

	const label =
		overrideType === 'vacation'
			? translate(locale, 'override.vacation')
			: overrideType === 'sick'
				? translate(locale, 'override.sick')
				: overrideType === 'dayOff'
					? translate(locale, 'override.dayOff')
					: localizedShiftName(shift, locale)

	const shortLabel =
		overrideType === 'vacation' ||
		overrideType === 'sick' ||
		overrideType === 'dayOff'
			? label.slice(0, 2)
			: localizedShiftShortName(shift, locale)

	return {
		shiftId: shift.id,
		kind,
		label,
		shortLabel,
		startTime,
		endTime,
		colorBgLight: light.background,
		colorFgLight: light.foreground,
		colorBgDark: dark.background,
		colorFgDark: dark.foreground,
		isWork: isWorkShift(shift),
		isOvernight,
		is24h,
		overrideType,
	}
}

function buildWeekdayLabels (
	locale: AppLocale,
): WidgetSnapshot['weekdayLabels'] {
	const intl = toIntlLocale(locale)
	// Force UTC so synthetic anchors are not shifted by the host TZ.
	const formatter = new Intl.DateTimeFormat(intl, {
		weekday: 'short',
		timeZone: 'UTC',
	})
	// Anchor on a known Sunday (2026-01-04) so index 0 = Sunday.
	const sunday = new Date(Date.UTC(2026, 0, 4))
	const labels: string[] = []
	for (let i = 0; i < 7; i += 1) {
		const d = new Date(sunday)
		d.setUTCDate(sunday.getUTCDate() + i)
		labels.push(formatter.format(d))
	}
	return labels as WidgetSnapshot['weekdayLabels']
}

function buildMonthLabels (locale: AppLocale): WidgetSnapshot['monthLabels'] {
	const intl = toIntlLocale(locale)
	const formatter = new Intl.DateTimeFormat(intl, {
		month: 'long',
		timeZone: 'UTC',
	})
	const labels: string[] = []
	for (let month = 0; month < 12; month += 1) {
		const raw = formatter.format(new Date(Date.UTC(2026, month, 1)))
		// CLDR long months are lowercase in some locales (ru, fr, …).
		// Widget headings use locale-aware title case of the first letter.
		labels.push(capitalizeHeading(raw, intl))
	}
	return labels as WidgetSnapshot['monthLabels']
}

/** Title-case the first letter for calendar headings without uppercasing the whole word. */
function capitalizeHeading (value: string, intlLocale: string): string {
	const trimmed = value.trim()
	if (!trimmed) return value
	const first = trimmed[0]
	const rest = trimmed.slice(1)
	return `${first.toLocaleUpperCase(intlLocale)}${rest}`
}

/**
 * Produce a complete snapshot for native widgets.
 * Pure function — no I/O; callers persist via the native bridge.
 */
export function buildWidgetSnapshot (
	input: BuildWidgetSnapshotInput,
): WidgetSnapshot {
	const anchor = input.anchorDate ?? todayCalendarDate(input.now ?? new Date())
	parseCalendarDate(anchor)

	const horizonStart = addCalendarDays(anchor, -WIDGET_SNAPSHOT_PAST_DAYS)
	const horizonEnd = addCalendarDays(anchor, WIDGET_SNAPSHOT_FUTURE_DAYS)

	const profiles: WidgetSnapshotProfile[] = input.profiles.map((profile) => {
		const days: Record<string, WidgetSnapshotDay> = {}
		let cursor = horizonStart
		while (cursor <= horizonEnd) {
			days[cursor] = buildDay(cursor, profile, input.locale)
			cursor = addCalendarDays(cursor, 1)
		}
		return {
			id: profile.id,
			name: profile.name,
			days,
		}
	})

	return {
		version: WIDGET_SNAPSHOT_VERSION,
		generatedAtIso: (input.now ?? new Date()).toISOString(),
		horizonStart,
		horizonEnd,
		locale: input.locale,
		weekStartsOn: input.weekStartsOn,
		use24HourClock: input.use24HourClock,
		activeProfileId: input.activeProfileId,
		copy: {
			setupRequired: translate(input.locale, 'widget.setupRequired'),
			openApp: translate(input.locale, 'widget.openApp'),
			expired: translate(input.locale, 'widget.expired'),
			tomorrow: translate(input.locale, 'widget.tomorrow'),
			today: translate(input.locale, 'widget.today'),
			noProfile: translate(input.locale, 'widget.noProfile'),
			profileDeleted: translate(input.locale, 'widget.profileDeleted'),
		},
		weekdayLabels: buildWeekdayLabels(input.locale),
		monthLabels: buildMonthLabels(input.locale),
		profiles,
	}
}

/** Serialize for the native bridge. */
export function serializeWidgetSnapshot (snapshot: WidgetSnapshot): string {
	return JSON.stringify(snapshot)
}
