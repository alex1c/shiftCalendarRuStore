/**
 * Refresh Android channel display name and reschedule reminder copy
 * after a UI language change. Timing/preferences stay unchanged.
 */

import type { AppLocale } from '@/src/i18n'
import { translate } from '@/src/i18n'
import {
	ensureShiftReminderChannel,
	SHIFT_REMINDERS_CHANNEL_ID,
} from './NotificationService'

/**
 * Update channel metadata for the active locale.
 * Full reminder body rewrite is handled when AppBootstrap reschedules
 * after settings/profile loads — here we keep the channel name in sync.
 */
export async function refreshNotificationsForLocale (
	locale: AppLocale,
): Promise<void> {
	try {
		await ensureShiftReminderChannel({
			name: translate(locale, 'notifications.channelName'),
			description: translate(locale, 'notifications.channelDesc'),
		})
	} catch (error) {
		console.warn(
			`[notifications] channel refresh failed for ${SHIFT_REMINDERS_CHANNEL_ID}`,
			error,
		)
	}
}
