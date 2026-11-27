/**
 * User-initiated local wipe — device only.
 * Does NOT delete vendor-server data or previously shared PDF/backup files.
 */

import { clearPersistedPrivacyConsent } from './consent-persistence'
import { clearAllStorageForTests } from '@/src/storage'
import { cancelShiftReminderNotifications } from '@/src/notifications/NotificationService'

export type ClearLocalDataResult = {
	ok: boolean
	clearedConsent: boolean
	clearedAppStorage: boolean
	cancelledNotifications: boolean
	error?: string
}

/**
 * Wipes AsyncStorage app keys, consent records, and cancels local reminders.
 * Reuses the test storage wipe helper which clears known product keys.
 */
export async function clearAllLocalAppData (): Promise<ClearLocalDataResult> {
	let clearedConsent = false
	let clearedAppStorage = false
	let cancelledNotifications = false
	try {
		await clearPersistedPrivacyConsent()
		clearedConsent = true
		await clearAllStorageForTests()
		clearedAppStorage = true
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
