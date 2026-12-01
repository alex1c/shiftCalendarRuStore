/**
 * Export ↔ wipe coordination helpers.
 *
 * Production exports write into an app-owned cache subdirectory so wipe can
 * delete them authoritatively. Legacy root-cache filenames are still scrubbed.
 * Exports register through `runLocalDataExport` and carry a wipe-generation
 * epoch through share handoff.
 */

import { Directory, File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'

import {
	getLocalDataClearGeneration,
	isLocalDataGenerationCurrent,
	isLocalDataWipeInProgress,
	runLocalDataExport,
} from '@/src/privacy/local-data-mutation-gate'

export const EXPORT_ABORTED_WIPE = 'EXPORT_ABORTED_WIPE'

/** App-owned subdirectory under the OS cache root. */
export const EXPORT_CACHE_DIR_NAME = 'shift-calendar-exports'

/**
 * Legacy / production filename patterns that may live at the cache root
 * from earlier builds (before the dedicated export directory).
 */
const LEGACY_ROOT_EXPORT_PATTERNS: RegExp[] = [
	/^moi_grafik_smen_/i,
	/^shift_schedule_/i,
	/^calendar_/i,
	/^grafik_/i,
	/^print\.pdf$/i,
	/^reactnative.*\.(png|jpg|jpeg)$/i,
]

type PauseHook = (() => Promise<void>) | null

let pauseBeforePublish: PauseHook = null
let pauseBeforeShareAvailable: PauseHook = null

/**
 * Test-only: pause export after work is done but before the result is
 * published / returned, so a wipe can complete in between.
 */
export function setExportPauseBeforePublishForTests (
	hook: PauseHook,
): void {
	pauseBeforePublish = hook
}

/**
 * Test-only: pause inside share* after the wipe-epoch pre-check, before
 * `isAvailableAsync` resolves — reproduces stale share handoff.
 */
export function setExportPauseBeforeShareAvailableForTests (
	hook: PauseHook,
): void {
	pauseBeforeShareAvailable = hook
}

export function resetExportWipeHooksForTests (): void {
	pauseBeforePublish = null
	pauseBeforeShareAvailable = null
}

/** Capture the wipe generation that owns a given export artifact. */
export function captureExportEpoch (): number {
	return getLocalDataClearGeneration()
}

/** True when the export epoch is still live (no wipe since capture). */
export function isExportEpochCurrent (epoch: number): boolean {
	return isLocalDataGenerationCurrent(epoch)
}

export function assertExportEpochCurrent (epoch: number): void {
	if (isLocalDataWipeInProgress() || !isExportEpochCurrent(epoch)) {
		throw new Error(EXPORT_ABORTED_WIPE)
	}
}

/** Resolve / create the authoritative export directory. */
export function getExportCacheDirectory (): Directory {
	return new Directory(Paths.cache, EXPORT_CACHE_DIR_NAME)
}

/**
 * Resolve a file inside the app-owned export directory.
 * Creates the directory when missing.
 */
export function resolveExportTargetFile (fileName: string): File {
	const dir = getExportCacheDirectory()
	if (!dir.exists) {
		dir.create()
	}
	return new File(dir, fileName)
}

function isLegacyRootExportName (name: string): boolean {
	return LEGACY_ROOT_EXPORT_PATTERNS.some((pattern) => pattern.test(name))
}

function deleteFileEntry (entry: File): void {
	if (entry.exists) {
		entry.delete()
	}
}

/**
 * Remove app-owned calendar export artifacts.
 * 1) Clears the dedicated export directory (authoritative).
 * 2) Scrubs legacy production filenames from the cache root.
 * Missing directories / already-absent files are success.
 */
export function clearAppOwnedExportCacheFiles (): {
	ok: boolean
	removed: number
	error?: string
} {
	let removed = 0
	try {
		const exportDir = getExportCacheDirectory()
		if (exportDir.exists) {
			for (const entry of exportDir.list()) {
				if (!(entry instanceof File)) {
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
		}

		const cacheRoot = new Directory(Paths.cache)
		if (cacheRoot.exists) {
			for (const entry of cacheRoot.list()) {
				if (!(entry instanceof File)) {
					continue
				}
				if (!isLegacyRootExportName(entry.name)) {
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
								: 'export_legacy_delete_failed',
					}
				}
			}
		}

		return { ok: true, removed }
	} catch (error) {
		return {
			ok: false,
			removed,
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

/**
 * Gate a share handoff through availability + the external share call.
 * Epoch is re-checked after every async boundary and immediately before
 * `shareAsync` so a wipe that lands during `isAvailableAsync` cannot
 * hand off a deleted export.
 */
export async function runGuardedShareHandoff (
	exportEpoch: number,
	share: () => Promise<void>,
): Promise<void> {
	assertExportEpochCurrent(exportEpoch)
	if (pauseBeforeShareAvailable) {
		await pauseBeforeShareAvailable()
	}
	assertExportEpochCurrent(exportEpoch)

	const available = await Sharing.isAvailableAsync()
	assertExportEpochCurrent(exportEpoch)
	if (!available) {
		throw new Error('SHARE_UNAVAILABLE')
	}

	await share()
	assertExportEpochCurrent(exportEpoch)
}

/** Delete a single export file if it still exists (abort / failure cleanup). */
export function deleteExportFileIfPresent (uri: string): void {
	try {
		deleteFileEntry(new File(uri))
	} catch {
		// Best-effort cleanup of a single aborted artifact.
	}
}
