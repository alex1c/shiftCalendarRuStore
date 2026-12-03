/**
 * Interstitial lifecycle analytics — show() ≠ impression/dismiss.
 */

import { presentInterstitialWithLifecycle } from '@/src/ads/interstitialLifecycle'
import { tryShowInterstitial } from '@/src/ads/interstitialController'
import {
	createAdsSessionState,
	recordAdsInteraction,
} from '@/src/ads/adsSessionPolicy'
import { setActiveStoreIdForTests } from '@/src/config/active-store'
import {
	applyOptionalSdkPermissionsSync,
	resetOptionalSdkSyncForTests,
} from '@/src/privacy/optional-sdk-sync'
import { ANALYTICS_EVENTS } from '@/src/analytics/events'
import * as analytics from '@/src/analytics/analytics'

const NOW = 1_700_000_000_000

function eligibleState (now: number) {
	let state = createAdsSessionState({
		now,
		isFirstLaunchSession: false,
	})
	state = recordAdsInteraction(state, 2)
	return {
		...state,
		lastInterstitialAt: null,
		interstitialCountThisSession: 0,
		pendingLaunchOpportunity: true,
	}
}

describe('interstitial lifecycle analytics', () => {
	beforeEach(() => {
		setActiveStoreIdForTests('rustore')
		resetOptionalSdkSyncForTests()
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: true,
			yandexUserConsent: false,
		})
		jest.spyOn(analytics, 'trackEvent').mockImplementation(() => undefined)
	})

	afterEach(() => {
		jest.restoreAllMocks()
		setActiveStoreIdForTests(null)
	})

	it('presentInterstitialWithLifecycle waits for dismiss, not show()', async () => {
		let resolveShow: (() => void) | undefined
		const ad = {
			show: jest.fn(
				() =>
					new Promise<void>((resolve) => {
						resolveShow = resolve
					}),
			),
			onAdShown: null as (() => void) | null,
			onAdImpression: null as ((d?: unknown) => void) | null,
			onAdDismissed: null as (() => void) | null,
			onAdFailedToShow: null as ((e?: unknown) => void) | null,
		}

		const order: string[] = []
		const pending = presentInterstitialWithLifecycle(ad, {
			onShown: () => order.push('shown'),
			onImpression: () => order.push('impression'),
			onDismissed: () => order.push('dismissed'),
		})

		expect(ad.show).toHaveBeenCalled()
		// show() resolves without finishing the presentation promise.
		resolveShow?.()
		await Promise.resolve()
		ad.onAdShown?.()
		ad.onAdImpression?.()
		ad.onAdDismissed?.()
		const outcome = await pending
		expect(outcome).toEqual({
			kind: 'dismissed',
			shown: true,
			impressed: true,
		})
		expect(order).toEqual(['shown', 'impression', 'dismissed'])
	})

	it('dedupes repeated lifecycle callbacks', async () => {
		const ad = {
			show: jest.fn(async () => undefined),
			onAdShown: null as (() => void) | null,
			onAdImpression: null as ((d?: unknown) => void) | null,
			onAdDismissed: null as (() => void) | null,
			onAdFailedToShow: null as ((e?: unknown) => void) | null,
		}
		let shownCount = 0
		let impressionCount = 0
		const pending = presentInterstitialWithLifecycle(ad, {
			onShown: () => {
				shownCount += 1
			},
			onImpression: () => {
				impressionCount += 1
			},
		})
		ad.onAdShown?.()
		ad.onAdShown?.()
		ad.onAdImpression?.()
		ad.onAdImpression?.()
		ad.onAdDismissed?.()
		await pending
		expect(shownCount).toBe(1)
		expect(impressionCount).toBe(1)
	})

	it('injected showNative emits ordered lifecycle events without legacy show()-only pair', async () => {
		const state = eligibleState(NOW)
		await tryShowInterstitial(state, 'schedule_share_return', {
			now: NOW,
			isDev: true,
			showNative: async () => undefined,
		})
		const names = (analytics.trackEvent as jest.Mock).mock.calls.map(
			(call) => call[0],
		)
		expect(names).toContain(ANALYTICS_EVENTS.interstitialRequested)
		expect(names).toContain(ANALYTICS_EVENTS.interstitialLoaded)
		expect(names).toContain(ANALYTICS_EVENTS.interstitialShown)
		expect(names).toContain(ANALYTICS_EVENTS.interstitialImpression)
		expect(names).toContain(ANALYTICS_EVENTS.interstitialDismissed)
		expect(names).not.toContain(ANALYTICS_EVENTS.adImpression)
		const shownIdx = names.indexOf(ANALYTICS_EVENTS.interstitialShown)
		const impressionIdx = names.indexOf(
			ANALYTICS_EVENTS.interstitialImpression,
		)
		const dismissedIdx = names.indexOf(
			ANALYTICS_EVENTS.interstitialDismissed,
		)
		expect(shownIdx).toBeLessThan(impressionIdx)
		expect(impressionIdx).toBeLessThan(dismissedIdx)
	})
})
