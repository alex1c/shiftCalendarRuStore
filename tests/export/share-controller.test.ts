/**
 * Share-return interstitial deduplication — one opportunity per handoff.
 */

import {
	captureExportEpoch,
	runShareExportWithInterstitial,
} from '@/src/export'
import { resetLocalDataMutationGateForTests } from '@/src/privacy/local-data-mutation-gate'

describe('runShareExportWithInterstitial', () => {
	beforeEach(() => {
		resetLocalDataMutationGateForTests()
		jest.useFakeTimers()
	})
	afterEach(() => {
		jest.useRealTimers()
	})

	it('requests interstitial once after a successful share return', async () => {
		const setShareSheet = jest.fn()
		const requestInterstitial = jest.fn(async () => true)
		const epoch = captureExportEpoch()
		const result = await runShareExportWithInterstitial(
			{ setShareSheet, requestInterstitial },
			async () => undefined,
			epoch,
		)
		expect(result.shared).toBe(true)
		expect(setShareSheet.mock.calls).toEqual([[true], [false]])
		expect(requestInterstitial).not.toHaveBeenCalled()
		jest.advanceTimersByTime(400)
		expect(requestInterstitial).toHaveBeenCalledTimes(1)
		expect(requestInterstitial).toHaveBeenCalledWith('schedule_share_return')
	})

	it('skips interstitial when share/generation throws', async () => {
		const setShareSheet = jest.fn()
		const requestInterstitial = jest.fn(async () => true)
		const epoch = captureExportEpoch()
		const result = await runShareExportWithInterstitial(
			{ setShareSheet, requestInterstitial },
			async () => {
				throw new Error('SHARE_UNAVAILABLE')
			},
			epoch,
		)
		expect(result.shared).toBe(false)
		expect(result.error).toBeInstanceOf(Error)
		jest.advanceTimersByTime(400)
		expect(requestInterstitial).not.toHaveBeenCalled()
	})
})
