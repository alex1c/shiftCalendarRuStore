/**
 * Export ↔ wipe coordination helpers.
 *
 * Invariants (Phase 5.9):
 * - Native URI ownership is taken immediately when a native operation returns,
 *   before any provenance assert / early return.
 * - Ownership registration never rejects solely because the export epoch is stale.
 * - Registry hydration distinguishes absent / loaded / unreadable / malformed.
 * - Ownership metadata is cleared only after artifacts are verified absent.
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

import { EXPORT_ABORTED_WIPE as SOURCE_ABORT } from './export-source-context'

export const EXPORT_ABORTED_WIPE = SOURCE_ABORT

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

/** view-shot temp prefix (RNViewShotModule.TEMP_FILE_PREFIX). */
const VIEW_SHOT_TEMP_PREFIX = 'ReactNative-snapshot-image'

/** expo-print output directory name under app cache. */
const PRINT_TEMP_DIR_NAME = 'Print'

type PauseHook = (() => Promise<void>) | null

let pauseBeforePublish: PauseHook = null
let pauseBeforeShareAvailable: PauseHook = null
let pauseBeforeSharePrefs: PauseHook = null
let pauseAfterNativeCapture: PauseHook = null
let pauseAfterNativePrint: PauseHook = null

/** In-memory owned absolute URIs (native temps + published targets). */
const ownedExportUris = new Set<string>()

/**
 * Extra discovery roots beyond Paths.cache (e.g. Android external cache).
 * Production seeds known sibling roots; tests inject external-cache.
 */
let nativeDiscoveryRoots: string[] = []

/** Bumped on wipe begin so open previews cannot recapture stale data. */
let exportPreviewSession = 0
const previewSessionListeners = new Set<() => void>()

let ownedUriHydrated = false
let lastHydrationStatus:
	| 'absent'
	| 'loaded'
	| 'unreadable'
	| 'malformed'
	| 'pending' = 'pending'

export type OwnedUriHydrationResult =
	| { status: 'absent' }
	| { status: 'loaded'; uris: string[] }
	| { status: 'unreadable'; error: string }
	| { status: 'malformed'; error: string }

export function setExportPauseBeforePublishForTests (
	hook: PauseHook,
): void {
	pauseBeforePublish = hook
}

export function setExportPauseBeforeShareAvailableForTests (
	hook: PauseHook,
): void {
	pauseBeforeShareAvailable = hook
}

export function setExportPauseBeforeSharePrefsForTests (
	hook: PauseHook,
): void {
	pauseBeforeSharePrefs = hook
}

/** Pause after captureRef returns, before ownership/assert (tests). */
export function setExportPauseAfterNativeCaptureForTests (
	hook: PauseHook,
): void {
	pauseAfterNativeCapture = hook
}

/** Pause after printToFileAsync returns, before ownership/assert (tests). */
export function setExportPauseAfterNativePrintForTests (
	hook: PauseHook,
): void {
	pauseAfterNativePrint = hook
}

export function resetExportWipeHooksForTests (): void {
	pauseBeforePublish = null
	pauseBeforeShareAvailable = null
	pauseBeforeSharePrefs = null
	pauseAfterNativeCapture = null
	pauseAfterNativePrint = null
}

export async function runExportPauseAfterNativeCaptureForTests (): Promise<void> {
	if (pauseAfterNativeCapture) {
		await pauseAfterNativeCapture()
	}
}

export async function runExportPauseAfterNativePrintForTests (): Promise<void> {
	if (pauseAfterNativePrint) {
		await pauseAfterNativePrint()
	}
}

/** @deprecated Prefer acquireExportSourceContext — kept for epoch reads. */
export function captureExportEpoch (): number {
	return getLocalDataClearGeneration()
}

/** @deprecated Prefer acquireExportSourceContext. */
export function stampExportSourceEpoch (): number {
	return getLocalDataClearGeneration()
}

export function isExportEpochCurrent (epoch: number): boolean {
	return isLocalDataGenerationCurrent(epoch)
}

export function assertExportEpochCurrent (epoch: number): void {
	if (isLocalDataWipeInProgress() || !isExportEpochCurrent(epoch)) {
		throw new Error(EXPORT_ABORTED_WIPE)
	}
}

export function assertExportSourceCurrent (epoch: number): void {
	assertExportEpochCurrent(epoch)
}

/**
 * Resolve a required source epoch. Missing/non-finite values fail closed —
 * there is no live-generation fallback.
 */
export function resolveExportEpoch (sourceEpoch: number): number {
	if (typeof sourceEpoch !== 'number' || !Number.isFinite(sourceEpoch)) {
		throw new Error('EXPORT_SOURCE_PROVENANCE_REQUIRED')
	}
	assertExportSourceCurrent(sourceEpoch)
	return sourceEpoch
}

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

export function getExportCacheDirectory (): Directory {
	return new Directory(Paths.cache, EXPORT_CACHE_DIR_NAME)
}

export function resolveExportTargetFile (fileName: string): File {
	const dir = getExportCacheDirectory()
	if (!dir.exists) {
		dir.create()
	}
	return new File(dir, fileName)
}

/**
 * Configure additional native temp discovery roots (external cache, etc.).
 * Does not replace Paths.cache / Paths.cache/Print scanning.
 */
export function setNativeExportDiscoveryRoots (roots: string[]): void {
	nativeDiscoveryRoots = [...roots]
}

export function setNativeExportDiscoveryRootsForTests (
	roots: string[],
): void {
	setNativeExportDiscoveryRoots(roots)
}

function isLegacyRootExportName (name: string): boolean {
	return LEGACY_ROOT_EXPORT_PATTERNS.some((pattern) => pattern.test(name))
}

function isViewShotTempName (name: string): boolean {
	return name.startsWith(VIEW_SHOT_TEMP_PREFIX)
}

function isPrintTempName (name: string): boolean {
	return /\.pdf$/i.test(name)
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
 * Load persisted ownership URIs. Distinguishes absent / loaded /
 * unreadable / malformed — never treats corrupt data as an empty registry.
 */
export async function hydrateOwnedExportUrisFromStorage (): Promise<OwnedUriHydrationResult> {
	try {
		const raw = await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY)
		if (raw == null || raw === '') {
			lastHydrationStatus = 'absent'
			ownedUriHydrated = true
			return { status: 'absent' }
		}
		let parsed: unknown
		try {
			parsed = JSON.parse(raw)
		} catch (error) {
			lastHydrationStatus = 'malformed'
			ownedUriHydrated = true
			return {
				status: 'malformed',
				error:
					error instanceof Error
						? error.message
						: 'owned_uri_registry_json_invalid',
			}
		}
		if (!Array.isArray(parsed)) {
			lastHydrationStatus = 'malformed'
			ownedUriHydrated = true
			return {
				status: 'malformed',
				error: 'owned_uri_registry_not_array',
			}
		}
		const uris: string[] = []
		for (const item of parsed) {
			if (typeof item !== 'string' || item.length === 0) {
				lastHydrationStatus = 'malformed'
				ownedUriHydrated = true
				return {
					status: 'malformed',
					error: 'owned_uri_registry_entry_invalid',
				}
			}
			uris.push(item)
			ownedExportUris.add(item)
		}
		lastHydrationStatus = 'loaded'
		ownedUriHydrated = true
		return { status: 'loaded', uris }
	} catch (error) {
		lastHydrationStatus = 'unreadable'
		ownedUriHydrated = true
		return {
			status: 'unreadable',
			error:
				error instanceof Error
					? error.message
					: 'owned_uri_registry_unreadable',
		}
	}
}

export function getLastOwnedUriHydrationStatusForTests (): string {
	return lastHydrationStatus
}

/**
 * Take cleanup ownership of a native URI.
 * Safe during wipe — never rejects because the originating export epoch
 * is stale. Persists immediately so process death cannot lose the handle.
 */
export async function takeNativeExportOwnership (uri: string): Promise<void> {
	if (!uri) {
		return
	}
	if (!ownedUriHydrated) {
		const hydration = await hydrateOwnedExportUrisFromStorage()
		if (
			hydration.status === 'unreadable' ||
			hydration.status === 'malformed'
		) {
			// Still register the new URI in memory + attempt persist; wipe
			// will fail closed on hydration until registry is repaired.
			ownedExportUris.add(uri)
			try {
				await persistOwnedUriRegistry()
			} catch {
				// Persist may fail if storage is broken — keep memory entry.
			}
			return
		}
	}
	ownedExportUris.add(uri)
	await persistOwnedUriRegistry()
}

/** @deprecated Prefer takeNativeExportOwnership for native results. */
export async function registerOwnedExportUri (uri: string): Promise<void> {
	await takeNativeExportOwnership(uri)
}

export async function unregisterOwnedExportUriIfAbsent (
	uri: string,
): Promise<boolean> {
	try {
		const file = new File(uri)
		if (file.exists) {
			return false
		}
	} catch {
		return false
	}
	ownedExportUris.delete(uri)
	await persistOwnedUriRegistry()
	return true
}

export function listOwnedExportUrisForTests (): string[] {
	return [...ownedExportUris]
}

export function resetOwnedExportUrisForTests (): void {
	ownedExportUris.clear()
	ownedUriHydrated = false
	lastHydrationStatus = 'pending'
	// Discovery roots are configured separately for the suite — do not clear.
}

/**
 * Discover native export temps that may have been created before JS
 * registration (process kill between native write and ownership take).
 * Only matches known view-shot / Print patterns — never wipes arbitrary cache.
 */
export function discoverNativeExportTempUris (): string[] {
	const found = new Set<string>()

	const roots: (string | Directory)[] = [
		Paths.cache,
		...nativeDiscoveryRoots,
	]

	for (const root of roots) {
		try {
			const dir =
				typeof root === 'string' ? new Directory(root) : root
			if (!dir.exists) {
				continue
			}
			for (const entry of dir.list()) {
				if (entry instanceof File) {
					if (isViewShotTempName(entry.name)) {
						found.add(entry.uri)
					}
				}
			}

			// Always scan the Print subdirectory (expo-print output).
			const printDir = new Directory(dir, PRINT_TEMP_DIR_NAME)
			if (printDir.exists) {
				for (const printEntry of printDir.list()) {
					if (
						printEntry instanceof File &&
						isPrintTempName(printEntry.name)
					) {
						found.add(printEntry.uri)
					}
				}
			}
		} catch {
			// Discovery best-effort per root; wipe still has registry.
		}
	}

	return [...found]
}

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

export function deleteExportFileIfPresent (uri: string): void {
	try {
		deleteFileEntry(new File(uri))
	} catch {
		// Best-effort.
	}
}

/**
 * Authoritative export artifact wipe.
 * Clears owned dir, legacy prefixes, registered URIs, and discovered native
 * temps. Ownership metadata is preserved on any failure.
 */
export async function clearAppOwnedExportCacheFiles (): Promise<{
	ok: boolean
	removed: number
	error?: string
}> {
	let removed = 0
	try {
		const hydration = await hydrateOwnedExportUrisFromStorage()

		// Merge durable native discovery (covers pre-registration crash).
		for (const uri of discoverNativeExportTempUris()) {
			ownedExportUris.add(uri)
		}

		if (
			hydration.status === 'unreadable' ||
			hydration.status === 'malformed'
		) {
			// Fail closed unless discovery + known dirs prove nothing remains
			// AND we could not trust the registry — still attempt cleanup of
			// everything we can see, but do not clear metadata, and fail if
			// any owned/discovered file remains or registry stays corrupt.
			const cleanup = await scrubAllKnownExportArtifacts()
			removed = cleanup.removed
			if (!cleanup.ok) {
				return {
					ok: false,
					removed,
					error: cleanup.error ?? hydration.error,
				}
			}
			// Artifacts gone, but registry unreadable/malformed — preserve
			// metadata and fail so retry can repair / re-read.
			return {
				ok: false,
				removed,
				error:
					hydration.status === 'malformed'
						? 'owned_uri_registry_malformed'
						: 'owned_uri_registry_unreadable',
			}
		}

		const cleanup = await scrubAllKnownExportArtifacts()
		removed = cleanup.removed
		if (!cleanup.ok) {
			return cleanup
		}

		// Only clear ownership metadata after verified absence.
		await AsyncStorage.setItem(
			EXPORT_OWNED_URIS_STORAGE_KEY,
			JSON.stringify([]),
		)
		ownedExportUris.clear()
		lastHydrationStatus = 'absent'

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

async function scrubAllKnownExportArtifacts (): Promise<{
	ok: boolean
	removed: number
	error?: string
}> {
	let removed = 0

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
				if (entry.exists) {
					return {
						ok: false,
						removed,
						error: 'export_cache_still_present',
					}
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
				if (entry.exists) {
					return {
						ok: false,
						removed,
						error: 'export_legacy_still_present',
					}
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

	// Final discovery pass — anything still matching native patterns fails wipe.
	for (const uri of discoverNativeExportTempUris()) {
		try {
			const file = new File(uri)
			if (file.exists) {
				file.delete()
				removed += 1
			}
			if (file.exists) {
				ownedExportUris.add(uri)
				return {
					ok: false,
					removed,
					error: 'native_temp_still_present',
				}
			}
		} catch (error) {
			ownedExportUris.add(uri)
			return {
				ok: false,
				removed,
				error:
					error instanceof Error
						? error.message
						: 'native_temp_delete_failed',
			}
		}
	}

	return { ok: true, removed }
}

export async function runGuardedExport<T> (
	operation: () => Promise<T>,
	cleanupOnAbort?: (value: T) => void,
	sourceEpoch?: number,
): Promise<T> {
	if (typeof sourceEpoch !== 'number' || !Number.isFinite(sourceEpoch)) {
		throw new Error('EXPORT_SOURCE_PROVENANCE_REQUIRED')
	}
	const generation = sourceEpoch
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
	uri: string
	options: Record<string, unknown>
}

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
	assertExportEpochCurrent(exportEpoch)
	await Sharing.shareAsync(prepared.uri, prepared.options)
	assertExportEpochCurrent(exportEpoch)
}

/**
 * Publish a native temp into the owned export directory.
 * Caller must already have taken ownership of `sourceUri`.
 */
export async function publishOwnedExportFile (input: {
	sourceUri: string
	fileName: string
	releaseNative?: (uri: string) => void
}): Promise<{ uri: string; fileName: string }> {
	const { sourceUri, fileName, releaseNative } = input
	// Ownership must already exist; reinforce for durability.
	await takeNativeExportOwnership(sourceUri)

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
			// best-effort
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

	await takeNativeExportOwnership(target.uri)
	await unregisterOwnedExportUriIfAbsent(sourceUri)
	try {
		releaseNative?.(sourceUri)
	} catch {
		// already moved
	}
	return { uri: target.uri, fileName }
}
