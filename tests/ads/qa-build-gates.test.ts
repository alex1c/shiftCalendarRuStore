/**
 * Internal QA APK compile-time gates — must never activate in production.
 */

import {
	isAdsTestMode,
	isInternalQaBuild,
	isQaCommercialAdsVerificationEnabled,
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
import { setAppVariantForTests } from '@/src/config/app-identity'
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
		setAppVariantForTests(null)
		setActiveStoreIdForTests('rustore')
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: false,
			yandexUserConsent: false,
		})
	})

	afterEach(() => {
		setAppVariantForTests(null)
		setActiveStoreIdForTests(null)
		resetOptionalSdkSyncForTests()
	})

	it('detects internal QA build from authoritative qa identity', () => {
		setAppVariantForTests('qa')
		expect(isInternalQaBuild()).toBe(true)
		expect(isAdsTestMode(false)).toBe(true)
		setAppVariantForTests('production')
		expect(isInternalQaBuild()).toBe(false)
		expect(isAdsTestMode(false)).toBe(false)
		setAppVariantForTests('development')
		withEnv({ EXPO_PUBLIC_APP_VARIANT: undefined }, () => {
			expect(isInternalQaBuild()).toBe(false)
		})
	})

	it('resolves demo banner units on QA APK even when isDev is false', () => {
		setAppVariantForTests('qa')
		withEnv(
			{
				EXPO_PUBLIC_APP_VARIANT: 'qa',
				EXPO_PUBLIC_QA_DEMO_ADS: '1',
				EXPO_PUBLIC_QA_COMMERCIAL_ADS: undefined,
			},
			() => {
				expect(resolveBannerUnitId('calendar', false)).toBe(
					YANDEX_DEMO_UNITS.banner,
				)
				expect(resolveAdRuntimeVariant('qa', false)).toBe('development')
			},
		)
	})

	it('QA commercial verification uses Google Play production units', () => {
		setAppVariantForTests('qa')
		setActiveStoreIdForTests('googleplay')
		withEnv(
			{
				EXPO_PUBLIC_APP_VARIANT: 'qa',
				EXPO_PUBLIC_QA_DEMO_ADS: undefined,
				EXPO_PUBLIC_QA_COMMERCIAL_ADS: '1',
			},
			() => {
				expect(isQaCommercialAdsVerificationEnabled(false)).toBe(true)
				expect(isAdsTestMode(false)).toBe(false)
				expect(resolveBannerUnitId('calendar', false)).toBe(
					'R-M-20020358-7',
				)
			},
		)
	})

	it('never enables QA commercial ads on production identity', () => {
		setAppVariantForTests('production')
		withEnv({ EXPO_PUBLIC_QA_COMMERCIAL_ADS: '1' }, () => {
			expect(isQaCommercialAdsVerificationEnabled(false)).toBe(false)
		})
	})

	it('resolves Google Play production banner when monetized channel is on', () => {
		setAppVariantForTests('production')
		setActiveStoreIdForTests('googleplay')
		withEnv(
			{
				EXPO_PUBLIC_APP_VARIANT: undefined,
				EXPO_PUBLIC_QA_DEMO_ADS: undefined,
			},
			() => {
				expect(isQaDemoAdsOverrideEnabled(false)).toBe(false)
				expect(resolveBannerUnitId('calendar', false)).toBe(
					'R-M-20020358-7',
				)
			},
		)
	})

	it('allows Google Play demo channel only on QA APK with override flag', () => {
		setAppVariantForTests('qa')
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
		setAppVariantForTests('qa')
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
		setAppVariantForTests('production')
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
		setAppVariantForTests('qa')
		withEnv(
			{
				EXPO_PUBLIC_APP_VARIANT: 'qa',
				EXPO_PUBLIC_QA_INTERSTITIAL_COOLDOWN_MS: '5000',
			},
			() => {
				expect(getInterstitialGlobalCooldownMs()).toBe(5000)
			},
		)
		setAppVariantForTests('production')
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
