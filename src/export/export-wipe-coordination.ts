/**
 * Export ↔ wipe coordination helpers.
 *
 * Production export functions register through `runLocalDataExport`.
 * Test hooks pause mid-operation so wipe-across-export can be proven.
 * Cache cleanup removes only app-owned calendar export artifacts.
 */

import { Directory, File, Paths } from 'expo-file-system'

import {
	getLocalDataClearGeneration,
	isLocalDataGenerationCurrent,
	runLocalDataExport,
} from '@/src/privacy/local-data-mutation-gate'

export const EXPORT_ABORTED_WIPE = 'EXPORT_ABORTED_WIPE'

/** Known filename prefixes for calendar exports in the cache directory. */
const EXPORT_FILE_PREFIXES = [
	'shift_schedule_',
	'calendar_',
	'grafik_',
] as const

type PauseHook = (() => Promise<void>) | null

let pauseBeforePublish: PauseHook = null

/**
 * Test-only: pause export after work is done but before the result is
 * published / returned, so a wipe can complete in between.
 */
export function setExportPauseBeforePublishForTests (
	hook: PauseHook,
): void {
	pauseBeforePublish = hook
}

export function resetExportWipeHooksForTests (): void {
	pauseBeforePublish = null
}

function looksLikeExportFileName (name: string): boolean {
	const lower = name.toLowerCase()
	if (
		lower.endsWith('.pdf') ||
		lower.endsWith('.png') ||
		lower.endsWith('.ics')
	) {
		return EXPORT_FILE_PREFIXES.some((prefix) => lower.startsWith(prefix))
			|| lower.startsWith('shift_')
			|| lower.includes('schedule')
	}
	return false
}

/**
 * Best-effort removal of app-owned calendar export files from cache.
 * Does not touch unrelated cache entries. Missing cache is success.
 */
export function clearAppOwnedExportCacheFiles (): {
	ok: boolean
	removed: number
	error?: string
} {
	try {
		const cache = new Directory(Paths.cache)
		if (!cache.exists) {
			return { ok: true, removed: 0 }
		}
		let removed = 0
		for (const entry of cache.list()) {
			if (!(entry instanceof File)) {
				continue
			}
			const name = entry.name
			if (!looksLikeExportFileName(name)) {
				continue
			}
			try {
				if (entry.exists) {
					entry.delete()
					removed += 1
				}
			} catch (error) {
				return {
					ok: false,
					removed,
					error:
						error instanceof Error
							? error.message
							: 'export_cache_delete_failed',
				}
			}
		}
		return { ok: true, removed }
	} catch (error) {
		return {
			ok: false,
			removed: 0,
			error:
				error instanceof Error
					? error.message
					: 'export_cache_list_failed',
		}
	}
}

/**
 * Run an export body under the wipe gate with generation checks and an
 * optional test pause before publishing the result.
 */
export async function runGuardedExport<T> (
	operation: () => Promise<T>,
	cleanupOnAbort?: (value: T) => void,
): Promise<T> {
	const generation = getLocalDataClearGeneration()
	const result = await runLocalDataExport(async () => {
		const value = await operation()
		if (pauseBeforePublish) {
			await pauseBeforePublish()
		}
		if (!isLocalDataGenerationCurrent(generation)) {
			cleanupOnAbort?.(value)
			throw new Error(EXPORT_ABORTED_WIPE)
		}
		return value
	})
	if (!result.ok) {
		throw new Error(EXPORT_ABORTED_WIPE)
	}
	return result.value
}

/** Delete a single export file if it still exists (abort / failure cleanup). */
export function deleteExportFileIfPresent (uri: string): void {
	try {
		const file = new File(uri)
		if (file.exists) {
			file.delete()
		}
	} catch {
		// Best-effort cleanup of a single aborted artifact.
	}
}
