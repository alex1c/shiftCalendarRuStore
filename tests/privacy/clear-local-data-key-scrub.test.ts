/**
 * P2 — required AsyncStorage key scrub must retry and fail truthfully.
 */

import AsyncStorage from '@react-native-async-storage/async-storage'

import { UI_HINTS_STORAGE_KEY } from '@/src/learning/uiHints'
import {
	listAppOwnedAsyncStorageKeys,
	resetClearLocalDataHooksForTests,
	scrubAppOwnedAsyncStorageKeys,
	setClearLocalDataRemoveItemForTests,
} from '@/src/privacy/clear-local-data'

describe('P2 clear-local-data key scrub', () => {
	beforeEach(async () => {
		resetClearLocalDataHooksForTests()
		const keys = listAppOwnedAsyncStorageKeys()
		await AsyncStorage.multiRemove(keys)
	})

	afterEach(() => {
		resetClearLocalDataHooksForTests()
	})

	it('removes required keys on the happy path', async () => {
		const keys = listAppOwnedAsyncStorageKeys()
		await AsyncStorage.multiSet(keys.map((key) => [key, '1']))
		const result = await scrubAppOwnedAsyncStorageKeys(keys)
		expect(result.ok).toBe(true)
		for (const key of keys) {
			expect(await AsyncStorage.getItem(key)).toBeNull()
		}
	})

	it('retries per-key removal and still fails when a key remains', async () => {
		const keys = listAppOwnedAsyncStorageKeys()
		const sticky = UI_HINTS_STORAGE_KEY
		await AsyncStorage.multiSet(keys.map((key) => [key, 'keep']))

		setClearLocalDataRemoveItemForTests(async (key) => {
			if (key === sticky) {
				// Simulate a flaky store that refuses to drop this key.
				await AsyncStorage.setItem(key, 'keep')
				return
			}
			await AsyncStorage.removeItem(key)
		})

		// Force multiRemove to fail so the per-key path runs.
		const multiRemove = jest
			.spyOn(AsyncStorage, 'multiRemove')
			.mockRejectedValue(new Error('multiRemove_failed'))

		const result = await scrubAppOwnedAsyncStorageKeys(keys)
		multiRemove.mockRestore()

		expect(result.ok).toBe(false)
		expect(result.error).toContain(sticky)
		expect(await AsyncStorage.getItem(sticky)).toBe('keep')
	})
})
