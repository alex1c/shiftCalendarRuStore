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
 * 2. Persist denial journal intent via withdraw path (caller) or write deny
 * 3. Wipe app-owned AsyncStorage keys
 * 4. Cancel local notifications
 *
 * Consent keys are cleared last among AsyncStorage so a crash mid-wipe cannot
 * revive a grant without also leaving the user in a pending re-consent state
 * on next launch (empty / corrupt → fail closed).
 */

import AsyncStorage from '@react-native-async-storage/async-storage'

import { ADS_FIRST_LAUNCH_STORAGE_KEY } from '@/src/ads/adsStorageKeys'
import { ADS_LAUNCH_COUNTER_STORAGE_KEY } from '@/src/ads/launchCounter'
import { UI_HINTS_STORAGE_KEY } from '@/src/learning/uiHints'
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
	error?: string
}

/** All known app-owned AsyncStorage keys outside the versioned schedule store. */
export function listAppOwnedAsyncStorageKeys (): string[] {
	const consent = getConsentStorageKeysForTests()
	return [
		consent.main,
		consent.denyIntent,
		UI_HINTS_STORAGE_KEY,
		ADS_FIRST_LAUNCH_STORAGE_KEY,
		ADS_LAUNCH_COUNTER_STORAGE_KEY,
	]
}

/**
 * Disables optional SDKs, writes a durable dual-deny (deny journal), wipes
 * local product data, then clears consent keys so the next launch is pending.
 */
export async function clearAllLocalAppData (): Promise<ClearLocalDataResult> {
	let clearedConsent = false
	let clearedAppStorage = false
	let cancelledNotifications = false

	// 1. Immediate fail closed — never leave ads/analytics on during wipe.
	applyYandexLocationConsentDenied()
	applyYandexUserConsentDenied()
	applyOptionalSdkPermissionsSync({
		analyticsAllowed: false,
		adsAllowed: false,
	})

	try {
		// 2. Durable dual-deny before scrubbing grants (denial journal protection).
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

		// 3. Product storage (profiles, schedules, salary, notifications, …).
		await clearAllAppOwnedStorage()
		clearedAppStorage = true

		// 4. Ancillary keys (hints, ads first-launch, consent documents).
		const extraKeys = listAppOwnedAsyncStorageKeys()
		try {
			await AsyncStorage.multiRemove(extraKeys)
			clearedConsent = true
		} catch {
			await clearPersistedPrivacyConsent()
			clearedConsent = true
		}

		// 5. Cancel scheduled OS reminders.
		try {
			await cancelShiftReminderNotifications()
			cancelledNotifications = true
		} catch {
			cancelledNotifications = false
		}

		return {
			ok: true,
			clearedConsent,
			clearedAppStorage,
			cancelledNotifications,
		}
	} catch (error) {
		return {
			ok: false,
			clearedConsent,
			clearedAppStorage,
			cancelledNotifications,
			error: error instanceof Error ? error.message : 'clear_failed',
		}
	}
}
