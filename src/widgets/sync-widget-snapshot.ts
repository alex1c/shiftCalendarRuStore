/**
 * Persist / clear the native widget snapshot through the mutation gate.
 */

import type { ScheduleProfile } from '@/src/domain/profiles'
import type { AppLocale } from '@/src/i18n/locale'
import {
	getLocalDataClearGeneration,
	isLocalDataGenerationCurrent,
	isLocalDataWipeInProgress,
	runLocalDataWrite,
} from '@/src/privacy/local-data-mutation-gate'
import {
	clearWidgetSnapshot,
	isAndroidWidgetSupported,
	requestWidgetUpdateAll,
	writeWidgetSnapshot,
} from '@/modules/shift-calendar-widget'

import {
	buildWidgetSnapshot,
	serializeWidgetSnapshot,
} from './build-snapshot'

export type SyncWidgetSnapshotArgs = {
	profiles: ScheduleProfile[]
	activeProfileId: string | null
	locale: AppLocale
	weekStartsOn: 0 | 1
	use24HourClock?: boolean
}

export type WipeWidgetSnapshotResult = {
	ok: boolean
	error?: string
}

/**
 * Rebuild snapshot from live profiles and push to native storage.
 * No-ops on non-Android. Respects the wipe gate and generation.
 */
export async function syncWidgetSnapshot (
	args: SyncWidgetSnapshotArgs,
): Promise<{ ok: boolean }> {
	if (!isAndroidWidgetSupported) {
		return { ok: true }
	}
	if (isLocalDataWipeInProgress()) {
		return { ok: false }
	}

	const generation = getLocalDataClearGeneration()
	const snapshot = buildWidgetSnapshot({
		profiles: args.profiles,
		activeProfileId: args.activeProfileId,
		locale: args.locale,
		weekStartsOn: args.weekStartsOn,
		use24HourClock: args.use24HourClock ?? true,
	})
	const json = serializeWidgetSnapshot(snapshot)

	const result = await runLocalDataWrite(async () => {
		if (!isLocalDataGenerationCurrent(generation)) {
			return
		}
		await writeWidgetSnapshot(json)
	})

	return { ok: result.ok }
}

/**
 * Wipe native snapshot during complete local data deletion.
 * Must run inside the wipe epoch (after beginLocalDataWipe).
 * Native exceptions and explicit failures are propagated — never swallowed.
 */
export async function wipeWidgetSnapshotForDeletion (): Promise<WipeWidgetSnapshotResult> {
	if (!isAndroidWidgetSupported) {
		return { ok: true }
	}
	try {
		await clearWidgetSnapshot()
		await requestWidgetUpdateAll()
		return { ok: true }
	} catch (error) {
		return {
			ok: false,
			error:
				error instanceof Error
					? error.message
					: 'widget_snapshot_clear_failed',
		}
	}
}

/**
 * Delayed-write regression helper — used by tests to simulate a stale
 * snapshot write that must not resurrect deleted schedule data.
 */
export async function writeWidgetSnapshotIfGenerationCurrent (
	json: string,
	generation: number,
): Promise<boolean> {
	if (!isLocalDataGenerationCurrent(generation)) {
		return false
	}
	if (isLocalDataWipeInProgress()) {
		return false
	}
	const result = await runLocalDataWrite(async () => {
		if (!isLocalDataGenerationCurrent(generation)) {
			return
		}
		await writeWidgetSnapshot(json)
	})
	return result.ok
}
