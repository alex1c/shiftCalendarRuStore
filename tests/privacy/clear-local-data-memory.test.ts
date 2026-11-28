/**
 * P1-5 — Clear local data must reset memory and fail if notifications linger.
 */

import {
	clearAllLocalAppData,
	getLocalDataClearGeneration,
	listAppOwnedAsyncStorageKeys,
	registerLocalDataMemoryReset,
} from '@/src/privacy/clear-local-data'
import { resetLocalDataMutationGateForTests } from '@/src/privacy/local-data-mutation-gate'
import { UI_PREFERENCES_STORAGE_KEY } from '@/src/i18n/preferences'

jest.mock('@/src/storage', () => ({
	clearAllAppOwnedStorage: jest.fn(async () => undefined),
}))

jest.mock('@/src/notifications/NotificationService', () => ({
	cancelShiftReminderNotifications: jest.fn(async () => ({ ok: true })),
}))

jest.mock('@react-native-async-storage/async-storage', () => {
	return jest.requireActual(
		'@react-native-async-storage/async-storage/jest/async-storage-mock',
	)
})

describe('P1-5 clear local data memory reset', () => {
	beforeEach(() => {
		resetLocalDataMutationGateForTests()
	})

	afterEach(() => {
		registerLocalDataMemoryReset(null)
		jest.clearAllMocks()
	})

	it('lists UI preferences among wiped keys', () => {
		expect(listAppOwnedAsyncStorageKeys()).toContain(
			UI_PREFERENCES_STORAGE_KEY,
		)
	})

	it('invokes memory reset and bumps generation', async () => {
		const before = getLocalDataClearGeneration()
		let called = false
		registerLocalDataMemoryReset(() => {
			called = true
		})
		const result = await clearAllLocalAppData()
		expect(called).toBe(true)
		expect(result.resetMemory).toBe(true)
		expect(result.ok).toBe(true)
		expect(result.cancelledNotifications).toBe(true)
		expect(getLocalDataClearGeneration()).toBeGreaterThan(before)
	})

	it('fails closed when notification cancellation returns ok:false', async () => {
		const notif = jest.requireMock(
			'@/src/notifications/NotificationService',
		) as {
			cancelShiftReminderNotifications: jest.Mock
		}
		notif.cancelShiftReminderNotifications.mockResolvedValueOnce({
			ok: false,
			error: 'cancel_failed',
		})
		registerLocalDataMemoryReset(() => undefined)
		const result = await clearAllLocalAppData()
		expect(result.ok).toBe(false)
		expect(result.cancelledNotifications).toBe(false)
	})
})
