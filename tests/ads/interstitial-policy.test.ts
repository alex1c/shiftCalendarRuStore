/**
 * Ads session / interstitial policy unit tests (Phase 3 unified triggers).
 */

import {
	isAdsTestMode,
	resolveBannerUnitId,
	resolveInterstitialUnitId,
	YANDEX_DEMO_UNITS,
	YANDEX_PRODUCTION_UNITS,
} from '@/src/ads/adsConfig'
import {
	createAdsSessionState,
	enterProtectedFlow,
	evaluateInterstitialEligibility,
	exitProtectedFlow,
	INTERSTITIAL_GLOBAL_COOLDOWN_MS,
	INTERSTITIAL_MAX_PER_SESSION,
	markInterstitialShown,
	recordAdsInteraction,
	setOnboardingActive,
	setPendingLaunchOpportunity,
} from '@/src/ads/adsSessionPolicy'
import { tryShowInterstitial } from '@/src/ads/interstitialController'
import {
	applyColdLaunchIncrement,
	pickLaunchThreshold,
	LAUNCH_THRESHOLD_MAX,
	LAUNCH_THRESHOLD_MIN,
} from '@/src/ads/launchCounter'
import { setActiveStoreIdForTests } from '@/src/config/active-store'
import {
	applyOptionalSdkPermissionsSync,
	resetOptionalSdkSyncForTests,
} from '@/src/privacy/optional-sdk-sync'

const NOW = 1_700_000_000_000

function eligibleState (now: number) {
	let state = createAdsSessionState({
		now,
		isFirstLaunchSession: false,
	})
	state = recordAdsInteraction(state, 2)
	state = {
		...state,
		lastInterstitialAt: null,
		interstitialCountThisSession: 0,
		pendingLaunchOpportunity: true,
	}
	return state
}

describe('ads interstitial policy', () => {
	beforeEach(() => {
		setActiveStoreIdForTests('rustore')
		resetOptionalSdkSyncForTests()
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: true,
			yandexUserConsent: false,
		})
	})

	afterEach(() => {
		setActiveStoreIdForTests(null)
	})

	it('allows share return then enforces session cap / cooldown', async () => {
		let state = eligibleState(NOW)
		const first = await tryShowInterstitial(state, 'schedule_share_return', {
			now: NOW,
			isDev: true,
			showNative: async () => undefined,
		})
		expect(first.result.shown).toBe(true)
		state = first.state
		expect(state.interstitialCountThisSession).toBe(1)

		const second = await tryShowInterstitial(state, 'schedule_share_return', {
			now: NOW + 1_000,
			isDev: true,
			showNative: async () => undefined,
		})
		expect(second.result.shown).toBe(false)
		if (!second.result.shown) {
			expect(second.result.reason).toBe('global_cooldown')
		}
	})

	it('shares global cooldown and session cap across share and launch triggers', async () => {
		// Phase R1: distinct unit IDs (-5 vs -13) must still share frequency policy.
		expect(INTERSTITIAL_GLOBAL_COOLDOWN_MS).toBe(90_000)
		expect(INTERSTITIAL_MAX_PER_SESSION).toBe(5)

		let state = eligibleState(NOW)
		const share = await tryShowInterstitial(state, 'schedule_share_return', {
			now: NOW,
			isDev: true,
			showNative: async () => undefined,
		})
		expect(share.result.shown).toBe(true)
		state = setPendingLaunchOpportunity(share.state, true)

		const launchDuringCooldown = await tryShowInterstitial(
			state,
			'launch_threshold',
			{
				now: NOW + 1_000,
				isDev: true,
				showNative: async () => undefined,
			},
		)
		expect(launchDuringCooldown.result.shown).toBe(false)
		if (!launchDuringCooldown.result.shown) {
			expect(launchDuringCooldown.result.reason).toBe('global_cooldown')
		}

		// After five shows of either trigger, launch is session-capped.
		state = eligibleState(NOW)
		for (let i = 0; i < INTERSTITIAL_MAX_PER_SESSION; i += 1) {
			state = markInterstitialShown(
				state,
				NOW + i * (INTERSTITIAL_GLOBAL_COOLDOWN_MS + 1),
			)
		}
		state = setPendingLaunchOpportunity(state, true)
		expect(
			evaluateInterstitialEligibility(
				state,
				'launch_threshold',
				NOW + INTERSTITIAL_MAX_PER_SESSION * INTERSTITIAL_GLOBAL_COOLDOWN_MS,
			),
		).toEqual({ allowed: false, reason: 'session_cap' })
		expect(
			evaluateInterstitialEligibility(
				state,
				'schedule_share_return',
				NOW + INTERSTITIAL_MAX_PER_SESSION * INTERSTITIAL_GLOBAL_COOLDOWN_MS,
			),
		).toEqual({ allowed: false, reason: 'session_cap' })
	})

	it('rejects legacy statistics_viewed trigger', () => {
		const state = eligibleState(NOW)
		const decision = evaluateInterstitialEligibility(
			state,
			'statistics_viewed',
			NOW,
		)
		expect(decision).toEqual({
			allowed: false,
			reason: 'unsupported_or_legacy_trigger',
		})
	})

	it('blocks interstitial on first launch session', () => {
		const state = {
			...eligibleState(NOW),
			isFirstLaunchSession: true,
		}
		const decision = evaluateInterstitialEligibility(
			state,
			'schedule_share_return',
			NOW,
		)
		expect(decision).toEqual({
			allowed: false,
			reason: 'first_launch_session',
		})
	})

	it('blocks interstitial in protected flows', () => {
		let state = eligibleState(NOW)
		state = enterProtectedFlow(state)
		expect(
			evaluateInterstitialEligibility(state, 'schedule_share_return', NOW),
		).toEqual({ allowed: false, reason: 'protected_flow' })
		state = exitProtectedFlow(state)
		expect(
			evaluateInterstitialEligibility(state, 'schedule_share_return', NOW)
				.allowed,
		).toBe(true)
	})

	it('requires pending launch opportunity for launch_threshold', () => {
		const state = {
			...eligibleState(NOW),
			pendingLaunchOpportunity: false,
		}
		expect(
			evaluateInterstitialEligibility(state, 'launch_threshold', NOW),
		).toEqual({ allowed: false, reason: 'no_launch_opportunity' })
	})

	it('enforces max per session', () => {
		let state = eligibleState(NOW)
		for (let i = 0; i < INTERSTITIAL_MAX_PER_SESSION; i += 1) {
			state = markInterstitialShown(
				state,
				NOW + i * (INTERSTITIAL_GLOBAL_COOLDOWN_MS + 1),
			)
		}
		expect(
			evaluateInterstitialEligibility(
				setPendingLaunchOpportunity(state, true),
				'launch_threshold',
				NOW + INTERSTITIAL_MAX_PER_SESSION * INTERSTITIAL_GLOBAL_COOLDOWN_MS,
			),
		).toEqual({ allowed: false, reason: 'session_cap' })
	})

	it('blocks while onboarding', () => {
		let state = eligibleState(NOW)
		state = setOnboardingActive(state, true)
		expect(
			evaluateInterstitialEligibility(state, 'schedule_share_return', NOW),
		).toEqual({ allowed: false, reason: 'onboarding_active' })
	})
})

describe('launch counter', () => {
	it('picks thresholds in [LAUNCH_THRESHOLD_MIN, LAUNCH_THRESHOLD_MAX]', () => {
		for (let i = 0; i < 40; i += 1) {
			const value = pickLaunchThreshold(() => i / 40)
			expect(value).toBeGreaterThanOrEqual(LAUNCH_THRESHOLD_MIN)
			expect(value).toBeLessThanOrEqual(LAUNCH_THRESHOLD_MAX)
		}
	})

	it('resets count and picks new threshold when crossed', () => {
		const result = applyColdLaunchIncrement(
			{
				schemaVersion: 1,
				launchCount: 9,
				nextThreshold: 10,
			},
			() => 0,
		)
		expect(result.thresholdReached).toBe(true)
		expect(result.state.launchCount).toBe(0)
		expect(result.state.nextThreshold).toBe(LAUNCH_THRESHOLD_MIN)
	})
})

describe('ads config façade', () => {
	it('uses demo units in test mode', () => {
		expect(isAdsTestMode(true)).toBe(true)
		expect(YANDEX_PRODUCTION_UNITS.interstitial).toMatch(/^R-M-/)
		expect(YANDEX_DEMO_UNITS.banner).toContain('demo')
	})

	it('resolves Google Play production units when channel and consent allow', () => {
		setActiveStoreIdForTests('googleplay')
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: true,
			yandexUserConsent: false,
		})
		expect(resolveBannerUnitId('calendar', false)).toBe('R-M-20020358-7')
		expect(resolveInterstitialUnitId(false, 'schedule_share_return')).toBe(
			'R-M-20020358-11',
		)
		setActiveStoreIdForTests(null)
	})
})
