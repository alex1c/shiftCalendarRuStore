/**
 * Central Phase 9.6 monetization parameters — measurement-tunable baseline.
 */

import {
	BANNER_MAX_AUTO_RETRIES,
	BANNER_RETRY_DELAYS_MS,
	INTERSTITIAL_GLOBAL_COOLDOWN_MS,
	INTERSTITIAL_MAX_PER_SESSION,
	LAUNCH_THRESHOLD_MAX,
	LAUNCH_THRESHOLD_MIN,
} from '@/src/ads/adsMonetizationParams'
import {
	INTERSTITIAL_GLOBAL_COOLDOWN_MS as PolicyCooldown,
	INTERSTITIAL_MAX_PER_SESSION as PolicyMax,
} from '@/src/ads/adsSessionPolicy'
import {
	LAUNCH_THRESHOLD_MAX as LaunchMax,
	LAUNCH_THRESHOLD_MIN as LaunchMin,
} from '@/src/ads/launchCounter'

describe('adsMonetizationParams (Phase 9.6)', () => {
	it('documents the balanced interstitial frequency baseline', () => {
		expect(INTERSTITIAL_GLOBAL_COOLDOWN_MS).toBe(90_000)
		expect(INTERSTITIAL_MAX_PER_SESSION).toBe(5)
		expect(LAUNCH_THRESHOLD_MIN).toBe(6)
		expect(LAUNCH_THRESHOLD_MAX).toBe(10)
	})

	it('keeps policy / launch counter re-exports in sync', () => {
		expect(PolicyCooldown).toBe(INTERSTITIAL_GLOBAL_COOLDOWN_MS)
		expect(PolicyMax).toBe(INTERSTITIAL_MAX_PER_SESSION)
		expect(LaunchMin).toBe(LAUNCH_THRESHOLD_MIN)
		expect(LaunchMax).toBe(LAUNCH_THRESHOLD_MAX)
	})

	it('bounds banner auto-retry to three delayed attempts', () => {
		expect(BANNER_RETRY_DELAYS_MS).toEqual([30_000, 60_000, 120_000])
		expect(BANNER_MAX_AUTO_RETRIES).toBe(3)
	})
})
