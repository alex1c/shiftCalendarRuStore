/**
 * Display labels for built-in shift type IDs.
 * Custom / user-authored names are never auto-translated.
 */

import type { ShiftType } from '@/src/types'
import {
	SHIFT_TYPE_AFTERNOON_ID,
	SHIFT_TYPE_DAY_ID,
	SHIFT_TYPE_DUTY24_ID,
	SHIFT_TYPE_MORNING_ID,
	SHIFT_TYPE_NIGHT_ID,
	SHIFT_TYPE_OFF_ID,
} from '@/src/domain/shift-types'
import type { AppLocale } from './locale'
import { translate } from './translate'

/** Localized name for a known built-in id; otherwise the stored name. */
export function localizedShiftName (
	shift: Pick<ShiftType, 'id' | 'name' | 'kind'>,
	locale: AppLocale,
): string {
	if (shift.id === SHIFT_TYPE_DAY_ID) {
		return translate(locale, 'shift.day')
	}
	if (shift.id === SHIFT_TYPE_NIGHT_ID) {
		return translate(locale, 'shift.night')
	}
	if (shift.id === SHIFT_TYPE_OFF_ID) {
		return translate(locale, 'shift.off')
	}
	if (shift.id === SHIFT_TYPE_MORNING_ID) {
		return translate(locale, 'shift.morning')
	}
	if (shift.id === SHIFT_TYPE_AFTERNOON_ID) {
		return translate(locale, 'shift.afternoon')
	}
	if (shift.id === SHIFT_TYPE_DUTY24_ID) {
		return translate(locale, 'shift.duty24')
	}
	return shift.name
}

export function localizedShiftShortName (
	shift: Pick<ShiftType, 'id' | 'shortName'>,
	locale: AppLocale,
): string {
	if (shift.id === SHIFT_TYPE_DAY_ID) {
		return translate(locale, 'shift.dayShort')
	}
	if (shift.id === SHIFT_TYPE_NIGHT_ID) {
		return translate(locale, 'shift.nightShort')
	}
	if (shift.id === SHIFT_TYPE_OFF_ID) {
		return translate(locale, 'shift.offShort')
	}
	if (shift.id === SHIFT_TYPE_MORNING_ID) {
		return translate(locale, 'shift.morningShort')
	}
	if (shift.id === SHIFT_TYPE_AFTERNOON_ID) {
		return translate(locale, 'shift.afternoonShort')
	}
	if (shift.id === SHIFT_TYPE_DUTY24_ID) {
		return translate(locale, 'shift.duty24Short')
	}
	return shift.shortName
}

export function localizedShiftTitle (
	shift: Pick<ShiftType, 'id' | 'name' | 'kind'>,
	locale: AppLocale,
): string {
	if (shift.id === SHIFT_TYPE_DAY_ID) {
		return translate(locale, 'shift.dayTitle')
	}
	if (shift.id === SHIFT_TYPE_NIGHT_ID) {
		return translate(locale, 'shift.nightTitle')
	}
	if (shift.id === SHIFT_TYPE_MORNING_ID) {
		return translate(locale, 'shift.morningTitle')
	}
	if (shift.id === SHIFT_TYPE_AFTERNOON_ID) {
		return translate(locale, 'shift.afternoonTitle')
	}
	if (shift.id === SHIFT_TYPE_DUTY24_ID) {
		return translate(locale, 'shift.duty24Title')
	}
	return localizedShiftName(shift, locale)
}
