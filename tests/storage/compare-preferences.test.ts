/**
 * Compare preferences — ID-only persistence + wipe-gate writes.
 */

import AsyncStorage from '@react-native-async-storage/async-storage'

import { beginLocalDataWipe, endLocalDataWipe } from '@/src/privacy/local-data-mutation-gate'
import { listAppOwnedAsyncStorageKeys } from '@/src/privacy/clear-local-data'
import {
	COMPARE_PREFERENCES_STORAGE_KEY,
	normalizeComparePreferences,
	readComparePreferences,
	writeComparePreferences,
} from '@/src/storage/compare-preferences'

describe('compare-preferences', () => {
	beforeEach(async () => {
		await AsyncStorage.clear()
	})

	it('normalizes missing or invalid payloads', () => {
		expect(normalizeComparePreferences(null)).toEqual({
			firstProfileId: null,
			secondProfileId: null,
		})
		expect(
			normalizeComparePreferences({
				firstProfileId: 'a',
				secondProfileId: 12,
			}),
		).toEqual({
			firstProfileId: 'a',
			secondProfileId: null,
		})
	})

	it('round-trips profile IDs only', async () => {
		const ok = await writeComparePreferences({
			firstProfileId: 'p1',
			secondProfileId: 'p2',
		})
		expect(ok).toBe(true)
		const read = await readComparePreferences()
		expect(read).toEqual({
			firstProfileId: 'p1',
			secondProfileId: 'p2',
		})
		const raw = await AsyncStorage.getItem(COMPARE_PREFERENCES_STORAGE_KEY)
		expect(raw).toContain('p1')
		expect(raw).not.toContain('schedule')
	})

	it('blocks writes during wipe epoch', async () => {
		await beginLocalDataWipe()
		try {
			const ok = await writeComparePreferences({
				firstProfileId: 'x',
				secondProfileId: 'y',
			})
			expect(ok).toBe(false)
			expect(await AsyncStorage.getItem(COMPARE_PREFERENCES_STORAGE_KEY)).toBeNull()
		} finally {
			endLocalDataWipe()
		}
	})

	it('is listed for complete local deletion', () => {
		expect(listAppOwnedAsyncStorageKeys()).toContain(
			COMPARE_PREFERENCES_STORAGE_KEY,
		)
	})
})
