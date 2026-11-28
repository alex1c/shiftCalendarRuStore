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
 * 2. Reset in-memory app state (prevents stale re-persist / reminder rebuild)
 * 3. Persist denial journal intent
 * 4. Wipe app-owned AsyncStorage keys (including UI preferences)
 * 5. Cancel local notifications — failure fails the whole operation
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

import {
	clearPersistedPrivacyConsent,
	getConsentStorageKeysForTests,
	writePersistedPrivacyConsent,
} from './consent-persistence'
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
let clearGeneration = 0

/**
 * Register the in-memory reset used after persistent wipe.
 * AppBootstrap owns this so profiles/salary/notifications leave RAM.
 */
export function registerLocalDataMemoryReset (
	handler: MemoryResetHandler | null,
): void {
	memoryResetHandler = handler
}

/** Monotonic wipe generation — persist paths can ignore stale writes. */
export function getLocalDataClearGeneration (): number {
	return clearGeneration
}

/** All known app-owned AsyncStorage keys outside the versioned schedule store. */
export function listAppOwnedAsyncStorageKeys (): string[] {
	const consent = getConsentStorageKeysForTests()
	return [
		consent.main,
		consent.denyIntent,
		UI_HINTS_STORAGE_KEY,
		UI_PREFERENCES_STORAGE_KEY,
		ADS_FIRST_LAUNCH_STORAGE_KEY,
		ADS_LAUNCH_COUNTER_STORAGE_KEY,
	]
}

/**
 * Disables optional SDKs, resets memory, writes a durable dual-deny, wipes
 * local product data, then clears consent keys so the next launch is pending.
 */
export async function clearAllLocalAppData (): Promise<ClearLocalDataResult> {
	let clearedConsent = false
	let clearedAppStorage = false
	let cancelledNotifications = false
	let resetMemory = false

	// 1. Immediate fail closed — never leave ads/analytics on during wipe.
	applyYandexLocationConsentDenied()
	applyYandexUserConsentDenied()
	applyOptionalSdkPermissionsSync({
		analyticsAllowed: false,
		adsAllowed: false,
	})

	try {
		// Bump generation before memory reset so in-flight persists can bail.
		clearGeneration += 1

		// 2. Drop in-memory product state first so locale/reschedule effects
		// cannot rebuild reminders from deleted profiles.
		if (memoryResetHandler) {
			await memoryResetHandler()
			resetMemory = true
		}

		// 3. Durable dual-deny before scrubbing grants (denial journal protection).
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

		// 4. Product storage (profiles, schedules, salary, notifications, …).
		await clearAllAppOwnedStorage()
		clearedAppStorage = true

		// 5. Ancillary keys (hints, UI prefs, ads first-launch, consent documents).
		const extraKeys = listAppOwnedAsyncStorageKeys()
		try {
			await AsyncStorage.multiRemove(extraKeys)
			clearedConsent = true
		} catch {
			await clearPersistedPrivacyConsent()
			try {
				await AsyncStorage.removeItem(UI_PREFERENCES_STORAGE_KEY)
			} catch {
				// Best-effort UI prefs wipe.
			}
			clearedConsent = true
		}

		// 6. Cancel scheduled OS reminders — failure fails the wipe.
		try {
			await cancelShiftReminderNotifications()
			cancelledNotifications = true
		} catch (error) {
			return {
				ok: false,
				clearedConsent,
				clearedAppStorage,
				cancelledNotifications: false,
				resetMemory,
				error:
					error instanceof Error
						? error.message
						: 'notification_cancel_failed',
			}
		}

		return {
			ok: true,
			clearedConsent,
			clearedAppStorage,
			cancelledNotifications,
			resetMemory,
		}
	} catch (error) {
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
