/**
 * Single entry that rebuilds pending shift reminders.
 *
 * Algorithm: cancel our pending notifications, compute the pure 30-day
 * plan for the primary profile, skip past triggers, then schedule.
 * UI must call this after a save — never from render.
 *
 * Coordinated with the local-data wipe gate: in-flight rebuilds are drained
 * before final cancellation, and epoch checks abort mid-pipeline work.
 *
 * Reboot: Expo local notifications are not guaranteed to survive a
 * device restart without a native boot receiver. The next app launch
 * re-runs this function when reminders are enabled and permission is
 * granted. Do not treat reboot restore as a Phase 9 guarantee.
 */

import {
	buildNotificationPlan,
	defaultNotificationSettings,
	type NotificationSettings,
	type ScheduleProfile,
	type ShiftNotificationPlanItem,
} from '@/src/domain'
import type { AppLocale } from '@/src/i18n'
import { resolveLocaleFromPreference } from '@/src/i18n/device-locale'
import { localizeNotificationPlanSafe } from '@/src/i18n/localize-notifications'
import { readUiPreferences } from '@/src/i18n/preferences'
import {
	getLocalDataClearGeneration,
	getReschedulePipelineEpoch,
	isLocalDataGenerationCurrent,
	isLocalDataWipeInProgress,
	runLocalDataReschedule,
} from '@/src/privacy/local-data-mutation-gate'
import {
	cancelShiftReminderNotifications,
	configureNotificationHandling,
	getNotificationPermissionStatus,
	scheduleShiftReminderPlan,
} from './NotificationService'
import { refreshNotificationsForLocale } from './locale-refresh'

export type RescheduleShiftNotificationsInput = {
	profiles: readonly ScheduleProfile[]
	settings: NotificationSettings | null
	now?: Date
	locale?: AppLocale
}

let rescheduleChain: Promise<ShiftNotificationPlanItem[]> = Promise.resolve([])

async function runReschedule (
	input: RescheduleShiftNotificationsInput,
): Promise<ShiftNotificationPlanItem[]> {
	configureNotificationHandling()
	const settings =
		input.settings ?? defaultNotificationSettings(input.now ?? new Date())
	const generation = getLocalDataClearGeneration()
	const pipelineEpoch = getReschedulePipelineEpoch()

	const stillCurrent = (): boolean =>
		isLocalDataGenerationCurrent(generation) &&
		pipelineEpoch === getReschedulePipelineEpoch() &&
		!isLocalDataWipeInProgress()

	try {
		await cancelShiftReminderNotifications()
		if (!stillCurrent()) {
			return []
		}
		if (!settings.enabled) {
			return []
		}
		const permission = await getNotificationPermissionStatus()
		if (!stillCurrent()) {
			return []
		}
		if (permission !== 'granted') {
			return []
		}
		const prefs = await readUiPreferences()
		if (!stillCurrent()) {
			return []
		}
		const locale =
			input.locale ?? resolveLocaleFromPreference(prefs.locale)
		await refreshNotificationsForLocale(locale)
		if (!stillCurrent()) {
			return []
		}
		const plan = localizeNotificationPlanSafe(
			buildNotificationPlan({
				profiles: input.profiles,
				settings,
				now: input.now ?? new Date(),
			}),
			locale,
		)
		await scheduleShiftReminderPlan(plan, { generation })
		if (!stillCurrent()) {
			return []
		}
		return plan
	} catch (error) {
		console.warn('[notifications] reschedule failed', error)
		return []
	}
}

/**
 * Cancel + rebuild pending shift reminders. Errors are swallowed so a
 * native API failure cannot crash app launch or a schedule save.
 * Concurrent calls are serialized to avoid duplicate schedules.
 */
export function rescheduleShiftNotifications (
	input: RescheduleShiftNotificationsInput,
): Promise<ShiftNotificationPlanItem[]> {
	const pipelineEpoch = getReschedulePipelineEpoch()
	const next = rescheduleChain.then(
		async () => {
			if (
				pipelineEpoch !== getReschedulePipelineEpoch() ||
				isLocalDataWipeInProgress()
			) {
				return []
			}
			const result = await runLocalDataReschedule(() => runReschedule(input))
			return result.ok ? result.value : []
		},
		async () => {
			if (
				pipelineEpoch !== getReschedulePipelineEpoch() ||
				isLocalDataWipeInProgress()
			) {
				return []
			}
			const result = await runLocalDataReschedule(() => runReschedule(input))
			return result.ok ? result.value : []
		},
	)
	rescheduleChain = next.then(
		(value) => value,
		() => [] as ShiftNotificationPlanItem[],
	)
	return next
}

/** Test helper — reset the serialized chain between Jest cases. */
export function resetRescheduleChainForTests (): void {
	rescheduleChain = Promise.resolve([])
}
