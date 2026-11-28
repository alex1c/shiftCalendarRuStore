/**
 * Rebuild reminder title/body with the active UI locale.
 * Keys and trigger times stay identical — only display copy changes.
 * Shift labels use semantic type ids; custom names stay verbatim.
 */

import type {
	ShiftNotificationPlanItem,
	UpcomingShiftPreview,
} from '@/src/domain'
import {
	SHIFT_TYPE_DAY_ID,
	SHIFT_TYPE_NIGHT_ID,
} from '@/src/domain/shift-types'
import { formatDayMonth } from './format'
import type { AppLocale } from './locale'
import { localizedShiftTitle } from './shift-labels'
import { translate } from './translate'

function extractClock (text: string): string {
	const match = /(\d{2}:\d{2})/.exec(text)
	return match?.[1] ?? ''
}

function localizeShiftLabel (
	item: ShiftNotificationPlanItem,
	locale: AppLocale,
): string {
	if (item.data.isExtra) {
		return translate(locale, 'override.extraShift')
	}
	const id = item.data.shiftTypeId
	if (id === SHIFT_TYPE_DAY_ID || id === SHIFT_TYPE_NIGHT_ID) {
		return localizedShiftTitle(
			{
				id,
				name: item.data.shiftName,
				kind: item.data.shiftKind as 'day' | 'night' | 'off' | 'custom',
			},
			locale,
		)
	}
	// Custom / evening / morning user labels stay as authored.
	return item.data.shiftName || translate(locale, 'notifications.upcoming')
}

/**
 * Apply locale to an already-built notification plan.
 * Trigger times and deterministic keys are preserved to prevent duplicates.
 */
export function localizeNotificationPlanSafe (
	plan: readonly ShiftNotificationPlanItem[],
	locale: AppLocale,
): ShiftNotificationPlanItem[] {
	return plan.map((item) => {
		const when = formatDayMonth(item.data.date, locale)
		const startTime = extractClock(item.body)
		const shiftLabel = localizeShiftLabel(item, locale)
		return {
			...item,
			title: translate(locale, 'notifications.reminderTitle', { when }),
			body: translate(locale, 'notifications.reminderBody', {
				shift: shiftLabel,
				time: startTime,
			}),
		}
	})
}

export function localizeUpcomingPreview (
	preview: UpcomingShiftPreview | null,
	locale: AppLocale,
): UpcomingShiftPreview | null {
	if (!preview) {
		return null
	}
	return {
		...preview,
		shiftLine: `${formatDayMonth(preview.shiftDate, locale)}, ${preview.shiftStartTime}`,
		reminderLines: preview.reminderLines.map((line) => {
			const time = extractClock(line)
			return translate(locale, 'notifications.reminderBody', {
				shift: translate(locale, 'notifications.upcoming'),
				time,
			})
		}),
	}
}
