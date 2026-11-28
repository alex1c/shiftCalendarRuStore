/**
 * Locale-aware display helpers for Shift Calendar screens.
 *
 * Domain modules (`src/domain`) keep producing Russian strings for the
 * legacy PDF / notification paths. UI screens use these helpers instead so
 * every visible string flows through the message catalogs.
 *
 * Rules:
 * - User-authored text (profile names, notes, custom shift labels) is never
 *   translated; only built-in shift ids and override types are.
 * - Nothing here touches cycle math, ads or privacy logic.
 */

import type { EffectiveDay } from '@/src/domain/overrides'
import type { MonthStats, NextWorkShift } from '@/src/domain/insights'
import type { CivilRange, StatsPeriodKind } from '@/src/domain/stats'
import type { SalarySettings } from '@/src/domain/salary'
import type { SchedulePreset, ShiftType } from '@/src/types'
import { calendarDaysBetween, parseCalendarDate } from '@/src/domain/dates'
import { applyBps, payForMinutes } from '@/src/domain/money'
import { normalizeReminderOffsets } from '@/src/domain/notifications'
import {
	SHIFT_TYPE_DAY_ID,
	getDefaultShiftType,
} from '@/src/domain/shift-types'

import type { CurrencyCode } from './currency'
import { formatMoneyFromMinor } from './currency'
import type { MessageKey } from './dictionaries'
import { formatDayMonth, formatDayMonthYear } from './format'
import type { AppLocale } from './locale'
import { toIntlLocale } from './locale'
import { pluralCategory } from './plural'
import {
	localizedShiftName,
	localizedShiftShortName,
	localizedShiftTitle,
} from './shift-labels'
import { translate, type TranslateParams } from './translate'

/** Bound translator signature shared by every helper below. */
export type Translator = (key: MessageKey, params?: TranslateParams) => string

/** Pre-bound translator for a fixed locale. */
function bind (locale: AppLocale): Translator {
	return (key, params) => translate(locale, key, params)
}

// ---------------------------------------------------------------------------
// Durations and counts
// ---------------------------------------------------------------------------

/**
 * Compact duration: `12 h`, `7 h 30 min`, `30 min`, `0 h` (localized units).
 * Never emits decimals.
 */
export function formatDurationLabel (
	t: Translator,
	totalMinutes: number,
): string {
	const safe = Math.max(0, Math.round(totalMinutes))
	if (safe === 0) {
		return t('duration.hours', { hours: 0 })
	}
	const hours = Math.floor(safe / 60)
	const minutes = safe % 60
	if (hours === 0) {
		return t('duration.minutes', { minutes })
	}
	if (minutes === 0) {
		return t('duration.hours', { hours })
	}
	return t('duration.hoursMinutes', { hours, minutes })
}

/** Counters that have one/few/many/other templates in the catalogs. */
export type CountKind = 'shifts' | 'daysOff' | 'days'

/** `1 shift` / `5 shifts` using the locale plural category. */
export function formatCountLabel (
	t: Translator,
	locale: AppLocale,
	kind: CountKind,
	count: number,
): string {
	const category = pluralCategory(locale, count)
	return t(`count.${kind}.${category}` as MessageKey, { count })
}

/** `15 shifts • 180 h • 15 days off` for the month summary line. */
export function formatMonthStatsLabel (
	t: Translator,
	locale: AppLocale,
	stats: MonthStats,
): string {
	return t('calendar.monthSummary', {
		shifts: formatCountLabel(t, locale, 'shifts', stats.workShifts),
		hours: formatDurationLabel(t, stats.workMinutes),
		daysOff: formatCountLabel(t, locale, 'daysOff', stats.offDays),
	})
}

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

/**
 * Same-month list such as `7, 8, 19 September`.
 * Day numbers come first; the month name is taken from Intl so it keeps the
 * correct grammatical form for the locale. Empty input returns ''.
 */
export function formatDayListInMonthLabel (
	dates: readonly string[],
	locale: AppLocale,
): string {
	if (dates.length === 0) {
		return ''
	}
	const first = parseCalendarDate(dates[0]!)
	const days = dates.map((date) => parseCalendarDate(date).day)
	const anchor = new Date(Date.UTC(first.year, first.month - 1, first.day))
	let monthName = ''
	try {
		const parts = new Intl.DateTimeFormat(toIntlLocale(locale), {
			day: 'numeric',
			month: 'long',
			timeZone: 'UTC',
		}).formatToParts(anchor)
		monthName = parts.find((part) => part.type === 'month')?.value ?? ''
	} catch {
		monthName = ''
	}
	return `${days.join(', ')} ${monthName}`.trim()
}

/** Inclusive civil range, never ISO. */
export function formatCivilRangeLabel (
	startDate: string,
	endDate: string,
	locale: AppLocale,
): string {
	if (startDate === endDate) {
		return formatDayMonthYear(startDate, locale)
	}
	const start = parseCalendarDate(startDate)
	const end = parseCalendarDate(endDate)
	if (start.year === end.year && start.month === end.month) {
		return `${start.day}–${formatDayMonthYear(endDate, locale)}`
	}
	if (start.year === end.year) {
		return `${formatDayMonth(startDate, locale)} — ${formatDayMonth(endDate, locale)}`
	}
	return `${formatDayMonthYear(startDate, locale)} — ${formatDayMonthYear(endDate, locale)}`
}

/** Header label for the selected statistics period. */
export function formatStatsPeriodLabelLocalized (
	kind: StatsPeriodKind,
	range: CivilRange,
	locale: AppLocale,
): string {
	if (kind === 'year') {
		return String(parseCalendarDate(range.startDate).year)
	}
	return formatCivilRangeLabel(range.startDate, range.endDate, locale)
}

/** Catalog key for each statistics period chip. */
export const STATS_PERIOD_LABEL_KEYS: Record<StatsPeriodKind, MessageKey> = {
	'7': 'stats.period.days7',
	'30': 'stats.period.days30',
	'90': 'stats.period.days90',
	month: 'stats.period.month',
	year: 'stats.period.year',
	all: 'stats.period.all',
}

/**
 * `Next shift: tomorrow, 08:00` / `Next shift: 12 September, 20:00`.
 * Returns the "no shifts" message when nothing was found.
 */
export function formatNextShiftLabel (
	t: Translator,
	locale: AppLocale,
	fromDate: string,
	next: NextWorkShift,
): string {
	if (!next.found) {
		return t('calendar.noWorkShifts')
	}
	const timeSuffix = next.shift.startTime ? `, ${next.shift.startTime}` : ''
	const delta = calendarDaysBetween(fromDate, next.date)
	const when = delta === 1
		? `${t('common.tomorrow').toLowerCase()}${timeSuffix}`
		: `${formatDayMonth(next.date, locale)}${timeSuffix}`
	return t('calendar.nextShift', { when })
}

// ---------------------------------------------------------------------------
// Shift labels (built-in cycle shifts and one-day overrides)
// ---------------------------------------------------------------------------

/** Template id behind a `work` override (falls back to the day shift). */
function templateIdForWorkOverride (day: EffectiveDay): string {
	return day.override?.shiftTypeId ?? SHIFT_TYPE_DAY_ID
}

/**
 * Effective shift with a localized name / shortName.
 * Built-in ids and override types are translated; custom shift labels and
 * user-typed custom-day names stay exactly as stored.
 */
export function localizeEffectiveShift (
	day: EffectiveDay,
	locale: AppLocale,
): ShiftType {
	const { shift, override } = day
	const tr = bind(locale)
	if (!override) {
		return {
			...shift,
			name: localizedShiftName(shift, locale),
			shortName: localizedShiftShortName(shift, locale),
		}
	}
	switch (override.type) {
		case 'off':
			return {
				...shift,
				name: tr('shift.off'),
				shortName: tr('shift.offShort'),
			}
		case 'vacation':
			return {
				...shift,
				name: tr('override.vacation'),
				shortName: tr('override.vacationShort'),
			}
		case 'sick':
			return {
				...shift,
				name: tr('override.sick'),
				shortName: tr('override.sickShort'),
			}
		case 'dayOff':
			return {
				...shift,
				name: tr('override.dayOff'),
				shortName: tr('override.dayOffShort'),
			}
		case 'extraShift':
			return {
				...shift,
				name: tr('override.extraShift'),
				shortName: tr('override.extraShiftShort'),
			}
		case 'overtime':
			return {
				...shift,
				name: tr('override.overtime'),
				shortName: tr('override.overtimeShort'),
			}
		case 'custom':
			return {
				...shift,
				// User-authored values win; defaults are localized.
				name: override.customName ?? tr('override.custom'),
				shortName: override.customShortName ?? tr('override.customShort'),
			}
		default: {
			// `work` override: the synthetic id hides the template id.
			const templated = { ...shift, id: templateIdForWorkOverride(day) }
			return {
				...shift,
				name: localizedShiftName(templated, locale),
				shortName: localizedShiftShortName(templated, locale),
			}
		}
	}
}

/**
 * Detail-card title: `Day shift`, `Night shift`, otherwise the name.
 * Overtime uses the base shift of the cycle (the overlay is a synthetic kind).
 */
export function localizedEffectiveTitle (
	day: EffectiveDay,
	locale: AppLocale,
): string {
	const { override } = day
	if (!override) {
		return localizedShiftTitle(day.shift, locale)
	}
	if (override.type === 'work') {
		return localizedShiftTitle(
			{ ...day.shift, id: templateIdForWorkOverride(day) },
			locale,
		)
	}
	return localizeEffectiveShift(day, locale).name
}

/** Title of a cycle shift without any override (e.g. the base shift). */
export function localizedBaseShiftTitle (
	shift: ShiftType,
	locale: AppLocale,
): string {
	return localizedShiftTitle(shift, locale)
}

/** True for a built-in "day off" (kind off with the plain off colour). */
export function isPlainDayOff (shift: ShiftType): boolean {
	return shift.kind === 'off' && shift.color === 'off'
}

/**
 * Compact `Today — <name>` line used above the month grid.
 * Built-in days off read as `Today — day off`.
 */
export function formatTodaySummaryLabel (
	t: Translator,
	day: EffectiveDay,
	locale: AppLocale,
): string {
	if (isPlainDayOff(day.shift)) {
		return t('today.dayOff')
	}
	return t('today.prefix', {
		name: localizeEffectiveShift(day, locale).name,
	})
}

// ---------------------------------------------------------------------------
// Cycles and presets
// ---------------------------------------------------------------------------

/** Short label for a cycle id; unknown ids fall back to built-in defaults. */
function cycleShortName (
	shiftId: string,
	shiftTypes: readonly ShiftType[],
	locale: AppLocale,
): string {
	const found = shiftTypes.find((item) => item.id === shiftId)
		?? getDefaultShiftType(shiftId)
	if (!found) {
		return '?'
	}
	return localizedShiftShortName(found, locale)
}

/** Visual cycle such as `D  D  O  O` with locale short names. */
export function formatCycleLabel (
	cycle: readonly string[],
	shiftTypes: readonly ShiftType[],
	locale: AppLocale,
	separator = '  ',
): string {
	return cycle
		.map((id) => cycleShortName(id, shiftTypes, locale))
		.join(separator)
}

/** Preset title from catalogs; falls back to stored Russian/English name. */
export function localizedPresetName (
	preset: SchedulePreset,
	locale: AppLocale,
): string {
	const key = `preset.${preset.id}.name` as MessageKey
	const text = translate(locale, key)
	return text === key ? preset.name : text
}

/** Preset short description from the catalog; unknown ids keep stored text. */
export function localizedPresetDescription (
	preset: SchedulePreset,
	locale: AppLocale,
): string {
	const key = `preset.${preset.id}.desc` as MessageKey
	const text = translate(locale, key)
	// `translate` returns the raw key when it is missing everywhere.
	return text === key ? preset.description : text
}

/** Longer template explanation shown in the picker detail / confirm. */
export function localizedPresetDetail (
	preset: SchedulePreset,
	locale: AppLocale,
): string {
	const key = `preset.${preset.id}.detail` as MessageKey
	const text = translate(locale, key)
	return text === key ? localizedPresetDescription(preset, locale) : text
}

/**
 * Hint under the start-date picker, tied to the preset or custom cycle.
 */
export function formatStartDateHint (
	t: Translator,
	locale: AppLocale,
	cycle: readonly string[],
	shiftTypes: readonly ShiftType[],
	presetId?: string | null,
): string {
	if (cycle.length === 0) {
		return t('onboarding.startDate.help')
	}
	const letters = formatCycleLabel(cycle, shiftTypes, locale, '-')
	if (presetId === '2-2') {
		return t('onboarding.startDate.hint22', { cycle: letters })
	}
	if (presetId === 'day-night-48') {
		return t('onboarding.startDate.hintDayNight', { cycle: letters })
	}
	const first = shiftTypes.find((item) => item.id === cycle[0])
		?? getDefaultShiftType(cycle[0]!)
	return t('onboarding.startDate.hint', {
		cycle: letters,
		first: first
			? localizedShiftName(first, locale)
			: t('onboarding.startDate.firstElement'),
	})
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

/** Catalog key per reminder preset (minutes before the shift). */
const REMINDER_PRESET_KEYS: Record<number, MessageKey> = {
	1440: 'notifications.offset.24h',
	720: 'notifications.offset.12h',
	120: 'notifications.offset.2h',
	60: 'notifications.offset.1h',
}

/** Chip label for a preset reminder offset. */
export function reminderPresetLabel (
	t: Translator,
	minutes: number,
): string {
	const key = REMINDER_PRESET_KEYS[minutes]
	return key ? t(key) : formatDurationLabel(t, minutes)
}

/** Today-tab caption when reminders are enabled. */
export function formatEnabledRemindersCaptionLabel (
	t: Translator,
	offsetsMinutes: readonly number[],
): string {
	const parts = normalizeReminderOffsets(offsetsMinutes).map((item) =>
		formatDurationLabel(t, item),
	)
	if (parts.length === 0) {
		return t('notifications.captionEnabled')
	}
	if (parts.length === 1) {
		return t('notifications.captionOne', { offset: parts[0]! })
	}
	return t('notifications.captionTwo', {
		first: parts[0]!,
		second: parts[1]!,
	})
}

// ---------------------------------------------------------------------------
// Salary
// ---------------------------------------------------------------------------

const PREVIEW_SHIFT_MINUTES = 12 * 60

/** Short settings preview for a 12-hour sample shift (currency-aware). */
export function formatSalaryPreviewLabel (
	t: Translator,
	locale: AppLocale,
	currency: CurrencyCode,
	settings: SalarySettings,
): string[] {
	const money = (minor: number) => formatMoneyFromMinor(minor, currency, locale)
	const lines: string[] = []
	if (settings.mode === 'hourly' && settings.hourlyRateMinor > 0) {
		const base = payForMinutes(
			PREVIEW_SHIFT_MINUTES,
			settings.hourlyRateMinor,
		)
		lines.push(
			t('salary.preview.hourly', {
				rate: money(settings.hourlyRateMinor),
				amount: money(base),
			}),
		)
		if (settings.nightBonusEnabled && settings.nightBonusBps > 0) {
			const night = base + applyBps(base, settings.nightBonusBps)
			lines.push(t('salary.preview.hourlyNight', { amount: money(night) }))
		}
		return lines
	}
	if (settings.mode === 'shift' && settings.shiftRateMinor > 0) {
		lines.push(
			t('salary.preview.shift', { amount: money(settings.shiftRateMinor) }),
		)
		if (settings.nightBonusEnabled && settings.nightBonusBps > 0) {
			const night =
				settings.shiftRateMinor +
				applyBps(settings.shiftRateMinor, settings.nightBonusBps)
			lines.push(t('salary.preview.shiftNight', { amount: money(night) }))
		}
	}
	return lines
}

// ---------------------------------------------------------------------------
// Validation messages from the domain layer
// ---------------------------------------------------------------------------

/** Limits needed to fill validation message templates. */
export type OverrideValidationLimits = {
	maxNoteLength: number
	maxNameLength: number
	minShortLength: number
	maxShortLength: number
}

/**
 * Maps the (Russian) message returned by `validateDayOverride` to a catalog
 * entry. Unknown messages are returned unchanged so nothing is ever lost.
 * Keeping the mapping here avoids touching the domain validation rules.
 */
export function localizeOverrideValidationMessage (
	t: Translator,
	message: string,
	limits: OverrideValidationLimits,
): string {
	switch (message) {
		case 'Некорректная дата.':
			return t('editDay.error.date')
		case 'Укажите длительность переработки.':
			return t('editDay.error.overtimeRequired')
		case 'Переработка не больше 24 часов.':
			return t('editDay.error.overtimeMax')
		case 'Укажите название.':
			return t('editDay.error.nameRequired')
		case 'Укажите короткое обозначение.':
			return t('editDay.error.shortRequired')
		case 'Укажите время начала и окончания.':
			return t('editDay.error.timesRequired')
		case 'Перерыв — целое число минут.':
			return t('editDay.error.breakInvalid')
		default:
			break
	}
	if (message.startsWith('Заметка не длиннее')) {
		return t('editDay.error.noteLength', { max: limits.maxNoteLength })
	}
	if (message.startsWith('Название не длиннее')) {
		return t('editDay.error.nameLength', { max: limits.maxNameLength })
	}
	if (message.startsWith('Короткое обозначение')) {
		return t('editDay.error.shortLength', {
			min: limits.minShortLength,
			max: limits.maxShortLength,
		})
	}
	return message
}

/**
 * Maps the (Russian) message returned by the percent / multiplier / rate
 * parsers in the money domain module to a catalog entry. Unknown messages
 * are returned unchanged.
 */
export function localizeMoneyValidationMessage (
	t: Translator,
	message: string,
): string {
	switch (message) {
		case 'Укажите процент.':
			return t('money.error.percent')
		case 'Некорректный процент.':
			return t('money.error.percentInvalid')
		case 'Процент слишком большой.':
			return t('money.error.percentTooLarge')
		case 'Некорректный коэффициент.':
			return t('money.error.multiplierInvalid')
		case 'Коэффициент должен быть от 1 до 5.':
			return t('money.error.multiplier')
		case 'Укажите ставку больше нуля.':
			return t('money.error.rateZero')
		default:
			return message
	}
}
