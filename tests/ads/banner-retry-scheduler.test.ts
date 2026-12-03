/**
 * Bounded banner retry schedule — fake timers, cancel, exhaust.
 */

import {
	BANNER_MAX_AUTO_RETRIES,
	BANNER_RETRY_DELAYS_MS,
} from '@/src/ads/adsMonetizationParams'
import { createBannerRetryScheduler } from '@/src/ads/bannerRetryScheduler'
import { createBannerFocusSession } from '@/src/ads/bannerFocusSession'

describe('bannerRetryScheduler', () => {
	beforeEach(() => {
		jest.useFakeTimers()
	})

	afterEach(() => {
		jest.useRealTimers()
	})

	it('schedules at most three retries at 30s / 60s / 120s', () => {
		const scheduler = createBannerRetryScheduler()
		const fires: number[] = []

		const first = scheduler.scheduleAfterFailure((attempt) => {
			fires.push(attempt)
		})
		expect(first).toEqual({
			kind: 'scheduled',
			attempt: 1,
			delayMs: BANNER_RETRY_DELAYS_MS[0],
		})

		jest.advanceTimersByTime(BANNER_RETRY_DELAYS_MS[0] - 1)
		expect(fires).toEqual([])
		jest.advanceTimersByTime(1)
		expect(fires).toEqual([1])

		scheduler.scheduleAfterFailure((attempt) => {
			fires.push(attempt)
		})
		jest.advanceTimersByTime(BANNER_RETRY_DELAYS_MS[1])
		expect(fires).toEqual([1, 2])

		scheduler.scheduleAfterFailure((attempt) => {
			fires.push(attempt)
		})
		jest.advanceTimersByTime(BANNER_RETRY_DELAYS_MS[2])
		expect(fires).toEqual([1, 2, 3])

		expect(scheduler.scheduleAfterFailure(() => undefined)).toEqual({
			kind: 'exhausted',
		})
		expect(BANNER_MAX_AUTO_RETRIES).toBe(3)
		expect(fires).toHaveLength(3)
	})

	it('cancel prevents a pending fire and dispose ignores late timers', () => {
		const scheduler = createBannerRetryScheduler()
		let fired = 0
		scheduler.scheduleAfterFailure(() => {
			fired += 1
		})
		expect(scheduler.hasPending()).toBe(true)
		scheduler.cancel()
		expect(scheduler.hasPending()).toBe(false)
		jest.advanceTimersByTime(BANNER_RETRY_DELAYS_MS[0])
		expect(fired).toBe(0)

		scheduler.scheduleAfterFailure(() => {
			fired += 1
		})
		scheduler.dispose()
		jest.advanceTimersByTime(BANNER_RETRY_DELAYS_MS[0])
		expect(fired).toBe(0)
		expect(scheduler.scheduleAfterFailure(() => undefined)).toEqual({
			kind: 'cancelled',
		})
	})

	it('resetAttempts clears the counter after a successful load path', () => {
		const scheduler = createBannerRetryScheduler()
		scheduler.scheduleAfterFailure(() => undefined)
		jest.advanceTimersByTime(BANNER_RETRY_DELAYS_MS[0])
		expect(scheduler.getAttemptCount()).toBe(1)
		scheduler.resetAttempts()
		expect(scheduler.getAttemptCount()).toBe(0)
		const again = scheduler.scheduleAfterFailure(() => undefined)
		expect(again).toMatchObject({ kind: 'scheduled', attempt: 1 })
	})

	it('prepareTimedRetry bumps requestKey only while focused', () => {
		const session = createBannerFocusSession()
		expect(session.prepareTimedRetry()).toBeNull()
		session.onFocus()
		session.markLoadStarted()
		session.markLoadFailed()
		const plan = session.prepareTimedRetry()
		expect(plan).toEqual({
			shouldStartLoad: true,
			requestKey: 1,
			retriedAfterBlur: false,
		})
		expect(session.canStartLoad()).toBe(true)
		session.onBlur()
		expect(session.prepareTimedRetry()).toBeNull()
	})
})
