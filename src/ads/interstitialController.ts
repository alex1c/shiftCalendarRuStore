/**
 * Interstitial load/show controller — policy first, native second.
 * Failures never throw to product UI.
 *
 * After async load, eligibility is re-evaluated against the *current*
 * session state (not the stale snapshot from request start). Impression /
 * cooldown fields are merged into that current state so newer lifecycle
 * flags (protected, keyboard, background, share) are never overwritten.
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
 * Merge impression/cooldown (or launch-consume) fields into the authoritative
 * current session without clobbering newer lifecycle flags.
 */
export function mergeInterstitialOutcome (
	current: AdsSessionState,
	outcome: Pick<
		AdsSessionState,
		| 'interstitialCountThisSession'
		| 'lastInterstitialAt'
		| 'pendingLaunchOpportunity'
	>,
): AdsSessionState {
	return {
		...current,
		interstitialCountThisSession: outcome.interstitialCountThisSession,
		lastInterstitialAt: outcome.lastInterstitialAt,
		pendingLaunchOpportunity: outcome.pendingLaunchOpportunity,
	}
}

function resolveLiveState (
	fallback: AdsSessionState,
	getCurrentState?: () => AdsSessionState,
): AdsSessionState {
	return getCurrentState ? getCurrentState() : fallback
}

/**
 * Attempt to show one interstitial when policy allows.
 * Returns an updated session state (caller must merge/store it carefully).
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
		 * Invoked after async load completes and before the pre-show
		 * eligibility re-check (tests mutate live session here).
		 */
		onAfterLoad?: () => void | Promise<void>
		/**
		 * Rechecked after async load. When true, the ad must not display
		 * (withdrawal / pending / channel disabled mid-flight).
		 */
		shouldAbort?: () => boolean
		/**
		 * Authoritative live session. Used to re-check eligibility immediately
		 * before show() so stale snapshots cannot bypass protected flows.
		 */
		getCurrentState?: () => AdsSessionState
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
		const live = resolveLiveState(state, options.getCurrentState)
		const next =
			trigger === 'launch_threshold'
				? mergeInterstitialOutcome(live, consumeLaunchOpportunity(live))
				: live
		return {
			result: { shown: false, reason: decision.reason },
			state: next,
		}
	}

	if (options.shouldAbort?.()) {
		const live = resolveLiveState(state, options.getCurrentState)
		return {
			result: { shown: false, reason: 'consent_aborted' },
			state:
				trigger === 'launch_threshold'
					? mergeInterstitialOutcome(
						live,
						consumeLaunchOpportunity(live),
					)
					: live,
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
		const live = resolveLiveState(state, options.getCurrentState)
		return {
			result: { shown: false, reason: 'ads_disabled_or_unconfigured' },
			state:
				trigger === 'launch_threshold'
					? mergeInterstitialOutcome(
						live,
						consumeLaunchOpportunity(live),
					)
					: live,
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
			// Simulate async load gap, then re-check live eligibility.
			await Promise.resolve()
			if (options.onAfterLoad) {
				await options.onAfterLoad()
			}
			const liveBeforeShow = resolveLiveState(state, options.getCurrentState)
			if (options.shouldAbort?.()) {
				return {
					result: { shown: false, reason: 'consent_aborted_after_load' },
					state:
						trigger === 'launch_threshold'
							? mergeInterstitialOutcome(
								liveBeforeShow,
								consumeLaunchOpportunity(liveBeforeShow),
							)
							: liveBeforeShow,
				}
			}
			const recheck = evaluateInterstitialEligibility(
				liveBeforeShow,
				trigger,
				options.now ?? Date.now(),
			)
			if (!recheck.allowed) {
				trackEvent(ANALYTICS_EVENTS.interstitialSkipped, {
					store,
					format: 'interstitial',
					trigger,
					outcome: `stale_${recheck.reason}`,
				})
				return {
					result: { shown: false, reason: `stale_${recheck.reason}` },
					state:
						trigger === 'launch_threshold'
							? mergeInterstitialOutcome(
								liveBeforeShow,
								consumeLaunchOpportunity(liveBeforeShow),
							)
							: liveBeforeShow,
				}
			}
			await options.showNative(unitId)
		} else {
			const sdk = loadYandexAds()
			if (!sdk) {
				const live = resolveLiveState(state, options.getCurrentState)
				return {
					result: { shown: false, reason: 'sdk_unavailable' },
					state:
						trigger === 'launch_threshold'
							? mergeInterstitialOutcome(
								live,
								consumeLaunchOpportunity(live),
							)
							: live,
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
			if (options.onAfterLoad) {
				await options.onAfterLoad()
			}

			const liveBeforeShow = resolveLiveState(state, options.getCurrentState)
			if (options.shouldAbort?.()) {
				return {
					result: { shown: false, reason: 'consent_aborted_after_load' },
					state:
						trigger === 'launch_threshold'
							? mergeInterstitialOutcome(
								liveBeforeShow,
								consumeLaunchOpportunity(liveBeforeShow),
							)
							: liveBeforeShow,
				}
			}
			const recheck = evaluateInterstitialEligibility(
				liveBeforeShow,
				trigger,
				options.now ?? Date.now(),
			)
			if (!recheck.allowed) {
				trackEvent(ANALYTICS_EVENTS.interstitialSkipped, {
					store,
					format: 'interstitial',
					trigger,
					outcome: `stale_${recheck.reason}`,
				})
				return {
					result: { shown: false, reason: `stale_${recheck.reason}` },
					state:
						trigger === 'launch_threshold'
							? mergeInterstitialOutcome(
								liveBeforeShow,
								consumeLaunchOpportunity(liveBeforeShow),
							)
							: liveBeforeShow,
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
		const liveAfter = resolveLiveState(state, options.getCurrentState)
		const shown = markInterstitialShown(liveAfter, now)
		return {
			result: { shown: true },
			state: mergeInterstitialOutcome(liveAfter, shown),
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
		const live = resolveLiveState(state, options.getCurrentState)
		return {
			result: { shown: false, reason: 'load_or_show_failed' },
			state:
				trigger === 'launch_threshold'
					? mergeInterstitialOutcome(
						live,
						consumeLaunchOpportunity(live),
					)
					: live,
		}
	}
}
