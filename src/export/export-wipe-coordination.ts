/**
 * Export ↔ wipe coordination helpers.
 *
 * Production exports write into an app-owned cache subdirectory so wipe can
 * delete them authoritatively. Legacy root-cache filenames are still scrubbed.
 * Native capture / print temps (including external-cache view-shot files) are
 * tracked in an ownership registry until removal is verified.
 *
 * Exports register through `runLocalDataExport` and carry a *source-data*
 * wipe-generation epoch through share handoff — never a fresh mint for
 * retained stale models.
 */

import AsyncStorage from '@react-native-async-storage/async-storage'
import { Directory, File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'

import {
	getLocalDataClearGeneration,
	isLocalDataGenerationCurrent,
	isLocalDataWipeInProgress,
	registerWipeBeginListener,
	runLocalDataExport,
} from '@/src/privacy/local-data-mutation-gate'

export const EXPORT_ABORTED_WIPE = 'EXPORT_ABORTED_WIPE'

/** App-owned subdirectory under the OS cache root. */
export const EXPORT_CACHE_DIR_NAME = 'shift-calendar-exports'

/** Persisted ownership of native temps outside the owned export dir. */
export const EXPORT_OWNED_URIS_STORAGE_KEY =
	'@shiftcalendar/export-owned-uris-v1'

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
let pauseBeforeSharePrefs: PauseHook = null

/** In-memory owned absolute URIs (native temps + published targets). */
const ownedExportUris = new Set<string>()

/** Bumped on wipe begin so open previews cannot recapture stale data. */
let exportPreviewSession = 0
const previewSessionListeners = new Set<() => void>()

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

/**
 * Test-only: pause during PDF preference loading after availability,
 * before the final pre-shareAsync epoch assert.
 */
export function setExportPauseBeforeSharePrefsForTests (
	hook: PauseHook,
): void {
	pauseBeforeSharePrefs = hook
}

export function resetExportWipeHooksForTests (): void {
	pauseBeforePublish = null
	pauseBeforeShareAvailable = null
	pauseBeforeSharePrefs = null
}

/** Capture the wipe generation that owns live application schedule data. */
export function captureExportEpoch (): number {
	return getLocalDataClearGeneration()
}

/** Stamp provenance for a new export source built from live data. */
export function stampExportSourceEpoch (): number {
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

/** Alias used at service entry for source-data provenance. */
export function assertExportSourceCurrent (epoch: number): void {
	assertExportEpochCurrent(epoch)
}

/**
 * Resolve the epoch that owns an export. Explicit source provenance wins;
 * never refresh a missing/stale source by minting a new live generation.
 */
export function resolveExportEpoch (sourceEpoch: number): number {
	assertExportSourceCurrent(sourceEpoch)
	return sourceEpoch
}

/** Current preview session — bumped when local-data wipe begins. */
export function getExportPreviewSession (): number {
	return exportPreviewSession
}

export function subscribeExportPreviewSession (
	listener: () => void,
): () => void {
	previewSessionListeners.add(listener)
	return () => {
		previewSessionListeners.delete(listener)
	}
}

export function resetExportPreviewSessionForTests (): void {
	exportPreviewSession = 0
	previewSessionListeners.clear()
}

registerWipeBeginListener(() => {
	exportPreviewSession += 1
	for (const listener of previewSessionListeners) {
		listener()
	}
})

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

async function persistOwnedUriRegistry (): Promise<void> {
	const uris = [...ownedExportUris]
	await AsyncStorage.setItem(
		EXPORT_OWNED_URIS_STORAGE_KEY,
		JSON.stringify(uris),
	)
}

/**
 * Load persisted ownership URIs into memory (process-restart recovery).
 * Safe to call multiple times.
 */
export async function hydrateOwnedExportUrisFromStorage (): Promise<void> {
	try {
		const raw = await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY)
		if (!raw) {
			return
		}
		const parsed = JSON.parse(raw) as unknown
		if (!Array.isArray(parsed)) {
			return
		}
		for (const item of parsed) {
			if (typeof item === 'string' && item.length > 0) {
				ownedExportUris.add(item)
			}
		}
	} catch {
		// Corrupt registry — wipe path still clears the storage key later.
	}
}

let ownedUriHydrated = false

/** Register an app-owned export / native-temp URI until removal is verified. */
export async function registerOwnedExportUri (uri: string): Promise<void> {
	if (!uri) {
		return
	}
	if (!ownedUriHydrated) {
		await hydrateOwnedExportUrisFromStorage()
		ownedUriHydrated = true
	}
	ownedExportUris.add(uri)
	await persistOwnedUriRegistry()
}

/**
 * Drop a URI from the registry only after the file is confirmed absent.
 * Returns false when the file still exists (ownership retained).
 */
export async function unregisterOwnedExportUriIfAbsent (
	uri: string,
): Promise<boolean> {
	try {
		const file = new File(uri)
		if (file.exists) {
			return false
		}
	} catch {
		// Unreadable path — keep ownership so wipe can retry.
		return false
	}
	ownedExportUris.delete(uri)
	await persistOwnedUriRegistry()
	return true
}

/** Snapshot of currently tracked owned URIs (tests / diagnostics). */
export function listOwnedExportUrisForTests (): string[] {
	return [...ownedExportUris]
}

export function resetOwnedExportUrisForTests (): void {
	ownedExportUris.clear()
	ownedUriHydrated = false
}

/**
 * Best-effort delete of a single URI. Keeps registry entry when the file
 * remains so wipe / retry can finish the job.
 */
export async function deleteOwnedExportUri (uri: string): Promise<{
	ok: boolean
	error?: string
}> {
	try {
		deleteFileEntry(new File(uri))
	} catch (error) {
		return {
			ok: false,
			error:
				error instanceof Error
					? error.message
					: 'owned_uri_delete_failed',
		}
	}
	const gone = await unregisterOwnedExportUriIfAbsent(uri)
	if (!gone) {
		return { ok: false, error: 'owned_uri_still_present' }
	}
	return { ok: true }
}

/** Delete a single export file if it still exists (abort / failure cleanup). */
export function deleteExportFileIfPresent (uri: string): void {
	try {
		deleteFileEntry(new File(uri))
	} catch {
		// Best-effort cleanup of a single aborted artifact.
	}
}

/**
 * Remove app-owned calendar export artifacts.
 * 1) Clears the dedicated export directory (authoritative).
 * 2) Scrubs legacy production filenames from the cache root.
 * 3) Deletes every registered owned URI (internal or external cache).
 * Missing directories / already-absent files are success.
 * Ownership metadata is cleared only after registered files are gone.
 */
export async function clearAppOwnedExportCacheFiles (): Promise<{
	ok: boolean
	removed: number
	error?: string
}> {
	let removed = 0
	try {
		await hydrateOwnedExportUrisFromStorage()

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
					ownedExportUris.delete(entry.uri)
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
					ownedExportUris.delete(entry.uri)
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

		// Registered native temps may live outside Paths.cache (external).
		for (const uri of [...ownedExportUris]) {
			try {
				const file = new File(uri)
				if (file.exists) {
					file.delete()
					removed += 1
				}
				if (file.exists) {
					return {
						ok: false,
						removed,
						error: 'owned_uri_still_present',
					}
				}
				ownedExportUris.delete(uri)
			} catch (error) {
				return {
					ok: false,
					removed,
					error:
						error instanceof Error
							? error.message
							: 'owned_uri_delete_failed',
				}
			}
		}

		await AsyncStorage.setItem(
			EXPORT_OWNED_URIS_STORAGE_KEY,
			JSON.stringify([]),
		)
		ownedExportUris.clear()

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
	sourceEpoch?: number,
): Promise<T> {
	const generation = sourceEpoch ?? getLocalDataClearGeneration()
	assertExportSourceCurrent(generation)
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

export type GuardedSharePrepareResult = {
	/** Arguments forwarded to shareAsync after the final epoch assert. */
	uri: string
	options: Record<string, unknown>
}

/**
 * Gate a share handoff through availability + optional async prepare
 * (e.g. preference loading), then assert the original epoch immediately
 * before `shareAsync`. No await may sit between that assert and handoff.
 */
export async function runGuardedShareHandoff (
	exportEpoch: number,
	prepare: () => Promise<GuardedSharePrepareResult>,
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

	if (pauseBeforeSharePrefs) {
		await pauseBeforeSharePrefs()
		assertExportEpochCurrent(exportEpoch)
	}

	const prepared = await prepare()
	// Final validity check — must be the last await boundary before handoff.
	assertExportEpochCurrent(exportEpoch)
	await Sharing.shareAsync(prepared.uri, prepared.options)
	assertExportEpochCurrent(exportEpoch)
}

/**
 * Publish a native temp into the owned export directory.
 * Registers source immediately; cleans up on failure; never drops ownership
 * while the private file still exists.
 */
export async function publishOwnedExportFile (input: {
	sourceUri: string
	fileName: string
	/** Optional native release for view-shot temps. */
	releaseNative?: (uri: string) => void
}): Promise<{ uri: string; fileName: string }> {
	const { sourceUri, fileName, releaseNative } = input
	await registerOwnedExportUri(sourceUri)

	const target = resolveExportTargetFile(fileName)
	try {
		if (target.exists) {
			target.delete()
		}
		const source = new File(sourceUri)
		await source.move(target)
	} catch (error) {
		try {
			releaseNative?.(sourceUri)
		} catch {
			// releaseCapture is best-effort.
		}
		deleteExportFileIfPresent(sourceUri)
		const stillThere = new File(sourceUri).exists
		if (!stillThere) {
			await unregisterOwnedExportUriIfAbsent(sourceUri)
		}
		throw error instanceof Error
			? error
			: new Error('export_publish_move_failed')
	}

	await registerOwnedExportUri(target.uri)
	// Source should be gone after a successful move.
	await unregisterOwnedExportUriIfAbsent(sourceUri)
	try {
		releaseNative?.(sourceUri)
	} catch {
		// Already moved / absent.
	}
	return { uri: target.uri, fileName }
}
