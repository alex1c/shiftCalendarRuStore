/**
 * Estimated earnings calculator over effective days.
 *
 * This is a user-facing shift calculator, not employer payroll. Vacation,
 * sick leave, taxes, holidays and regional coefficients are out of scope
 * unless the user explicitly configures holiday dates / premiums.
 *
 * Pay uses the same civil-date walk as statistics: cycle + overrides.
 * Money is always integer minor units.
 *
 * Unpaid breaks (Phase 5.5):
 * - Scheduled duration = clock span (start→end, overnight-aware).
 * - Unpaid break is resolved from day override / shift-type map /
 *   salary default / legacy shift.breakMinutes (in that order).
 * - Paid working duration = scheduled − unpaid break (clamped).
 * - Hourly mode pays on paid minutes; fixed per-shift mode pays per
 *   shift count and does **not** reduce the agreed shift payment.
 *
 * Night pay modes:
 * - `whole_shift_kind` (default, legacy): night bonus when paid kind is night.
 * - `interval`: minutes overlapping a configurable night window.
 *
 * Premium stacking (explicit):
 * - Base pay covers all paid work (or per-shift count).
 * - At most one additive category premium per paid minute / shift:
 *   night > holiday > weekend. Overtime and extra-shift multipliers
 *   apply only to their own minute/shift buckets — never stacked onto
 *   night/weekend/holiday premiums.
 *
 * Overtime double-count rule:
 * `effectiveWorkMinutes` already includes overtime extras. Salary splits
 * regular minutes (base shift duration) from `overtimeMinutes` and never
 * pays both the combined total and a second full overtime pass.
 */

import type { DayOverrideMap, WorkSchedule } from '@/src/types'
import { addCalendarDays, calendarDaysBetween } from './dates'
import {
	applyBps,
	applyMultiplier,
	DEFAULT_EXTRA_SHIFT_MULTIPLIER_HUNDREDTHS,
	DEFAULT_NIGHT_BONUS_BPS,
	DEFAULT_OVERTIME_MULTIPLIER_HUNDREDTHS,
	formatRublesFromMinor,
	payForMinutes,
} from './money'
import { isWorkShift, workDurationMinutes } from './duration'
import {
	getEffectiveDay,
	isEffectiveWorkDay,
	type EffectiveDay,
} from './overrides'
import { clampCivilRange } from './stats'
import { isValidClockTime, shiftDurationMinutes } from './time'
import {
	allocateUnpaidBreak,
	isHolidayCivilDate,
	isWeekendCivilDate,
	splitScheduledNightDayMinutes,
	type BreakAllocationPolicy,
} from './salary-time'

export type { BreakAllocationPolicy }

export const SALARY_SCHEMA_VERSION = 1

/** Supported salary denomination codes (mirrors i18n CurrencyCode). */
export type SalaryCurrencyCode =
	| 'RUB'
	| 'USD'
	| 'EUR'
	| 'GBP'
	| 'CAD'
	| 'AUD'
	| 'BRL'
	| 'PLN'
	| 'TRY'
	| 'IDR'

export type SalaryMode = 'hourly' | 'shift'

/** Legacy-compatible night classification vs minute-interval overlap. */
export type NightPayMode = 'whole_shift_kind' | 'interval'

export type SalarySettings = {
	enabled: boolean
	mode: SalaryMode
	hourlyRateMinor: number
	shiftRateMinor: number
	nightBonusEnabled: boolean
	/** 2000 = 20%. */
	nightBonusBps: number
	overtimeEnabled: boolean
	/** 150 = 1.5×. */
	overtimeMultiplierHundredths: number
	/** Shift-mode overtime hourly rate; 0 means hours are shown but unpaid. */
	overtimeHourlyRateMinor: number
	/** 100 = 1×. Extra shifts always use this coefficient. */
	extraShiftMultiplierHundredths: number
	/**
	 * Currency denomination for stored minor units.
	 * Legacy documents omit this field — normalize to RUB / scale 100.
	 * Changing currency never converts amounts; minors stay as stored integers.
	 */
	currencyCode: SalaryCurrencyCode
	/** Minor units per major (100 typical; 1 for zero-decimal IDR). */
	currencyMinorScale: number
	/** Owner profile id. Missing on Phase 7 documents; migration fills it. */
	profileId?: string | null
	/**
	 * Default unpaid break when shift-type map / shift.breakMinutes are unused.
	 * Legacy documents omit → 0 (preserve prior results).
	 */
	defaultUnpaidBreakMinutes: number
	/** Optional per-shift-type unpaid break overrides (minutes). */
	shiftTypeBreakMinutes: Record<string, number>
	nightPayMode: NightPayMode
	/** Inclusive night window start `HH:mm` (interval mode). */
	nightIntervalStart: string
	/** Exclusive-style end on clock; may be ≤ start when crossing midnight. */
	nightIntervalEnd: string
	breakAllocation: BreakAllocationPolicy
	weekendPremiumEnabled: boolean
	weekendPremiumBps: number
	holidayPremiumEnabled: boolean
	holidayPremiumBps: number
	/** Explicit user-defined holiday dates `YYYY-MM-DD` — never inferred. */
	holidayDates: string[]
	createdAt: string
	updatedAt: string
}

const SALARY_CURRENCY_CODES: readonly SalaryCurrencyCode[] = [
	'RUB',
	'USD',
	'EUR',
	'GBP',
	'CAD',
	'AUD',
	'BRL',
	'PLN',
	'TRY',
	'IDR',
]

export function isSalaryCurrencyCode (
	value: unknown,
): value is SalaryCurrencyCode {
	return (
		typeof value === 'string' &&
		(SALARY_CURRENCY_CODES as readonly string[]).includes(value)
	)
}

/** Minor scale for a salary currency (IDR is zero-decimal). */
export function salaryCurrencyMinorScale (
	code: SalaryCurrencyCode,
): number {
	return code === 'IDR' ? 1 : 100
}

export type SalaryTotals = {
	regularPayMinor: number
	nightBonusMinor: number
	weekendPremiumMinor: number
	holidayPremiumMinor: number
	overtimePayMinor: number
	extraShiftPayMinor: number
	totalPayMinor: number
	/** Clock span minutes (before unpaid break). */
	scheduledMinutes: number
	unpaidBreakMinutes: number
	/** Paid working minutes after unpaid break. */
	regularMinutes: number
	paidDayMinutes: number
	nightMinutes: number
	nightShifts: number
	weekendMinutes: number
	weekendShifts: number
	holidayMinutes: number
	holidayShifts: number
	overtimeMinutes: number
	extraShiftMinutes: number
	extraShifts: number
	regularShifts: number
}

type DayPaySlice = {
	scheduledMinutes: number
	unpaidBreakMinutes: number
	regularMinutes: number
	regularShifts: number
	paidDayMinutes: number
	nightMinutes: number
	nightShifts: number
	weekendMinutes: number
	weekendShifts: number
	holidayMinutes: number
	holidayShifts: number
	overtimeMinutes: number
	extraMinutes: number
	extraShifts: number
}

export function emptySalaryTotals (): SalaryTotals {
	return {
		regularPayMinor: 0,
		nightBonusMinor: 0,
		weekendPremiumMinor: 0,
		holidayPremiumMinor: 0,
		overtimePayMinor: 0,
		extraShiftPayMinor: 0,
		totalPayMinor: 0,
		scheduledMinutes: 0,
		unpaidBreakMinutes: 0,
		regularMinutes: 0,
		paidDayMinutes: 0,
		nightMinutes: 0,
		nightShifts: 0,
		weekendMinutes: 0,
		weekendShifts: 0,
		holidayMinutes: 0,
		holidayShifts: 0,
		overtimeMinutes: 0,
		extraShiftMinutes: 0,
		extraShifts: 0,
		regularShifts: 0,
	}
}

export function defaultSalarySettings (
	now: Date = new Date(),
): SalarySettings {
	const stamp = now.toISOString()
	return {
		enabled: false,
		mode: 'hourly',
		hourlyRateMinor: 0,
		shiftRateMinor: 0,
		nightBonusEnabled: false,
		nightBonusBps: DEFAULT_NIGHT_BONUS_BPS,
		overtimeEnabled: false,
		overtimeMultiplierHundredths: DEFAULT_OVERTIME_MULTIPLIER_HUNDREDTHS,
		overtimeHourlyRateMinor: 0,
		extraShiftMultiplierHundredths:
			DEFAULT_EXTRA_SHIFT_MULTIPLIER_HUNDREDTHS,
		currencyCode: 'RUB',
		currencyMinorScale: 100,
		profileId: null,
		defaultUnpaidBreakMinutes: 0,
		shiftTypeBreakMinutes: {},
		nightPayMode: 'whole_shift_kind',
		nightIntervalStart: '22:00',
		nightIntervalEnd: '06:00',
		breakAllocation: 'from_day_first',
		weekendPremiumEnabled: false,
		weekendPremiumBps: 0,
		holidayPremiumEnabled: false,
		holidayPremiumBps: 0,
		holidayDates: [],
		createdAt: stamp,
		updatedAt: stamp,
	}
}

function isNonNegativeInt (value: unknown): value is number {
	return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

function isNightPayMode (value: unknown): value is NightPayMode {
	return value === 'whole_shift_kind' || value === 'interval'
}

function isBreakAllocation (value: unknown): value is BreakAllocationPolicy {
	return (
		value === 'from_day_first' ||
		value === 'from_night_first' ||
		value === 'proportional'
	)
}

function normalizeBreakMap (
	raw: unknown,
): Record<string, number> {
	if (!raw || typeof raw !== 'object') {
		return {}
	}
	const out: Record<string, number> = {}
	for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
		if (typeof key === 'string' && key.length > 0 && isNonNegativeInt(value)) {
			out[key] = value
		}
	}
	return out
}

function normalizeHolidayDates (raw: unknown): string[] {
	if (!Array.isArray(raw)) {
		return []
	}
	const out: string[] = []
	for (const item of raw) {
		if (typeof item === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item)) {
			out.push(item)
		}
	}
	return out
}

/**
 * Fill missing Phase 5.5 / currency fields for legacy salary documents.
 * Never converts amounts — only attaches defaults that preserve pay results.
 */
export function normalizeSalarySettings (
	settings: SalarySettings | Record<string, unknown>,
): SalarySettings {
	const base = settings as Partial<SalarySettings>
	const withCurrency = normalizeSalaryCurrency({
		...defaultSalarySettings(),
		...base,
	} as SalarySettings)
	const nightStart =
		typeof base.nightIntervalStart === 'string' &&
		isValidClockTime(base.nightIntervalStart)
			? base.nightIntervalStart
			: '22:00'
	const nightEnd =
		typeof base.nightIntervalEnd === 'string' &&
		isValidClockTime(base.nightIntervalEnd)
			? base.nightIntervalEnd
			: '06:00'
	return {
		...withCurrency,
		defaultUnpaidBreakMinutes: isNonNegativeInt(base.defaultUnpaidBreakMinutes)
			? base.defaultUnpaidBreakMinutes
			: 0,
		shiftTypeBreakMinutes: normalizeBreakMap(base.shiftTypeBreakMinutes),
		nightPayMode: isNightPayMode(base.nightPayMode)
			? base.nightPayMode
			: 'whole_shift_kind',
		nightIntervalStart: nightStart,
		nightIntervalEnd: nightEnd,
		breakAllocation: isBreakAllocation(base.breakAllocation)
			? base.breakAllocation
			: 'from_day_first',
		weekendPremiumEnabled: Boolean(base.weekendPremiumEnabled),
		weekendPremiumBps: isNonNegativeInt(base.weekendPremiumBps)
			? base.weekendPremiumBps
			: 0,
		holidayPremiumEnabled: Boolean(base.holidayPremiumEnabled),
		holidayPremiumBps: isNonNegativeInt(base.holidayPremiumBps)
			? base.holidayPremiumBps
			: 0,
		holidayDates: normalizeHolidayDates(base.holidayDates),
	}
}

/**
 * Fill missing currency fields for legacy salary documents.
 * Never converts amounts — only attaches RUB / scale-100 semantics.
 */
export function normalizeSalaryCurrency (
	settings: SalarySettings | (Omit<SalarySettings, 'currencyCode' | 'currencyMinorScale'> & {
		currencyCode?: SalaryCurrencyCode
		currencyMinorScale?: number
	}),
): SalarySettings {
	const code = isSalaryCurrencyCode(settings.currencyCode)
		? settings.currencyCode
		: 'RUB'
	const scale =
		typeof settings.currencyMinorScale === 'number' &&
		Number.isInteger(settings.currencyMinorScale) &&
		settings.currencyMinorScale > 0
			? settings.currencyMinorScale
			: salaryCurrencyMinorScale(code)
	const asSettings = settings as SalarySettings
	return {
		...defaultSalarySettings(),
		...asSettings,
		currencyCode: code,
		currencyMinorScale: scale,
	}
}

/**
 * Explicit currency change: keeps all minor-unit integers unchanged.
 * Callers must confirm with the user when rates are non-zero.
 */
export function withSalaryCurrency (
	settings: SalarySettings,
	currencyCode: SalaryCurrencyCode,
	now: Date = new Date(),
): SalarySettings {
	return {
		...normalizeSalarySettings(settings),
		currencyCode,
		currencyMinorScale: salaryCurrencyMinorScale(currencyCode),
		updatedAt: now.toISOString(),
	}
}

/**
 * Authoritative denomination for display / parse / save.
 *
 * Existing salary settings always win over the UI currency preference.
 * New settings (null) initialize from the explicit preference only.
 */
export function resolveAuthoritativeSalaryCurrency (
	settings: SalarySettings | null | undefined,
	uiCurrencyPreference: SalaryCurrencyCode,
): {
	currencyCode: SalaryCurrencyCode
	currencyMinorScale: number
} {
	if (settings) {
		const normalized = normalizeSalarySettings(settings)
		return {
			currencyCode: normalized.currencyCode,
			currencyMinorScale: normalized.currencyMinorScale,
		}
	}
	const code = isSalaryCurrencyCode(uiCurrencyPreference)
		? uiCurrencyPreference
		: 'RUB'
	return {
		currencyCode: code,
		currencyMinorScale: salaryCurrencyMinorScale(code),
	}
}

/** Seed new salary drafts from the explicit UI currency preference. */
export function defaultSalarySettingsForCurrency (
	currencyCode: SalaryCurrencyCode,
	now: Date = new Date(),
): SalarySettings {
	return withSalaryCurrency(defaultSalarySettings(now), currencyCode, now)
}

/** True when any rate field is non-zero (currency change needs confirmation). */
export function salaryHasMonetaryRates (settings: SalarySettings | null): boolean {
	if (!settings) {
		return false
	}
	return (
		settings.hourlyRateMinor > 0 ||
		settings.shiftRateMinor > 0 ||
		settings.overtimeHourlyRateMinor > 0
	)
}

export function isSalaryMode (value: unknown): value is SalaryMode {
	return value === 'hourly' || value === 'shift'
}

/** True when stored settings look structurally valid (new fields optional). */
export function isSalarySettings (value: unknown): value is SalarySettings {
	if (!value || typeof value !== 'object') {
		return false
	}
	const record = value as Partial<SalarySettings>
	const currencyOk =
		record.currencyCode === undefined ||
		isSalaryCurrencyCode(record.currencyCode)
	const scaleOk =
		record.currencyMinorScale === undefined ||
		isNonNegativeInt(record.currencyMinorScale)
	if (!currencyOk || !scaleOk) {
		return false
	}
	const baseOk =
		typeof record.enabled === 'boolean' &&
		isSalaryMode(record.mode) &&
		isNonNegativeInt(record.hourlyRateMinor) &&
		isNonNegativeInt(record.shiftRateMinor) &&
		typeof record.nightBonusEnabled === 'boolean' &&
		isNonNegativeInt(record.nightBonusBps) &&
		typeof record.overtimeEnabled === 'boolean' &&
		isNonNegativeInt(record.overtimeMultiplierHundredths) &&
		isNonNegativeInt(record.overtimeHourlyRateMinor) &&
		isNonNegativeInt(record.extraShiftMultiplierHundredths) &&
		typeof record.createdAt === 'string' &&
		typeof record.updatedAt === 'string' &&
		(record.profileId === undefined ||
			record.profileId === null ||
			typeof record.profileId === 'string')
	return baseOk
}

/**
 * Feature is on only when the user opted in and entered a rate for the
 * active mode. Disabled / empty settings must not show `0` as earnings.
 */
export function isSalaryEnabled (
	settings: SalarySettings | null,
): settings is SalarySettings {
	if (!settings || !settings.enabled) {
		return false
	}
	if (settings.mode === 'hourly') {
		return settings.hourlyRateMinor > 0
	}
	return settings.shiftRateMinor > 0
}

function emptySlice (): DayPaySlice {
	return {
		scheduledMinutes: 0,
		unpaidBreakMinutes: 0,
		regularMinutes: 0,
		regularShifts: 0,
		paidDayMinutes: 0,
		nightMinutes: 0,
		nightShifts: 0,
		weekendMinutes: 0,
		weekendShifts: 0,
		holidayMinutes: 0,
		holidayShifts: 0,
		overtimeMinutes: 0,
		extraMinutes: 0,
		extraShifts: 0,
	}
}

/**
 * Resolve unpaid break minutes for one effective day.
 * Priority: explicit shift.breakMinutes from override-built shift when
 * settings defaults are unused; else shift-type map; else salary default;
 * else legacy shift.breakMinutes.
 */
export function resolveUnpaidBreakMinutes (
	day: EffectiveDay,
	settings: SalarySettings,
): number {
	const shift = day.shift
	const typeId = shift.id
	const mapped = settings.shiftTypeBreakMinutes[typeId]
	if (typeof mapped === 'number' && mapped >= 0) {
		return mapped
	}
	if (settings.defaultUnpaidBreakMinutes > 0) {
		return settings.defaultUnpaidBreakMinutes
	}
	return Math.max(0, shift.breakMinutes || 0)
}

/**
 * Night kind for pay (legacy mode): overtime uses the cycle/base shift.
 * Extra / custom overrides are not auto-classified as night.
 */
function isNightPayShift (day: EffectiveDay): boolean {
	const type = day.override?.type
	if (type === 'extraShift' || type === 'custom') {
		return false
	}
	if (type === 'overtime') {
		return day.baseShift.kind === 'night'
	}
	return day.shift.kind === 'night'
}

function classifyCategoryPremium (input: {
	date: string
	paidMinutes: number
	isNightShift: boolean
	settings: SalarySettings
}): Pick<
	DayPaySlice,
	| 'nightMinutes'
	| 'nightShifts'
	| 'weekendMinutes'
	| 'weekendShifts'
	| 'holidayMinutes'
	| 'holidayShifts'
	| 'paidDayMinutes'
> {
	const {
		date,
		paidMinutes,
		isNightShift,
		settings,
	} = input
	const result = {
		nightMinutes: 0,
		nightShifts: 0,
		weekendMinutes: 0,
		weekendShifts: 0,
		holidayMinutes: 0,
		holidayShifts: 0,
		paidDayMinutes: paidMinutes,
	}
	if (paidMinutes <= 0) {
		return result
	}
	// Mutual exclusion: night > holiday > weekend.
	if (settings.nightBonusEnabled && isNightShift) {
		result.nightMinutes = paidMinutes
		result.nightShifts = 1
		result.paidDayMinutes = 0
		return result
	}
	if (
		settings.holidayPremiumEnabled &&
		isHolidayCivilDate(date, settings.holidayDates)
	) {
		result.holidayMinutes = paidMinutes
		result.holidayShifts = 1
		result.paidDayMinutes = 0
		return result
	}
	if (settings.weekendPremiumEnabled && isWeekendCivilDate(date)) {
		result.weekendMinutes = paidMinutes
		result.weekendShifts = 1
		result.paidDayMinutes = 0
		return result
	}
	return result
}

function paidMinutesForTimedShift (
	day: EffectiveDay,
	settings: SalarySettings,
	timedShift: { startTime: string; endTime: string; breakMinutes: number },
): {
	scheduledMinutes: number
	unpaidBreakMinutes: number
	paidMinutes: number
	paidDayMinutes: number
	nightMinutes: number
} {
	const scheduledMinutes = shiftDurationMinutes(
		timedShift.startTime,
		timedShift.endTime,
	)
	const unpaidBreakMinutes = Math.min(
		resolveUnpaidBreakMinutes(
			{
				...day,
				shift: { ...day.shift, ...timedShift },
			},
			settings,
		),
		scheduledMinutes,
	)

	if (settings.nightPayMode === 'interval') {
		const split = splitScheduledNightDayMinutes({
			startTime: timedShift.startTime,
			endTime: timedShift.endTime,
			nightStart: settings.nightIntervalStart,
			nightEnd: settings.nightIntervalEnd,
		})
		const allocated = allocateUnpaidBreak({
			dayMinutes: split.dayMinutes,
			nightMinutes: split.nightMinutes,
			unpaidBreakMinutes,
			policy: settings.breakAllocation,
		})
		return {
			scheduledMinutes,
			unpaidBreakMinutes: allocated.unpaidBreakMinutes,
			paidMinutes: allocated.paidDayMinutes + allocated.paidNightMinutes,
			paidDayMinutes: allocated.paidDayMinutes,
			nightMinutes: allocated.paidNightMinutes,
		}
	}

	// Legacy whole-shift path — paid minutes match workDurationMinutes.
	const paidMinutes = Math.max(0, scheduledMinutes - unpaidBreakMinutes)
	const night = isNightPayShift(day)
	return {
		scheduledMinutes,
		unpaidBreakMinutes,
		paidMinutes,
		paidDayMinutes: night ? 0 : paidMinutes,
		nightMinutes: night ? paidMinutes : 0,
	}
}

/**
 * Apply night / holiday / weekend buckets for one paid shift.
 *
 * Interpretation (Checkpoint B):
 * - Precedence night > holiday > weekend is mutual exclusion of *enabled*
 *   eligible categories. A disabled night premium must not suppress a lower
 *   eligible holiday/weekend premium.
 * - Fixed per-shift mode: at most one category premium per shift (shift counts).
 * - Hourly + interval mode: per paid minute — night minutes take night when
 *   enabled; remaining day minutes may take holiday/weekend.
 */
function applyCategoryPremiums (
	slice: DayPaySlice,
	day: EffectiveDay,
	timed: {
		paidMinutes: number
		paidDayMinutes: number
		nightMinutes: number
	},
	normalized: SalarySettings,
): void {
	const nightKind = isNightPayShift(day)

	if (normalized.nightPayMode === 'interval') {
		// Always report actual paid night overlap — independent of premium win.
		slice.nightMinutes = timed.nightMinutes

		if (normalized.mode === 'shift') {
			// Fixed pay: eligibility from overlap only (never fall back to kind).
			const cats = classifyCategoryPremium({
				date: day.date,
				paidMinutes: timed.paidMinutes,
				isNightShift: timed.nightMinutes > 0,
				settings: normalized,
			})
			slice.nightShifts = cats.nightShifts
			slice.weekendMinutes = cats.weekendMinutes
			slice.weekendShifts = cats.weekendShifts
			slice.holidayMinutes = cats.holidayMinutes
			slice.holidayShifts = cats.holidayShifts
			slice.paidDayMinutes = cats.paidDayMinutes
			// Keep slice.nightMinutes as actual overlap (do not copy cats).
			return
		}

		// Hourly interval: night premium on overlap minutes when enabled.
		if (normalized.nightBonusEnabled && timed.nightMinutes > 0) {
			slice.nightShifts = 1
			const rest = classifyCategoryPremium({
				date: day.date,
				paidMinutes: timed.paidDayMinutes,
				isNightShift: false,
				settings: normalized,
			})
			slice.weekendMinutes = rest.weekendMinutes
			slice.weekendShifts = rest.weekendShifts
			slice.holidayMinutes = rest.holidayMinutes
			slice.holidayShifts = rest.holidayShifts
			slice.paidDayMinutes = rest.paidDayMinutes
			return
		}

		// Night premium disabled / zero overlap — lower premiums may apply.
		const cats = classifyCategoryPremium({
			date: day.date,
			paidMinutes: timed.paidMinutes,
			isNightShift: false,
			settings: normalized,
		})
		slice.nightShifts = cats.nightShifts
		slice.weekendMinutes = cats.weekendMinutes
		slice.weekendShifts = cats.weekendShifts
		slice.holidayMinutes = cats.holidayMinutes
		slice.holidayShifts = cats.holidayShifts
		slice.paidDayMinutes = cats.paidDayMinutes
		return
	}

	// whole_shift_kind: enabled night wins; disabled night must not suppress
	// lower eligible holiday/weekend premiums. Night-kind minutes remain
	// visible for paid-night hour display even when the night premium is off.
	if (nightKind && normalized.nightBonusEnabled) {
		const cats = classifyCategoryPremium({
			date: day.date,
			paidMinutes: timed.paidMinutes,
			isNightShift: true,
			settings: normalized,
		})
		Object.assign(slice, cats)
		return
	}
	const cats = classifyCategoryPremium({
		date: day.date,
		paidMinutes: timed.paidMinutes,
		isNightShift: false,
		settings: normalized,
	})
	Object.assign(slice, cats)
	if (nightKind) {
		slice.nightMinutes = timed.paidMinutes
		slice.nightShifts = 1
	}
}

/**
 * Split one effective day into unpaid / regular / extra / overtime slices.
 * Vacation, sick and day-off overrides are unpaid here on purpose.
 */
export function salarySliceForDay (
	day: EffectiveDay,
	settings: SalarySettings = defaultSalarySettings(),
): DayPaySlice {
	const slice = emptySlice()
	const normalized = normalizeSalarySettings(settings)
	const type = day.override?.type
	if (
		type === 'vacation' ||
		type === 'sick' ||
		type === 'dayOff' ||
		type === 'off'
	) {
		return slice
	}

	if (type === 'extraShift' && isEffectiveWorkDay(day)) {
		const start = day.shift.startTime
		const end = day.shift.endTime
		if (!start || !end) {
			return slice
		}
		const timed = paidMinutesForTimedShift(day, normalized, {
			startTime: start,
			endTime: end,
			breakMinutes: day.shift.breakMinutes,
		})
		slice.scheduledMinutes = timed.scheduledMinutes
		slice.unpaidBreakMinutes = timed.unpaidBreakMinutes
		slice.extraMinutes = timed.paidMinutes
		slice.extraShifts = 1
		return slice
	}

	if (type === 'overtime') {
		const overtimeMinutes = day.override?.overtimeMinutes ?? 0
		const baseIsWork = isWorkShift(day.baseShift)
		slice.overtimeMinutes = overtimeMinutes
		if (
			baseIsWork &&
			day.baseShift.startTime &&
			day.baseShift.endTime
		) {
			const timed = paidMinutesForTimedShift(
				{ ...day, shift: day.baseShift },
				normalized,
				{
					startTime: day.baseShift.startTime,
					endTime: day.baseShift.endTime,
					breakMinutes: day.baseShift.breakMinutes,
				},
			)
			slice.scheduledMinutes = timed.scheduledMinutes
			slice.unpaidBreakMinutes = timed.unpaidBreakMinutes
			slice.regularMinutes = timed.paidMinutes
			slice.regularShifts = 1
			applyCategoryPremiums(slice, day, timed, normalized)
		}
		return slice
	}

	if (!isEffectiveWorkDay(day)) {
		return slice
	}

	const start = day.shift.startTime
	const end = day.shift.endTime
	if (!start || !end) {
		return slice
	}

	const timed = paidMinutesForTimedShift(day, normalized, {
		startTime: start,
		endTime: end,
		breakMinutes: day.shift.breakMinutes,
	})
	slice.scheduledMinutes = timed.scheduledMinutes
	slice.unpaidBreakMinutes = timed.unpaidBreakMinutes
	slice.regularMinutes = timed.paidMinutes
	slice.regularShifts = 1
	applyCategoryPremiums(slice, day, timed, normalized)
	return slice
}

function payOvertime (
	settings: SalarySettings,
	overtimeMinutes: number,
): number {
	if (!settings.overtimeEnabled || overtimeMinutes <= 0) {
		return 0
	}
	const rateMinor =
		settings.mode === 'hourly'
			? settings.hourlyRateMinor
			: settings.overtimeHourlyRateMinor
	if (rateMinor <= 0) {
		return 0
	}
	return applyMultiplier(
		payForMinutes(overtimeMinutes, rateMinor),
		settings.overtimeMultiplierHundredths,
	)
}

function payNightBonus (
	settings: SalarySettings,
	nightBasePayMinor: number,
): number {
	if (!settings.nightBonusEnabled || nightBasePayMinor <= 0) {
		return 0
	}
	return applyBps(nightBasePayMinor, settings.nightBonusBps)
}

function payCategoryPremium (
	enabled: boolean,
	bps: number,
	basePayMinor: number,
): number {
	if (!enabled || basePayMinor <= 0 || bps <= 0) {
		return 0
	}
	return applyBps(basePayMinor, bps)
}

/**
 * Aggregate estimated pay from `startDate` through `endDate` inclusive.
 * UI must not recompute money — only format these integer totals.
 */
export function computeSalaryForPeriod (
	schedule: WorkSchedule,
	overrides: DayOverrideMap,
	settings: SalarySettings,
	startDate: string,
	endDate: string,
): SalaryTotals {
	const totals = emptySalaryTotals()
	const normalized = normalizeSalarySettings(settings)
	const range = clampCivilRange(startDate, endDate)
	if (!range || !isSalaryEnabled(normalized)) {
		return totals
	}

	const lastIndex = calendarDaysBetween(range.startDate, range.endDate)
	for (let offset = 0; offset <= lastIndex; offset += 1) {
		const date = addCalendarDays(range.startDate, offset)
		const day = getEffectiveDay(schedule, date, overrides)
		const slice = salarySliceForDay(day, normalized)
		totals.scheduledMinutes += slice.scheduledMinutes
		totals.unpaidBreakMinutes += slice.unpaidBreakMinutes
		totals.regularMinutes += slice.regularMinutes
		totals.regularShifts += slice.regularShifts
		totals.paidDayMinutes += slice.paidDayMinutes
		totals.nightMinutes += slice.nightMinutes
		totals.nightShifts += slice.nightShifts
		totals.weekendMinutes += slice.weekendMinutes
		totals.weekendShifts += slice.weekendShifts
		totals.holidayMinutes += slice.holidayMinutes
		totals.holidayShifts += slice.holidayShifts
		totals.overtimeMinutes += slice.overtimeMinutes
		totals.extraShiftMinutes += slice.extraMinutes
		totals.extraShifts += slice.extraShifts
	}

	if (normalized.mode === 'hourly') {
		totals.regularPayMinor = payForMinutes(
			totals.regularMinutes,
			normalized.hourlyRateMinor,
		)
		totals.nightBonusMinor = payNightBonus(
			normalized,
			payForMinutes(totals.nightMinutes, normalized.hourlyRateMinor),
		)
		totals.weekendPremiumMinor = payCategoryPremium(
			normalized.weekendPremiumEnabled,
			normalized.weekendPremiumBps,
			payForMinutes(totals.weekendMinutes, normalized.hourlyRateMinor),
		)
		totals.holidayPremiumMinor = payCategoryPremium(
			normalized.holidayPremiumEnabled,
			normalized.holidayPremiumBps,
			payForMinutes(totals.holidayMinutes, normalized.hourlyRateMinor),
		)
		totals.extraShiftPayMinor = applyMultiplier(
			payForMinutes(
				totals.extraShiftMinutes,
				normalized.hourlyRateMinor,
			),
			normalized.extraShiftMultiplierHundredths,
		)
	} else {
		// Fixed per-shift: unpaid breaks do not reduce the agreed shift payment.
		totals.regularPayMinor =
			totals.regularShifts * normalized.shiftRateMinor
		totals.nightBonusMinor = payNightBonus(
			normalized,
			totals.nightShifts * normalized.shiftRateMinor,
		)
		totals.weekendPremiumMinor = payCategoryPremium(
			normalized.weekendPremiumEnabled,
			normalized.weekendPremiumBps,
			totals.weekendShifts * normalized.shiftRateMinor,
		)
		totals.holidayPremiumMinor = payCategoryPremium(
			normalized.holidayPremiumEnabled,
			normalized.holidayPremiumBps,
			totals.holidayShifts * normalized.shiftRateMinor,
		)
		totals.extraShiftPayMinor = applyMultiplier(
			totals.extraShifts * normalized.shiftRateMinor,
			normalized.extraShiftMultiplierHundredths,
		)
	}

	totals.overtimePayMinor = payOvertime(normalized, totals.overtimeMinutes)
	totals.totalPayMinor =
		totals.regularPayMinor +
		totals.nightBonusMinor +
		totals.weekendPremiumMinor +
		totals.holidayPremiumMinor +
		totals.overtimePayMinor +
		totals.extraShiftPayMinor
	return totals
}

const PREVIEW_SHIFT_MINUTES = 12 * 60

/** Short settings preview for a 12-hour sample shift. */
export function formatSalaryPreview (settings: SalarySettings): string[] {
	const normalized = normalizeSalarySettings(settings)
	const lines: string[] = []
	if (normalized.mode === 'hourly' && normalized.hourlyRateMinor > 0) {
		const paid = Math.max(
			0,
			PREVIEW_SHIFT_MINUTES - normalized.defaultUnpaidBreakMinutes,
		)
		const base = payForMinutes(paid, normalized.hourlyRateMinor)
		lines.push(
			`При ставке ${formatRublesFromMinor(normalized.hourlyRateMinor)}/ч ` +
				`смена 12 ч ≈ ${formatRublesFromMinor(base)}`,
		)
		if (normalized.nightBonusEnabled && normalized.nightBonusBps > 0) {
			const night = base + applyBps(base, normalized.nightBonusBps)
			lines.push(`Ночная 12 ч ≈ ${formatRublesFromMinor(night)}`)
		}
		return lines
	}
	if (normalized.mode === 'shift' && normalized.shiftRateMinor > 0) {
		lines.push(
			`Смена ≈ ${formatRublesFromMinor(normalized.shiftRateMinor)}`,
		)
		if (normalized.nightBonusEnabled && normalized.nightBonusBps > 0) {
			const night =
				normalized.shiftRateMinor +
				applyBps(normalized.shiftRateMinor, normalized.nightBonusBps)
			lines.push(`Ночная смена ≈ ${formatRublesFromMinor(night)}`)
		}
	}
	return lines
}

/** Test helper — mirrors legacy workDurationMinutes when settings are default. */
export function legacyCompatiblePaidMinutes (day: EffectiveDay): number {
	return workDurationMinutes(day.shift)
}
