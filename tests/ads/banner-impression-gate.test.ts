/**
 * Phase 9.8 P2 — banner impression dedupe follows loaded-ad lifecycle.
 *
 * Fail-before: a single process-lifetime impressed flag ignored SDK refresh
 * (second onAdLoaded → onAdImpression never emitted analytics).
 * Pass-after: each onLoaded opens a new impression window.
 */

import { createBannerImpressionGate } from '@/src/ads/bannerImpressionGate'

describe('banner impression gate (SDK refresh lifecycle)', () => {
	it('duplicate impressions for the same loaded ad emit once', () => {
		const gate = createBannerImpressionGate()
		gate.onLoaded(1)
		expect(gate.onImpression(1)).toBe(true)
		expect(gate.onImpression(1)).toBe(false)
		expect(gate.onImpression(1)).toBe(false)
	})

	it('two legitimate loaded → impression cycles emit twice', () => {
		const gate = createBannerImpressionGate()
		gate.onLoaded(10)
		expect(gate.onImpression(10)).toBe(true)
		// SDK-managed refresh: new creative load for same request generation.
		gate.onLoaded(10)
		expect(gate.onImpression(10)).toBe(true)
		expect(gate.onImpression(10)).toBe(false)
	})

	it('stale callbacks from obsolete request generations are ignored', () => {
		const gate = createBannerImpressionGate()
		gate.onLoaded(1)
		gate.onLoaded(2)
		expect(gate.onImpression(1)).toBe(false)
		expect(gate.onImpression(2)).toBe(true)
		expect(gate.onImpression(2)).toBe(false)
	})

	it('reset clears active load window', () => {
		const gate = createBannerImpressionGate()
		gate.onLoaded(3)
		gate.reset()
		expect(gate.onImpression(3)).toBe(false)
		gate.onLoaded(3)
		expect(gate.onImpression(3)).toBe(true)
	})

	/**
	 * Fail-before / pass-after evidence for the historical BannerAdSlot bug:
	 * a module-level / ref-level `impressedOnce` that never reset on onAdLoaded
	 * would return false on the second refresh cycle.
	 */
	it('fail-before pattern: sticky impressed flag blocks refresh (regression)', () => {
		// Historical incorrect gate (pre-Phase 9.8).
		let impressedOnce = false
		const legacyOnImpression = () => {
			if (impressedOnce) {
				return false
			}
			impressedOnce = true
			return true
		}
		expect(legacyOnImpression()).toBe(true)
		// Simulated SDK refresh — legacy gate incorrectly suppresses.
		expect(legacyOnImpression()).toBe(false)

		const fixed = createBannerImpressionGate()
		fixed.onLoaded(1)
		expect(fixed.onImpression(1)).toBe(true)
		fixed.onLoaded(1)
		expect(fixed.onImpression(1)).toBe(true)
	})
})
