/**
 * Orchestrates atomic restore + notification reschedule under the wipe gate.
 * UI calls this after the user confirms a validated preview.
 *
 * Persistence, provider reload, and reminder rebuild must share one wipe
 * generation. A delayed multiSet that finishes after wipe begins must not
 * cause React state or reminders to revive deleted data.
 */

import {
	BACKUP_ERROR_MESSAGES,
	prepareRestoredAppState,
	type BackupPayload,
	type BackupResult,
	type RestoredAppState,
} from '@/src/domain'
import { rescheduleShiftNotifications } from '@/src/notifications'
import {
	getLocalDataClearGeneration,
	isLocalDataGenerationCurrent,
	isLocalDataWipeInProgress,
	runLocalDataReschedule,
	runLocalDataWrite,
} from '@/src/privacy/local-data-mutation-gate'
import { replaceAppDataFromBackup } from '@/src/storage'

export type ApplyBackupRestoreResult = BackupResult<RestoredAppState>

export type ApplyBackupRestoreDeps = {
	replaceAppData?: typeof replaceAppDataFromBackup
	reschedule?: typeof rescheduleShiftNotifications
}

type PauseHook = (() => Promise<void>) | null

let pauseBeforePersist: PauseHook = null

/**
 * Test hook — pause inside the gated write, before storage multiSet, so a
 * concurrent wipe can begin and drain this restore.
 */
export function setRestorePauseBeforePersistForTests (hook: PauseHook): void {
	pauseBeforePersist = hook
}

/** Clear restore test hooks between Jest cases. */
export function resetRestoreWipeHooksForTests (): void {
	pauseBeforePersist = null
}

function restoreFailed (): ApplyBackupRestoreResult {
	return {
		ok: false,
		code: 'restore_failed',
		message: BACKUP_ERROR_MESSAGES.restore_failed,
	}
}

/**
 * Write the validated backup atomically, then rebuild shift reminders
 * from the restored primary profile / notification settings.
 *
 * Returns restore_failed when a wipe is active, the generation changes
 * mid-flight, or native persistence throws. Does not nest wipe bookkeeping
 * inside the user write gate.
 */
export async function applyBackupRestore (
	backup: BackupPayload,
	deps: ApplyBackupRestoreDeps = {},
): Promise<ApplyBackupRestoreResult> {
	const replace = deps.replaceAppData ?? replaceAppDataFromBackup
	const reschedule = deps.reschedule ?? rescheduleShiftNotifications

	if (isLocalDataWipeInProgress()) {
		return restoreFailed()
	}

	try {
		const state = prepareRestoredAppState(backup)
		// Capture the generation that owns this restore attempt. Persistence,
		// reschedule, and the caller's reloadAfterRestore must all match it.
		const generation = getLocalDataClearGeneration()

		const writeResult = await runLocalDataWrite(async () => {
			if (pauseBeforePersist) {
				await pauseBeforePersist()
			}
			// Wipe may have begun during the pause — refuse before multiSet
			// when possible. Drain still waits for this callback to finish.
			if (!isLocalDataGenerationCurrent(generation)) {
				return null
			}
			await replace(state)
			return state
		})

		if (!writeResult.ok || writeResult.value == null) {
			return restoreFailed()
		}
		if (!isLocalDataGenerationCurrent(generation)) {
			return restoreFailed()
		}

		const rescheduleResult = await runLocalDataReschedule(async () => {
			if (!isLocalDataGenerationCurrent(generation)) {
				return null
			}
			await reschedule({
				profiles: state.profiles,
				settings: state.notificationSettings,
			})
			return true
		})

		if (!rescheduleResult.ok || rescheduleResult.value == null) {
			return restoreFailed()
		}
		if (!isLocalDataGenerationCurrent(generation)) {
			return restoreFailed()
		}

		return { ok: true, value: state }
	} catch (error) {
		console.warn('[backup] restore failed', error)
		return restoreFailed()
	}
}
