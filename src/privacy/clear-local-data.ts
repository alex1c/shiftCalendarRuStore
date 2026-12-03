/**
 * User-initiated local wipe — device / app-controlled storage only.
 *
 * Does NOT delete:
 * - Vendor-server data (Yandex Ads / AppMetrica)
 * - Previously shared PDF / JSON backup files outside app storage
 * - Android system backups already uploaded (when backup was enabled)
 *
 * Ordering:
 * 1. Disable optional SDK gates immediately (fail closed)
 * 2. Begin wipe epoch (block new mutations, bump generation, invalidate
 *    reschedule pipeline, drain in-flight writes then reschedules)
 * 3. Reset in-memory app / provider state
 * 4. Persist denial journal intent (internal — not via user write gate)
 * 5. Wipe app-owned AsyncStorage keys (including UI preferences)
 * 6. Cancel local notifications — after scheduling drained; failure fails wipe
 * 7. End wipe epoch
 *
 * Consent keys are cleared among AsyncStorage so a crash mid-wipe cannot
 * revive a grant without also leaving the user in a pending re-consent state
 * on next launch (empty / corrupt → fail closed).
 */

import AsyncStorage from '@react-native-async-storage/async-storage'

import { ADS_FIRST_LAUNCH_STORAGE_KEY } from '@/src/ads/adsStorageKeys'
import { ADS_LAUNCH_COUNTER_STORAGE_KEY } from '@/src/ads/launchCounter'
import { UI_HINTS_STORAGE_KEY } from '@/src/learning/uiHints'
import { UI_PREFERENCES_STORAGE_KEY } from '@/src/i18n/preferences'
import { cancelShiftReminderNotifications } from '@/src/notifications/NotificationService'
import { clearAllAppOwnedStorage } from '@/src/storage'
import { COMPARE_PREFERENCES_STORAGE_KEY } from '@/src/storage/compare-preferences'

import {
	clearPersistedPrivacyConsent,
	getConsentStorageKeysForTests,
	writePersistedPrivacyConsent,
} from './consent-persistence'
import { clearAppOwnedExportCacheFiles } from '@/src/export/export-wipe-coordination'
import { wipeWidgetSnapshotForDeletion } from '@/src/widgets'

import {
	beginLocalDataWipe,
	endLocalDataWipe,
	getLocalDataClearGeneration,
} from './local-data-mutation-gate'
import { applyOptionalSdkPermissionsSync } from './optional-sdk-sync'
import {
	applyYandexLocationConsentDenied,
	applyYandexUserConsentDenied,
} from './sdk-consent-bridge'

export type ClearLocalDataResult = {
	ok: boolean
	clearedConsent: boolean
	clearedAppStorage: boolean
	cancelledNotifications: boolean
	resetMemory: boolean
	error?: string
}

type MemoryResetHandler = () => Promise<void> | void

let memoryResetHandler: MemoryResetHandler | null = null
const providerResetHandlers = new Set<MemoryResetHandler>()

/**
 * Register the in-memory reset used after persistent wipe.
 * AppBootstrap owns this so profiles/salary/notifications leave RAM.
 */
export function registerLocalDataMemoryReset (
	handler: MemoryResetHandler | null,
): void {
	memoryResetHandler = handler
}

/**
 * Register i18n / consent / other provider resets that must clear RAM
 * when storage is wiped (so locale effects cannot rebuild deleted data).
 */
export function registerLocalDataProviderReset (
	handler: MemoryResetHandler,
): () => void {
	providerResetHandlers.add(handler)
	return () => {
		providerResetHandlers.delete(handler)
	}
}

/** Re-export generation accessor for bootstrap / tests. */
export { getLocalDataClearGeneration }

/** All known app-owned AsyncStorage keys outside the versioned schedule store. */
export function listAppOwnedAsyncStorageKeys (): string[] {
	const consent = getConsentStorageKeysForTests()
	// NOTE: EXPORT_OWNED_URIS_STORAGE_KEY is intentionally omitted.
	// Ownership metadata is cleared only inside clearAppOwnedExportCacheFiles
	// after artifacts are verified absent — never by the general key scrub.
	return [
		consent.main,
		consent.denyIntent,
		UI_HINTS_STORAGE_KEY,
		UI_PREFERENCES_STORAGE_KEY,
		COMPARE_PREFERENCES_STORAGE_KEY,
		ADS_FIRST_LAUNCH_STORAGE_KEY,
		ADS_LAUNCH_COUNTER_STORAGE_KEY,
	]
}

const KEY_SCRUB_ATTEMPTS = 3

type PauseHook = (() => Promise<void>) | null
let pauseBeforeKeyScrubVerify: PauseHook = null
let removeItemOverrideForTests:
	| ((key: string) => Promise<void>)
	| null = null

/** Test hook — inject removeItem failures for fault-injection suites. */
export function setClearLocalDataRemoveItemForTests (
	override: ((key: string) => Promise<void>) | null,
): void {
	removeItemOverrideForTests = override
}

/** Test hook — pause after first scrub pass before presence verification. */
export function setClearLocalDataPauseBeforeKeyVerifyForTests (
	hook: PauseHook,
): void {
	pauseBeforeKeyScrubVerify = hook
}

export function resetClearLocalDataHooksForTests (): void {
	removeItemOverrideForTests = null
	pauseBeforeKeyScrubVerify = null
}

async function removeOwnedKey (key: string): Promise<void> {
	if (removeItemOverrideForTests) {
		await removeItemOverrideForTests(key)
		return
	}
	await AsyncStorage.removeItem(key)
}

/**
 * Remove required ancillary keys with per-key retries. Returns incomplete
 * when any key still has a value after the final attempt.
 */
export async function scrubAppOwnedAsyncStorageKeys (
	keys: string[] = listAppOwnedAsyncStorageKeys(),
): Promise<{ ok: boolean; clearedConsent: boolean; error?: string }> {
	const consent = getConsentStorageKeysForTests()
	let clearedConsent = false

	for (let attempt = 0; attempt < KEY_SCRUB_ATTEMPTS; attempt += 1) {
		try {
			await AsyncStorage.multiRemove(keys)
		} catch {
			for (const key of keys) {
				try {
					await removeOwnedKey(key)
				} catch {
					// Retry remaining keys on later attempts.
				}
			}
		}

		if (pauseBeforeKeyScrubVerify) {
			await pauseBeforeKeyScrubVerify()
		}

		const remaining: string[] = []
		for (const key of keys) {
			try {
				const value = await AsyncStorage.getItem(key)
				if (value != null) {
					remaining.push(key)
				}
			} catch {
				remaining.push(key)
			}
		}

		if (remaining.length === 0) {
			clearedConsent = true
			return { ok: true, clearedConsent }
		}

		// Consent documents are required — try the dedicated clearer once.
		if (
			remaining.includes(consent.main) ||
			remaining.includes(consent.denyIntent)
		) {
			try {
				await clearPersistedPrivacyConsent()
			} catch {
				// Verified again on the next loop / final failure.
			}
		}
	}

	const stillPresent: string[] = []
	for (const key of keys) {
		try {
			if ((await AsyncStorage.getItem(key)) != null) {
				stillPresent.push(key)
			}
		} catch {
			stillPresent.push(key)
		}
	}
	clearedConsent =
		!stillPresent.includes(consent.main) &&
		!stillPresent.includes(consent.denyIntent)

	if (stillPresent.length > 0) {
		return {
			ok: false,
			clearedConsent,
			error: `async_storage_keys_remain:${stillPresent.join(',')}`,
		}
	}
	return { ok: true, clearedConsent: true }
}

/**
 * Disables optional SDKs, drains conflicting writes, resets memory, writes a
 * durable dual-deny, wipes local product data, then clears consent keys so the
 * next launch is pending.
 */
export async function clearAllLocalAppData (): Promise<ClearLocalDataResult> {
	let clearedConsent = false
	let clearedAppStorage = false
	let cancelledNotifications = false
	let resetMemory = false
	let wipeStarted = false

	// 1. Immediate fail closed — never leave ads/analytics on during wipe.
	applyYandexLocationConsentDenied()
	applyYandexUserConsentDenied()
	applyOptionalSdkPermissionsSync({
		analyticsAllowed: false,
		adsAllowed: false,
		yandexUserConsent: false,
	})

	try {
		// 2. Block new writes, bump generation, drain in-flight persists.
		await beginLocalDataWipe()
		wipeStarted = true

		// 3. Drop in-memory product + provider state so locale/reschedule
		// effects cannot rebuild reminders from deleted profiles.
		if (memoryResetHandler) {
			await memoryResetHandler()
			resetMemory = true
		}
		for (const handler of providerResetHandlers) {
			await handler()
		}

		// 4. Durable dual-deny before scrubbing grants (denial journal protection).
		try {
			await writePersistedPrivacyConsent({
				analytics: 'denied',
				ads: 'denied',
			})
		} catch {
			/*
			 * If deny cannot be written, still proceed with wipe + consent clear.
			 * Next launch with missing consent fails closed (pending).
			 */
		}

		// 5. Product storage (profiles, schedules, salary, notifications, …).
		await clearAllAppOwnedStorage()
		clearedAppStorage = true

		// 5b. Widget derived snapshot (native file + instance prefs).
		// Must run inside the wipe epoch so delayed JS writes cannot restore it.
		// Authoritative: native throw / failed delete fails the whole wipe.
		const widgetWipe = await wipeWidgetSnapshotForDeletion()
		if (!widgetWipe.ok) {
			endLocalDataWipe()
			return {
				ok: false,
				clearedConsent,
				clearedAppStorage,
				cancelledNotifications: false,
				resetMemory,
				error: widgetWipe.error ?? 'widget_snapshot_clear_failed',
			}
		}

		// 5c. App-owned calendar export cache (PDF / PNG / ICS) + registered
		// native temps (internal/external). Ownership metadata clears only
		// after files are verified absent.
		const exportWipe = await clearAppOwnedExportCacheFiles()
		if (!exportWipe.ok) {
			endLocalDataWipe()
			return {
				ok: false,
				clearedConsent,
				clearedAppStorage,
				cancelledNotifications: false,
				resetMemory,
				error: exportWipe.error ?? 'export_cache_clear_failed',
			}
		}

		// 6. Ancillary keys (hints, UI prefs, ads first-launch, consent documents).
		// Retry individual required keys. Incomplete removal fails the wipe —
		// never report success while owned personal data keys remain.
		const extraKeys = listAppOwnedAsyncStorageKeys()
		const keyScrub = await scrubAppOwnedAsyncStorageKeys(extraKeys)
		if (!keyScrub.ok) {
			endLocalDataWipe()
			return {
				ok: false,
				clearedConsent: keyScrub.clearedConsent,
				clearedAppStorage,
				cancelledNotifications: false,
				resetMemory,
				error: keyScrub.error ?? 'async_storage_key_clear_failed',
			}
		}
		clearedConsent = true

		// 7. Cancel scheduled OS reminders — adapter result is authoritative.
		const cancelResult = await cancelShiftReminderNotifications()
		if (!cancelResult.ok) {
			endLocalDataWipe()
			return {
				ok: false,
				clearedConsent,
				clearedAppStorage,
				cancelledNotifications: false,
				resetMemory,
				error: cancelResult.error ?? 'notification_cancel_failed',
			}
		}
		cancelledNotifications = true

		endLocalDataWipe()
		return {
			ok: true,
			clearedConsent,
			clearedAppStorage,
			cancelledNotifications,
			resetMemory,
		}
	} catch (error) {
		if (wipeStarted) {
			endLocalDataWipe()
		}
		return {
			ok: false,
			clearedConsent,
			clearedAppStorage,
			cancelledNotifications,
			resetMemory,
			error: error instanceof Error ? error.message : 'clear_failed',
		}
	}
}
