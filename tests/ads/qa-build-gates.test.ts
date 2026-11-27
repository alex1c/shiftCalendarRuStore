/**
 * Internal QA APK compile-time gates — must never activate in production.
 */

import {
	isAdsTestMode,
	isInternalQaBuild,
	isQaDemoAdsOverrideEnabled,
	resolveBannerUnitId,
} from '@/src/ads/adsConfig'
import {
	getInterstitialGlobalCooldownMs,
	INTERSTITIAL_GLOBAL_COOLDOWN_MS,
} from '@/src/ads/adsSessionPolicy'
import {
	getLaunchThresholdBounds,
	pickLaunchThreshold,
	LAUNCH_THRESHOLD_MAX,
	LAUNCH_THRESHOLD_MIN,
} from '@/src/ads/launchCounter'
import {
	resolveAdRuntimeVariant,
	YANDEX_DEMO_UNITS,
} from '@/src/config/ads'
import { setActiveStoreIdForTests } from '@/src/config/active-store'
import {
	applyOptionalSdkPermissionsSync,
	resetOptionalSdkSyncForTests,
} from '@/src/privacy/optional-sdk-sync'

function withEnv (
	values: Record<string, string | undefined>,
	run: () => void,
): void {
	const previous: Record<string, string | undefined> = {}
	for (const key of Object.keys(values)) {
		previous[key] = process.env[key]
		const next = values[key]
		if (next === undefined) {
			delete process.env[key]
		} else {
			process.env[key] = next
		}
	}
	try {
		run()
	} finally {
		for (const key of Object.keys(previous)) {
			const restore = previous[key]
			if (restore === undefined) {
				delete process.env[key]
			} else {
				process.env[key] = restore
			}
		}
	}
}

describe('internal QA build gates', () => {
	beforeEach(() => {
		resetOptionalSdkSyncForTests()
		setActiveStoreIdForTests('rustore')
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: false,
		})
	})

	afterEach(() => {
		setActiveStoreIdForTests(null)
		resetOptionalSdkSyncForTests()
	})

	it('detects internal QA build only when EXPO_PUBLIC_APP_VARIANT=qa', () => {
		withEnv({ EXPO_PUBLIC_APP_VARIANT: 'qa' }, () => {
			expect(isInternalQaBuild()).toBe(true)
			expect(isAdsTestMode(false)).toBe(true)
		})
		withEnv({ EXPO_PUBLIC_APP_VARIANT: 'production' }, () => {
			expect(isInternalQaBuild()).toBe(false)
			expect(isAdsTestMode(false)).toBe(false)
		})
		withEnv({ EXPO_PUBLIC_APP_VARIANT: undefined }, () => {
			expect(isInternalQaBuild()).toBe(false)
		})
	})

	it('resolves demo banner units on QA APK even when isDev is false', () => {
		withEnv(
			{
				EXPO_PUBLIC_APP_VARIANT: 'qa',
				EXPO_PUBLIC_QA_DEMO_ADS: '1',
			},
			() => {
				expect(resolveBannerUnitId('calendar', false)).toBe(
					YANDEX_DEMO_UNITS.banner,
				)
				expect(resolveAdRuntimeVariant('qa', false)).toBe('development')
			},
		)
	})

	it('keeps Google Play production resolution null without QA override', () => {
		setActiveStoreIdForTests('googleplay')
		withEnv(
			{
				EXPO_PUBLIC_APP_VARIANT: undefined,
				EXPO_PUBLIC_QA_DEMO_ADS: undefined,
			},
			() => {
				expect(isQaDemoAdsOverrideEnabled(false)).toBe(false)
				expect(resolveBannerUnitId('calendar', false)).toBeNull()
			},
		)
	})

	it('allows Google Play demo channel only on QA APK with override flag', () => {
		setActiveStoreIdForTests('googleplay')
		withEnv(
			{
				EXPO_PUBLIC_APP_VARIANT: 'qa',
				EXPO_PUBLIC_QA_DEMO_ADS: '1',
			},
			() => {
				expect(isQaDemoAdsOverrideEnabled(false)).toBe(true)
				expect(resolveBannerUnitId('calendar', false)).toBe(
					YANDEX_DEMO_UNITS.banner,
				)
			},
		)
	})

	it('pins launch threshold for QA acceleration and restores production bounds', () => {
		withEnv(
			{
				EXPO_PUBLIC_APP_VARIANT: 'qa',
				EXPO_PUBLIC_QA_LAUNCH_THRESHOLD: '2',
			},
			() => {
				expect(getLaunchThresholdBounds()).toEqual({ min: 2, max: 2 })
				expect(pickLaunchThreshold(() => 0.99)).toBe(2)
			},
		)
		withEnv(
			{
				EXPO_PUBLIC_APP_VARIANT: 'production',
				EXPO_PUBLIC_QA_LAUNCH_THRESHOLD: '2',
			},
			() => {
				expect(getLaunchThresholdBounds()).toEqual({
					min: LAUNCH_THRESHOLD_MIN,
					max: LAUNCH_THRESHOLD_MAX,
				})
			},
		)
	})

	it('allows lower interstitial cooldown only on QA APK', () => {
		withEnv(
			{
				EXPO_PUBLIC_APP_VARIANT: 'qa',
				EXPO_PUBLIC_QA_INTERSTITIAL_COOLDOWN_MS: '5000',
			},
			() => {
				expect(getInterstitialGlobalCooldownMs()).toBe(5000)
			},
		)
		withEnv(
			{
				EXPO_PUBLIC_APP_VARIANT: 'production',
				EXPO_PUBLIC_QA_INTERSTITIAL_COOLDOWN_MS: '5000',
			},
			() => {
				expect(getInterstitialGlobalCooldownMs()).toBe(
					INTERSTITIAL_GLOBAL_COOLDOWN_MS,
				)
			},
		)
	})
})
