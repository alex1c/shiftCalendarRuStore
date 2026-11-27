/**
 * Display labels for built-in shift type IDs.
 * Custom / user-authored names are never auto-translated.
 */

import type { ShiftType } from '@/src/types'
import {
	SHIFT_TYPE_DAY_ID,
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
	return localizedShiftName(shift, locale)
}
