/**
 * P1-5 — NotificationService must report definitive cancel failure.
 * Uses the real adapter with mocked expo-notifications natives.
 */

import * as Notifications from 'expo-notifications'

import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import { resetLocalDataMutationGateForTests } from '@/src/privacy/local-data-mutation-gate'
import { cancelShiftReminderNotifications } from '@/src/notifications/NotificationService'

jest.mock('@/src/storage', () => ({
	clearAllAppOwnedStorage: jest.fn(async () => undefined),
}))

describe('P1-5 notification cancellation result', () => {
	beforeEach(() => {
		resetLocalDataMutationGateForTests()
		jest.clearAllMocks()
		jest.mocked(Notifications.getAllScheduledNotificationsAsync).mockResolvedValue(
			[],
		)
		jest
			.mocked(Notifications.cancelAllScheduledNotificationsAsync)
			.mockResolvedValue(undefined as never)
	})

	it('reports failure when enumeration and fallback both fail', async () => {
		jest
			.mocked(Notifications.getAllScheduledNotificationsAsync)
			.mockRejectedValueOnce(new Error('enum_failed'))
		jest
			.mocked(Notifications.cancelAllScheduledNotificationsAsync)
			.mockRejectedValueOnce(new Error('fallback_failed'))

		const result = await cancelShiftReminderNotifications()
		expect(result.ok).toBe(false)
		expect(result.error).toMatch(/fallback_failed|notification_cancel/)
	})

	it('reports success when fallback cancel-all works after enum failure', async () => {
		jest
			.mocked(Notifications.getAllScheduledNotificationsAsync)
			.mockRejectedValueOnce(new Error('enum_failed'))
		jest
			.mocked(Notifications.cancelAllScheduledNotificationsAsync)
			.mockResolvedValueOnce(undefined as never)

		const result = await cancelShiftReminderNotifications()
		expect(result.ok).toBe(true)
	})

	it('deletion flow does not report full success when cancel fails', async () => {
		jest
			.mocked(Notifications.getAllScheduledNotificationsAsync)
			.mockRejectedValue(new Error('enum_failed'))
		jest
			.mocked(Notifications.cancelAllScheduledNotificationsAsync)
			.mockRejectedValue(new Error('fallback_failed'))

		const wipe = await clearAllLocalAppData()
		expect(wipe.ok).toBe(false)
		expect(wipe.cancelledNotifications).toBe(false)
	})
})
