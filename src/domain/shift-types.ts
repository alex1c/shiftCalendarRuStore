/**
 * Default / built-in shift templates.
 * Letters are the primary distinguisher; colors are secondary.
 * `custom` kind is used by user-defined shifts from the cycle builder.
 */

import type { ShiftType } from '@/src/types'

export const SHIFT_TYPE_DAY_ID = 'day'
export const SHIFT_TYPE_NIGHT_ID = 'night'
export const SHIFT_TYPE_OFF_ID = 'off'
export const SHIFT_TYPE_MORNING_ID = 'morning'
export const SHIFT_TYPE_AFTERNOON_ID = 'afternoon'
export const SHIFT_TYPE_DUTY24_ID = 'duty24'

/** Classic day / night / off trio used by legacy Russian presets. */
export const DEFAULT_SHIFT_TYPES: ShiftType[] = [
	{
		id: SHIFT_TYPE_DAY_ID,
		name: 'Дневная',
		shortName: 'Д',
		kind: 'day',
		startTime: '08:00',
		endTime: '20:00',
		breakMinutes: 0,
		color: 'day',
	},
	{
		id: SHIFT_TYPE_NIGHT_ID,
		name: 'Ночная',
		shortName: 'Н',
		kind: 'night',
		startTime: '20:00',
		endTime: '08:00',
		breakMinutes: 0,
		color: 'night',
	},
	{
		id: SHIFT_TYPE_OFF_ID,
		name: 'Выходной',
		shortName: 'В',
		kind: 'off',
		startTime: null,
		endTime: null,
		breakMinutes: 0,
		color: 'off',
	},
]

/** Extra built-ins for international / continental / 24h templates. */
export const EXTENDED_SHIFT_TYPES: ShiftType[] = [
	{
		id: SHIFT_TYPE_MORNING_ID,
		name: 'Утренняя',
		shortName: 'У',
		kind: 'day',
		startTime: '06:00',
		endTime: '14:00',
		breakMinutes: 0,
		color: 'morning',
	},
	{
		id: SHIFT_TYPE_AFTERNOON_ID,
		name: 'Дневная (2-я)',
		shortName: 'А',
		kind: 'custom',
		startTime: '14:00',
		endTime: '22:00',
		breakMinutes: 0,
		color: 'evening',
	},
	{
		id: SHIFT_TYPE_DUTY24_ID,
		name: 'Сутки',
		shortName: 'С',
		kind: 'day',
		// Equal start/end ⇒ 24h in shiftDurationMinutes.
		startTime: '08:00',
		endTime: '08:00',
		breakMinutes: 0,
		color: 'day',
	},
]

/** All built-in shift types the resolver may look up. */
export const BUILTIN_SHIFT_TYPES: ShiftType[] = [
	...DEFAULT_SHIFT_TYPES,
	...EXTENDED_SHIFT_TYPES,
]

const SHIFT_TYPE_BY_ID = new Map(
	BUILTIN_SHIFT_TYPES.map((shift) => [shift.id, shift]),
)

/** Look up a built-in shift type by id. */
export function getDefaultShiftType (id: string): ShiftType | undefined {
	return SHIFT_TYPE_BY_ID.get(id)
}

/** Require a built-in shift type — throws if the catalog is incomplete. */
export function requireDefaultShiftType (id: string): ShiftType {
	const shift = getDefaultShiftType(id)
	if (!shift) {
		throw new Error(`Unknown default shift type: ${id}`)
	}
	return shift
}

/**
 * Resolve shift types for a cycle: used built-ins only, stable order.
 * Keeps schedules lean while remaining editable.
 */
export function resolveShiftTypesForCycle (
	cycle: readonly string[],
): ShiftType[] {
	const seen = new Set<string>()
	const result: ShiftType[] = []
	for (const id of cycle) {
		if (seen.has(id)) {
			continue
		}
		seen.add(id)
		const shift = getDefaultShiftType(id)
		if (!shift) {
			throw new Error(`Unknown shift type id in cycle: ${id}`)
		}
		result.push({ ...shift })
	}
	return result
}

/**
 * Continental 2-2-3 advertises an 8-hour morning/afternoon/night rota.
 * Legacy global night remains 20:00–08:00; only Continental copies get
 * 22:00–06:00. Does not rewrite persisted user schedules.
 */
export function applyContinentalNightHours (
	shiftTypes: readonly ShiftType[],
): ShiftType[] {
	return shiftTypes.map((shift) => {
		if (shift.id !== SHIFT_TYPE_NIGHT_ID) {
			return { ...shift }
		}
		return {
			...shift,
			startTime: '22:00',
			endTime: '06:00',
		}
	})
}
