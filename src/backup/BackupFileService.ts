/**
 * Native adapter for backup file create / share / import.
 * Domain code must not import expo-file-system here — only this module.
 *
 * App-owned backup JSON participates in the same private-file ownership
 * registry and wipe drain as calendar exports. Delayed writes and stale
 * share handoffs must not recreate or share pre-wipe data. DocumentPicker
 * cache copies are registered and cleaned on success, failure, and cancel
 * when a copy URI exists. Copies already handed to an external app via the
 * share sheet are outside wipe scope — we only scrub app-owned URIs.
 */

import * as DocumentPicker from 'expo-document-picker'
import { File, Paths } from 'expo-file-system'
import {
	EncodingType,
	readAsStringAsync,
	writeAsStringAsync,
} from 'expo-file-system/legacy'
import {
	BACKUP_ERROR_MESSAGES,
	buildBackupFileName,
	parseBackupJson,
	serializeBackupPayload,
	type BackupPayload,
	type BackupResult,
} from '@/src/domain'
import {
	EXPORT_ABORTED_WIPE,
	runGuardedShareHandoff,
	takeNativeExportOwnership,
	unregisterOwnedExportUriIfAbsent,
} from '@/src/export/export-wipe-coordination'
import {
	getLocalDataClearGeneration,
	isLocalDataGenerationCurrent,
	isLocalDataWipeInProgress,
	runLocalDataExport,
} from '@/src/privacy/local-data-mutation-gate'

export type ExportedBackupFile = {
	uri: string
	fileName: string
}

type PauseHook = (() => Promise<void>) | null

let pauseBeforeBackupWrite: PauseHook = null
let pauseBeforeBackupShare: PauseHook = null

/** Test hook — pause after native write, before ownership / generation assert. */
export function setBackupPauseBeforeWriteFinalizeForTests (
	hook: PauseHook,
): void {
	pauseBeforeBackupWrite = hook
}

/** Test hook — pause before share availability / handoff. */
export function setBackupPauseBeforeShareForTests (hook: PauseHook): void {
	pauseBeforeBackupShare = hook
}

export function resetBackupWipeHooksForTests (): void {
	pauseBeforeBackupWrite = null
	pauseBeforeBackupShare = null
}

function deleteFileIfPresent (uri: string): boolean {
	try {
		const file = new File(uri)
		if (!file.exists) {
			return true
		}
		file.delete()
		return !file.exists
	} catch {
		return false
	}
}

/**
 * Best-effort cleanup of an app-owned backup / picker URI.
 * Reports whether the file is absent afterward. Does not claim success when
 * the file remains (caller must treat that as incomplete cleanup).
 */
export async function cleanupOwnedBackupUri (
	uri: string,
): Promise<{ ok: boolean; error?: string }> {
	if (!uri) {
		return { ok: true }
	}
	const removed = deleteFileIfPresent(uri)
	if (!removed) {
		return { ok: false, error: 'backup_file_still_present' }
	}
	try {
		await unregisterOwnedExportUriIfAbsent(uri)
	} catch (error) {
		return {
			ok: false,
			error:
				error instanceof Error
					? error.message
					: 'backup_ownership_unregister_failed',
		}
	}
	return { ok: true }
}

/**
 * Write the backup JSON into the cache directory and return its URI.
 * Registers ownership immediately so wipe can find the artifact.
 */
export async function writeBackupFile (
	payload: BackupPayload,
	now: Date = new Date(),
): Promise<ExportedBackupFile> {
	if (isLocalDataWipeInProgress()) {
		throw new Error(EXPORT_ABORTED_WIPE)
	}
	const generation = getLocalDataClearGeneration()
	const fileName = buildBackupFileName(now)

	const gated = await runLocalDataExport(async () => {
		if (!isLocalDataGenerationCurrent(generation)) {
			throw new Error(EXPORT_ABORTED_WIPE)
		}
		const file = new File(Paths.cache, fileName)
		file.create({ overwrite: true })
		// Android's new File.write path emits UTF-16 on the target SDK. The legacy
		// writer delegates to the ContentResolver-compatible UTF-8 implementation.
		await writeAsStringAsync(file.uri, serializeBackupPayload(payload), {
			encoding: EncodingType.UTF8,
		})
		// Own before any pause / assert so process death still discovers the URI.
		await takeNativeExportOwnership(file.uri)
		if (pauseBeforeBackupWrite) {
			await pauseBeforeBackupWrite()
		}
		if (!isLocalDataGenerationCurrent(generation)) {
			await cleanupOwnedBackupUri(file.uri)
			throw new Error(EXPORT_ABORTED_WIPE)
		}
		return { uri: file.uri, fileName }
	})

	if (!gated.ok) {
		throw new Error(EXPORT_ABORTED_WIPE)
	}
	return gated.value
}

/**
 * Share a previously written backup via the system share sheet when
 * available. Re-checks wipe generation so a stale UI callback cannot share
 * a pre-wipe file. Does not claim deletion of copies already transferred to
 * an external application by the share sheet.
 */
export async function shareBackupFile (
	uri: string,
	fileName: string,
	exportEpoch: number = getLocalDataClearGeneration(),
): Promise<void> {
	if (pauseBeforeBackupShare) {
		await pauseBeforeBackupShare()
	}
	if (!isLocalDataGenerationCurrent(exportEpoch)) {
		throw new Error(EXPORT_ABORTED_WIPE)
	}
	await runGuardedShareHandoff(exportEpoch, async () => {
		if (!new File(uri).exists) {
			throw new Error('backup_file_missing')
		}
		return {
			uri,
			options: {
				mimeType: 'application/json',
				dialogTitle: fileName,
				UTI: 'public.json',
			},
		}
	})
}

/** Create the backup file and open the share sheet under one wipe epoch. */
export async function exportAndShareBackup (
	payload: BackupPayload,
	now: Date = new Date(),
): Promise<ExportedBackupFile> {
	const epoch = getLocalDataClearGeneration()
	const exported = await writeBackupFile(payload, now)
	if (!isLocalDataGenerationCurrent(epoch)) {
		await cleanupOwnedBackupUri(exported.uri)
		throw new Error(EXPORT_ABORTED_WIPE)
	}
	try {
		await shareBackupFile(exported.uri, exported.fileName, epoch)
	} catch (error) {
		if (
			error instanceof Error &&
			error.message === 'SHARE_UNAVAILABLE'
		) {
			// File remains in app cache for manual retrieval — still owned.
			return exported
		}
		throw error
	}
	return exported
}

/**
 * Open the document picker for a JSON backup. Returns null when the user
 * cancels. Validates the file contents before returning.
 *
 * When DocumentPicker copies into the app cache, that copy is registered and
 * removed after parse success or failure. Cancel with no asset leaves nothing
 * to clean. Registry failures during ownership take are reported to the caller
 * as corrupt/import failures after best-effort cleanup.
 */
export async function pickAndParseBackup (): Promise<BackupResult<BackupPayload> | null> {
	const result = await DocumentPicker.getDocumentAsync({
		type: ['application/json', 'text/json', 'text/plain'],
		copyToCacheDirectory: true,
		multiple: false,
	})
	if (result.canceled || !result.assets?.[0]) {
		return null
	}
	const asset = result.assets[0]
	const pickerUri = asset.uri
	let ownedPickerCopy = false

	try {
		// Cache copies are app-owned personal data until we finish parsing.
		await takeNativeExportOwnership(pickerUri)
		ownedPickerCopy = true
	} catch (error) {
		deleteFileIfPresent(pickerUri)
		return {
			ok: false,
			code: 'corrupt',
			message:
				error instanceof Error
					? error.message
					: BACKUP_ERROR_MESSAGES.corrupt,
		}
	}

	const name = asset.name?.toLowerCase() ?? ''
	const mime = asset.mimeType?.toLowerCase() ?? ''
	const looksJson =
		name.endsWith('.json') ||
		mime.includes('json') ||
		mime === 'text/plain' ||
		mime.length === 0

	const finish = async (
		outcome: BackupResult<BackupPayload>,
	): Promise<BackupResult<BackupPayload>> => {
		if (ownedPickerCopy) {
			const cleanup = await cleanupOwnedBackupUri(pickerUri)
			if (!cleanup.ok && outcome.ok) {
				// Parsed OK but personal copy remains — fail closed truthfully.
				return {
					ok: false,
					code: 'corrupt',
					message: cleanup.error ?? BACKUP_ERROR_MESSAGES.corrupt,
				}
			}
		}
		return outcome
	}

	if (!looksJson) {
		return finish({
			ok: false,
			code: 'not_backup',
			message: BACKUP_ERROR_MESSAGES.not_backup,
		})
	}

	try {
		// Providers differ in whether they expose the picked content as a
		// readable filesystem URI or only through ContentResolver. Try both
		// SDK 57-compatible paths before reporting a corrupt backup.
		const candidates: string[] = []
		try {
			candidates.push(await readAsStringAsync(pickerUri))
		} catch {
			// Fall through to the new File API.
		}
		try {
			candidates.push(await new File(pickerUri).text())
		} catch {
			// The legacy result, if any, is still validated below.
		}
		for (const raw of candidates) {
			const parsed = parseBackupJson(raw)
			if (parsed.ok) {
				return finish(parsed)
			}
		}
		return finish({
			ok: false,
			code: 'corrupt',
			message: BACKUP_ERROR_MESSAGES.corrupt,
		})
	} catch {
		return finish({
			ok: false,
			code: 'corrupt',
			message: BACKUP_ERROR_MESSAGES.corrupt,
		})
	}
}
