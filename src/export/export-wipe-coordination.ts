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
import { getAndroidExportCacheRoots } from '@/modules/export-cache-locations'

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

/** Bumped on wipe begin so open previews cannot recapture stale data. */
let exportPreviewSession = 0
const previewSessionListeners = new Set<() => void>()

type RegistryState = 'uninitialized' | 'absent' | 'loaded' | 'unreadable' | 'malformed'
let lastHydrationStatus: RegistryState = 'uninitialized'
let registryTail: Promise<void> = Promise.resolve()
let registryOperationActive = false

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

function isLegacyRootExportName (name: string): boolean {
	return LEGACY_ROOT_EXPORT_PATTERNS.some((pattern) => pattern.test(name))
}

function isViewShotTempName (name: string): boolean {
	return name.startsWith(VIEW_SHOT_TEMP_PREFIX) && /\.png$/i.test(name)
}

function isPrintTempName (name: string): boolean {
	return /\.pdf$/i.test(name)
}

function deleteFileEntry (entry: File): void {
	if (entry.exists) {
		entry.delete()
	}
}

/** One queue covers reads, registration, removal and final wipe commits. */
function withRegistryLock<T> (operation: () => Promise<T>): Promise<T> {
	const result = registryTail.then(async () => {
		registryOperationActive = true
		try { return await operation() }
		finally { registryOperationActive = false }
	})
	registryTail = result.then(() => undefined, () => undefined)
	return result
}

/** Caller holds the lock and has just read complete authoritative metadata. */
async function persistOwnedUriRegistry (): Promise<void> {
	if (!registryOperationActive || (lastHydrationStatus !== 'absent' && lastHydrationStatus !== 'loaded')) {
		throw new Error('owned_uri_registry_not_loaded')
	}
	await AsyncStorage.setItem(EXPORT_OWNED_URIS_STORAGE_KEY, JSON.stringify([...ownedExportUris]))
	lastHydrationStatus = 'loaded'
}

/** Parse the entire document before merging any entries into pending ownership. */
async function hydrateRegistryLocked (): Promise<OwnedUriHydrationResult> {
	try {
		const raw = await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY)
		if (raw == null) {
			lastHydrationStatus = 'absent'
			return { status: 'absent' }
		}
		let parsed: unknown
		try { parsed = JSON.parse(raw) }
		catch {
			lastHydrationStatus = 'malformed'
			return { status: 'malformed', error: 'owned_uri_registry_json_invalid' }
		}
		if (!Array.isArray(parsed) || parsed.some(item => typeof item !== 'string' || !item)) {
			lastHydrationStatus = 'malformed'
			return { status: 'malformed', error: 'owned_uri_registry_entries_invalid' }
		}
		const uris = parsed as string[]
		for (const uri of uris) ownedExportUris.add(uri)
		lastHydrationStatus = 'loaded'
		return { status: 'loaded', uris }
	} catch {
		lastHydrationStatus = 'unreadable'
		return { status: 'unreadable', error: 'owned_uri_registry_unreadable' }
	}
}

async function requireCompleteRegistryLocked (): Promise<void> {
	const result = await hydrateRegistryLocked()
	if (result.status === 'unreadable' || result.status === 'malformed') {
		throw new Error(`owned_uri_registry_${result.status}`)
	}
}

export function hydrateOwnedExportUrisFromStorage (): Promise<OwnedUriHydrationResult> {
	return withRegistryLock(hydrateRegistryLocked)
}

export function getLastOwnedUriHydrationStatusForTests (): string {
	return lastHydrationStatus
}

/** Reject before capture/print/write when the saved ownership list is uncertain. */
async function requireOwnershipRegistryReady (): Promise<void> {
	await withRegistryLock(requireCompleteRegistryLocked)
}

/** Own first even during wipe. Never replace unreadable metadata with this URI. */
export async function takeNativeExportOwnership (uri: string): Promise<void> {
	if (!uri) return
	// Immediate pending ownership is independent of generation and storage health.
	ownedExportUris.add(uri)
	return withRegistryLock(async () => {
		try {
			await requireCompleteRegistryLocked()
			await persistOwnedUriRegistry()
		} catch (error) {
			// An already-running native operation can return after storage fails.
			// Clean its artifact, or keep the URI for retry/native cache discovery.
			try {
				deleteFileEntry(new File(uri))
				if (!new File(uri).exists) ownedExportUris.delete(uri)
			} catch { /* Pending ownership is retained. */ }
			throw error
		}
	})
}

/** @deprecated Prefer takeNativeExportOwnership for native results. */
export async function registerOwnedExportUri (uri: string): Promise<void> {
	await takeNativeExportOwnership(uri)
}

async function unregisterOwnedUriLocked (uri: string): Promise<boolean> {
	if (new File(uri).exists) return false
	await requireCompleteRegistryLocked()
	// A read cannot authorize removing a file that has since reappeared.
	if (new File(uri).exists) return false
	ownedExportUris.delete(uri)
	await persistOwnedUriRegistry()
	return true
}

export function unregisterOwnedExportUriIfAbsent (uri: string): Promise<boolean> {
	return withRegistryLock(async () => {
		try { return await unregisterOwnedUriLocked(uri) }
		catch { return false }
	})
}

export function listOwnedExportUrisForTests (): string[] {
	return [...ownedExportUris]
}

export function resetOwnedExportUrisForTests (): void {
	ownedExportUris.clear()
	lastHydrationStatus = 'uninitialized'
	registryTail = Promise.resolve()
	registryOperationActive = false
	// Cache locations are queried from the native application Context on demand.
}

/**
 * Discover native export temps that may have been created before JS
 * registration (process kill between native write and ownership take).
 * Only matches known view-shot / Print patterns — never wipes arbitrary cache.
 */
export async function discoverNativeExportTempUris (): Promise<string[]> {
	const found = new Set<string>()

	const roots: (string | Directory)[] = [
		Paths.cache,
		...await getAndroidExportCacheRoots(),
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
		} catch (error) {
			throw error instanceof Error ? error : new Error('EXPORT_NATIVE_CACHE_DISCOVERY_FAILED')
		}
	}

	return [...found]
}

export function deleteOwnedExportUri (uri: string): Promise<{ ok: boolean; error?: string }> {
	ownedExportUris.add(uri)
	return withRegistryLock(async () => {
		try {
			deleteFileEntry(new File(uri))
			if (!await unregisterOwnedUriLocked(uri)) return { ok: false, error: 'owned_uri_still_present' }
			return { ok: true }
		} catch (error) {
			return { ok: false, error: error instanceof Error ? error.message : 'owned_uri_delete_failed' }
		}
	})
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
	return withRegistryLock(async () => {
		let removed = 0
		try {
			const hydration = await hydrateRegistryLocked()

			// Merge durable native discovery (covers pre-registration crash).
			for (const uri of await discoverNativeExportTempUris()) {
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
			if (ownedExportUris.size !== 0) throw new Error('owned_uri_still_present')
			await persistOwnedUriRegistry()
			// Normal exports have drained. Also fail truthfully if a direct late
			// ownership notification arrived while the empty commit was pending.
			if (ownedExportUris.size !== 0) throw new Error('owned_uri_still_present')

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
	})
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
	for (const uri of await discoverNativeExportTempUris()) {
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
	cleanupOnAbort?: (value: T) => void | Promise<void>,
	sourceEpoch?: number,
): Promise<T> {
	if (typeof sourceEpoch !== 'number' || !Number.isFinite(sourceEpoch)) {
		throw new Error('EXPORT_SOURCE_PROVENANCE_REQUIRED')
	}
	const generation = sourceEpoch
	assertExportSourceCurrent(generation)
	const result = await runLocalDataExport(async () => {
		await requireOwnershipRegistryReady()
		assertExportSourceCurrent(generation)
		const value = await operation()
		if (pauseBeforePublish) {
			await pauseBeforePublish()
		}
		if (!isLocalDataGenerationCurrent(generation)) {
			await cleanupOnAbort?.(value)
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
