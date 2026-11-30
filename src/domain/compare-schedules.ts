/**
 * Schedule comparison — pure civil-day analysis over two profiles.
 *
 * Uses getEffectiveDay only; does not duplicate cycle math.
 * Results are schedule-day comparisons, not minute-level free-time overlap.
 * Overnight / extended shifts may cross civil-day boundaries — OFF on a
 * civil day does not guarantee the person is free the entire calendar day.
 */

import { addCalendarDays, calendarDaysBetween, daysInMonth, formatCalendarDate } from './dates'
import { isWorkShift } from './duration'
import {
	getEffectiveDay,
	isEffectiveWorkDay,
	type EffectiveDay,
} from './overrides'
import type { ScheduleProfile } from './profiles'
import type {
	DayOverride,
	DayOverrideMap,
	ShiftType,
	WorkSchedule,
} from '@/src/types'

/** Inclusive future search window for “next common off” helpers. */
export const COMPARE_FUTURE_SEARCH_DAYS = 366

/** Documented semantics version for portable first-calc.com reuse. */
export const COMPARE_SCHEDULES_CONTRACT_VERSION = 1 as const

export type ProfileDayClass =
	| 'work'
	| 'scheduled_off'
	| 'vacation'
	| 'sick'

/**
 * Locale-independent day outcome for two profiles on one civil date.
 * `both_scheduled_off` excludes sick leave (not recreational availability).
 */
export type CompareDayCategory =
	| 'both_scheduled_off'
	| 'both_work'
	| 'only_first_works'
	| 'only_second_works'
	| 'mixed_nonwork'

export type CompareProfileSlice = {
	profileId: string
	profileName: string
	dayClass: ProfileDayClass
	effective: EffectiveDay
	/** True when the effective shift spans midnight (overnight / 24h). */
	crossesMidnight: boolean
}

export type CompareDayResult = {
	date: string
	category: CompareDayCategory
	first: CompareProfileSlice
	second: CompareProfileSlice
	/**
	 * Schedule-day flag: both recreational / vacation offs.
	 * Not a claim of simultaneous free time across the full civil day.
	 */
	isCommonScheduledOff: boolean
}

export type CompareMonthStats = {
	year: number
	month: number
	commonScheduledDaysOff: number
	bothWork: number
	onlyFirstWorks: number
	onlySecondWorks: number
	mixedNonwork: number
	/** ISO dates in the month that are common scheduled offs. */
	commonScheduledOffDates: string[]
}

export type CommonOffBlock = {
	startDate: string
	endDate: string
	dayCount: number
}

export type CompareForwardOutlook = {
	/** First common scheduled-off day on/after `fromDate` within the horizon. */
	nextCommonScheduledOff: string | null
	/** Next streak of ≥2 consecutive common scheduled offs within the horizon. */
	nextCommonOffBlock: CommonOffBlock | null
	horizonEndDate: string
	searchDays: number
}

type ProfileRef = Pick<ScheduleProfile, 'id' | 'name' | 'schedule' | 'overrides'>

function shiftCrossesMidnight (shift: ShiftType): boolean {
	// Equal start/end (duty24) or end before start (night) ⇒ spans midnight.
	if (!isWorkShift(shift) || !shift.startTime || !shift.endTime) {
		return false
	}
	const [sh, sm] = shift.startTime.split(':').map(Number)
	const [eh, em] = shift.endTime.split(':').map(Number)
	if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) {
		return false
	}
	const start = sh * 60 + sm
	const end = eh * 60 + em
	return end <= start
}

/**
 * Classify one effective day for comparison semantics.
 * Sick is never treated as recreational scheduled off.
 */
export function classifyProfileDay (day: EffectiveDay): ProfileDayClass {
	if (isEffectiveWorkDay(day)) {
		return 'work'
	}
	const overrideType = day.override?.type
	if (overrideType === 'sick') {
		return 'sick'
	}
	if (overrideType === 'vacation') {
		return 'vacation'
	}
	return 'scheduled_off'
}

/** Recreational / planned leave on the schedule calendar (not sick). */
export function isRecreationalScheduledOff (dayClass: ProfileDayClass): boolean {
	return dayClass === 'scheduled_off' || dayClass === 'vacation'
}

export function compareDayCategory (
	first: ProfileDayClass,
	second: ProfileDayClass,
): CompareDayCategory {
	const firstWork = first === 'work'
	const secondWork = second === 'work'
	if (firstWork && secondWork) {
		return 'both_work'
	}
	if (firstWork && !secondWork) {
		return 'only_first_works'
	}
	if (!firstWork && secondWork) {
		return 'only_second_works'
	}
	if (isRecreationalScheduledOff(first) && isRecreationalScheduledOff(second)) {
		return 'both_scheduled_off'
	}
	return 'mixed_nonwork'
}

function buildSlice (profile: ProfileRef, date: string): CompareProfileSlice {
	const effective = getEffectiveDay(profile.schedule, date, profile.overrides)
	const dayClass = classifyProfileDay(effective)
	return {
		profileId: profile.id,
		profileName: profile.name,
		dayClass,
		effective,
		crossesMidnight: shiftCrossesMidnight(effective.shift),
	}
}

/** Compare two profiles on a single civil date. Read-only. */
export function compareSchedulesOnDate (
	first: ProfileRef,
	second: ProfileRef,
	date: string,
): CompareDayResult {
	const a = buildSlice(first, date)
	const b = buildSlice(second, date)
	const category = compareDayCategory(a.dayClass, b.dayClass)
	return {
		date,
		category,
		first: a,
		second: b,
		isCommonScheduledOff: category === 'both_scheduled_off',
	}
}

/** Month aggregation — civil days in `year`/`month` only. */
export function compareSchedulesInMonth (
	first: ProfileRef,
	second: ProfileRef,
	year: number,
	month: number,
): { days: CompareDayResult[]; stats: CompareMonthStats } {
	const lastDay = daysInMonth(year, month)
	const days: CompareDayResult[] = []
	const commonScheduledOffDates: string[] = []
	let bothWork = 0
	let onlyFirstWorks = 0
	let onlySecondWorks = 0
	let mixedNonwork = 0

	for (let day = 1; day <= lastDay; day += 1) {
		const date = formatCalendarDate(year, month, day)
		const result = compareSchedulesOnDate(first, second, date)
		days.push(result)
		switch (result.category) {
			case 'both_scheduled_off':
				commonScheduledOffDates.push(date)
				break
			case 'both_work':
				bothWork += 1
				break
			case 'only_first_works':
				onlyFirstWorks += 1
				break
			case 'only_second_works':
				onlySecondWorks += 1
				break
			case 'mixed_nonwork':
				mixedNonwork += 1
				break
		}
	}

	return {
		days,
		stats: {
			year,
			month,
			commonScheduledDaysOff: commonScheduledOffDates.length,
			bothWork,
			onlyFirstWorks,
			onlySecondWorks,
			mixedNonwork,
			commonScheduledOffDates,
		},
	}
}

function isCommonScheduledOffDate (
	first: ProfileRef,
	second: ProfileRef,
	date: string,
): boolean {
	return compareSchedulesOnDate(first, second, date).isCommonScheduledOff
}

/**
 * Forward outlook from `fromDate` (inclusive) for up to COMPARE_FUTURE_SEARCH_DAYS.
 */
export function findCompareForwardOutlook (
	first: ProfileRef,
	second: ProfileRef,
	fromDate: string,
	searchDays: number = COMPARE_FUTURE_SEARCH_DAYS,
): CompareForwardOutlook {
	const horizonEndDate = addCalendarDays(fromDate, searchDays)
	let nextCommonScheduledOff: string | null = null
	let nextCommonOffBlock: CommonOffBlock | null = null

	let streakStart: string | null = null
	let streakLen = 0

	const span = calendarDaysBetween(fromDate, horizonEndDate)
	for (let offset = 0; offset <= span; offset += 1) {
		const date = addCalendarDays(fromDate, offset)
		const common = isCommonScheduledOffDate(first, second, date)
		if (common) {
			if (!nextCommonScheduledOff) {
				nextCommonScheduledOff = date
			}
			if (!streakStart) {
				streakStart = date
				streakLen = 1
			} else {
				streakLen += 1
			}
			if (streakLen >= 2 && !nextCommonOffBlock) {
				nextCommonOffBlock = {
					startDate: streakStart,
					endDate: date,
					dayCount: streakLen,
				}
			} else if (nextCommonOffBlock && streakStart === nextCommonOffBlock.startDate) {
				nextCommonOffBlock = {
					startDate: streakStart,
					endDate: date,
					dayCount: streakLen,
				}
			}
		} else {
			streakStart = null
			streakLen = 0
		}
	}

	return {
		nextCommonScheduledOff,
		nextCommonOffBlock,
		horizonEndDate,
		searchDays,
	}
}

/** Override label helpers for UI — no salary fields. */
export function describeOverrideType (
	override: DayOverride | null,
): DayOverride['type'] | null {
	return override?.type ?? null
}

export type CompareSchedulesInput = {
	first: ProfileRef
	second: ProfileRef
	year: number
	month: number
	fromDate: string
}

export type CompareSchedulesBundle = {
	contractVersion: typeof COMPARE_SCHEDULES_CONTRACT_VERSION
	month: ReturnType<typeof compareSchedulesInMonth>
	outlook: CompareForwardOutlook
	/** Explicit disclaimer for consumers (incl. first-calc.com). */
	semantics: 'schedule_day_comparison'
}

export function buildCompareSchedulesBundle (
	input: CompareSchedulesInput,
): CompareSchedulesBundle {
	return {
		contractVersion: COMPARE_SCHEDULES_CONTRACT_VERSION,
		month: compareSchedulesInMonth(
			input.first,
			input.second,
			input.year,
			input.month,
		),
		outlook: findCompareForwardOutlook(
			input.first,
			input.second,
			input.fromDate,
		),
		semantics: 'schedule_day_comparison',
	}
}

/** Re-export narrow types used by portable consumers. */
export type { WorkSchedule, DayOverrideMap, EffectiveDay }
