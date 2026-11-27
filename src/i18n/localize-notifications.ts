/**
 * Rebuild reminder title/body with the active UI locale.
 * Keys and trigger times stay identical — only display copy changes.
 */

import type {
	ShiftNotificationPlanItem,
	UpcomingShiftPreview,
} from '@/src/domain'
import { formatDayMonth } from './format'
import type { AppLocale } from './locale'
import { translate } from './translate'

function extractClock (text: string): string {
	const match = /(\d{2}:\d{2})/.exec(text)
	return match?.[1] ?? ''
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
		const isExtra = /доп|extra|zusatz|dodatk|ekstra|tambahan/i.test(
			item.body,
		)
		const shiftLabel = isExtra
			? translate(locale, 'override.extraShift')
			: translate(locale, 'shift.dayTitle')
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
