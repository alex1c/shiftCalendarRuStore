/**
 * Interstitial load/show controller — policy first, native second.
 * Failures never throw to product UI.
 */

import { getActiveStoreId } from '@/src/config/active-store'
import { trackEvent } from '@/src/analytics/analytics'
import { ANALYTICS_EVENTS } from '@/src/analytics/events'

import { resolveInterstitialUnitId } from './adsConfig'
import {
	consumeLaunchOpportunity,
	evaluateInterstitialEligibility,
	markInterstitialShown,
	type AdsSessionState,
	type InterstitialTrigger,
} from './adsSessionPolicy'
import { loadYandexAds } from './yandexAdsNative'

export type ShowInterstitialResult =
	| { shown: true }
	| { shown: false; reason: string }

function normalizeErrorCategory (error: unknown): string {
	if (error instanceof Error && error.message) {
		const msg = error.message.toLowerCase()
		if (msg.includes('no fill') || msg.includes('nofill')) {
			return 'no_fill'
		}
		if (msg.includes('network')) {
			return 'network'
		}
		if (msg.includes('timeout')) {
			return 'timeout'
		}
		return 'sdk_error'
	}
	return 'unknown'
}

/**
 * Attempt to show one interstitial when policy allows.
 * Returns an updated session state (caller must store it).
 */
export async function tryShowInterstitial (
	state: AdsSessionState,
	trigger: InterstitialTrigger,
	options: {
		isDev?: boolean
		now?: number
		/** Injected for unit tests — skip native when provided. */
		showNative?: (unitId: string) => Promise<void>
		/**
		 * Rechecked after async load. When true, the ad must not display
		 * (withdrawal / pending / channel disabled mid-flight).
		 */
		shouldAbort?: () => boolean
	} = {},
): Promise<{ result: ShowInterstitialResult; state: AdsSessionState }> {
	const now = options.now ?? Date.now()
	const store = getActiveStoreId()

	trackEvent(ANALYTICS_EVENTS.adOpportunity, {
		store,
		format: 'interstitial',
		trigger,
		outcome: 'evaluated',
	})

	const decision = evaluateInterstitialEligibility(state, trigger, now)
	if (!decision.allowed) {
		trackEvent(ANALYTICS_EVENTS.interstitialSkipped, {
			store,
			format: 'interstitial',
			trigger,
			outcome: decision.reason,
		})
		let next = state
		if (trigger === 'launch_threshold') {
			next = consumeLaunchOpportunity(state)
		}
		return {
			result: { shown: false, reason: decision.reason },
			state: next,
		}
	}

	if (options.shouldAbort?.()) {
		return {
			result: { shown: false, reason: 'consent_aborted' },
			state:
				trigger === 'launch_threshold'
					? consumeLaunchOpportunity(state)
					: state,
		}
	}

	const unitId = resolveInterstitialUnitId(
		options.isDev ?? __DEV__,
		trigger,
	)
	if (!unitId) {
		trackEvent(ANALYTICS_EVENTS.adNoFill, {
			store,
			format: 'interstitial',
			trigger,
			outcome: 'ads_disabled_or_unconfigured',
		})
		return {
			result: { shown: false, reason: 'ads_disabled_or_unconfigured' },
			state:
				trigger === 'launch_threshold'
					? consumeLaunchOpportunity(state)
					: state,
		}
	}

	trackEvent(ANALYTICS_EVENTS.adRequest, {
		store,
		format: 'interstitial',
		trigger,
		outcome: 'requested',
	})

	try {
		if (options.showNative) {
			await options.showNative(unitId)
		} else {
			const sdk = loadYandexAds()
			if (!sdk) {
				return {
					result: { shown: false, reason: 'sdk_unavailable' },
					state:
						trigger === 'launch_threshold'
							? consumeLaunchOpportunity(state)
							: state,
				}
			}
			const loader = await sdk.InterstitialAdLoader.create()
			const ad = await loader.loadAd({ adUnitId: unitId })
			trackEvent(ANALYTICS_EVENTS.adLoaded, {
				store,
				format: 'interstitial',
				trigger,
				outcome: 'loaded',
			})
			if (options.shouldAbort?.()) {
				return {
					result: { shown: false, reason: 'consent_aborted_after_load' },
					state:
						trigger === 'launch_threshold'
							? consumeLaunchOpportunity(state)
							: state,
				}
			}
			await ad.show()
		}
		trackEvent(ANALYTICS_EVENTS.adImpression, {
			store,
			format: 'interstitial',
			trigger,
			outcome: 'shown',
		})
		trackEvent(ANALYTICS_EVENTS.interstitialDismissed, {
			store,
			format: 'interstitial',
			trigger,
			outcome: 'dismissed',
		})
		return {
			result: { shown: true },
			state: markInterstitialShown(state, now),
		}
	} catch (error) {
		const category = normalizeErrorCategory(error)
		trackEvent(
			category === 'no_fill'
				? ANALYTICS_EVENTS.adNoFill
				: ANALYTICS_EVENTS.adError,
			{
				store,
				format: 'interstitial',
				trigger,
				outcome: category,
			},
		)
		return {
			result: { shown: false, reason: 'load_or_show_failed' },
			state:
				trigger === 'launch_threshold'
					? consumeLaunchOpportunity(state)
					: state,
		}
	}
}
