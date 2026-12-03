/**
 * P1-1 — Authoritative production identity hard-denies conflicting QA flags.
 * Reproduces the Codex Checkpoint A scenario exactly.
 */

import {
	areStoreAdsChannelEnabled,
	isAdsTestMode,
	isInternalQaBuild,
	isQaDemoAdsOverrideEnabled,
	resolveBannerUnitId,
	resolveInterstitialUnitId,
} from '@/src/ads/adsConfig'
import { YANDEX_DEMO_UNITS } from '@/src/config/ads'
import {
	hasConflictingQaPublicFlags,
	resolveAuthoritativeAppVariant,
	setAppVariantForTests,
} from '@/src/config/app-identity'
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

describe('P1-1 production identity vs conflicting QA flags', () => {
	beforeEach(() => {
		resetOptionalSdkSyncForTests()
		setAppVariantForTests(null)
		setActiveStoreIdForTests(null)
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: true,
			yandexUserConsent: false,
		})
	})

	afterEach(() => {
		setAppVariantForTests(null)
		setActiveStoreIdForTests(null)
		resetOptionalSdkSyncForTests()
	})

	it('resolves production from embedded identity without test-only override', () => {
		setAppVariantForTests(null)
		withEnv(
			{
				APP_VARIANT: 'production',
				EXPO_PUBLIC_APP_VARIANT: 'qa',
				EXPO_PUBLIC_QA_DEMO_ADS: '1',
			},
			() => {
				expect(
					resolveAuthoritativeAppVariant({
						embedded: 'production',
						appVariantEnv: 'production',
						expoPublicVariant: 'qa',
						isDev: false,
					}),
				).toBe('production')
				expect(
					hasConflictingQaPublicFlags(
						resolveAuthoritativeAppVariant({
							embedded: 'production',
							isDev: false,
						}),
					),
				).toBe(true)
			},
		)
	})

	it('Codex scenario: production identity ignores QA demo flags on Play', () => {
		setAppVariantForTests('production')
		setActiveStoreIdForTests('googleplay')
		withEnv(
			{
				APP_VARIANT: 'production',
				EXPO_PUBLIC_APP_VARIANT: 'qa',
				EXPO_PUBLIC_QA_DEMO_ADS: '1',
			},
			() => {
				expect(resolveAuthoritativeAppVariant()).toBe('production')
				expect(hasConflictingQaPublicFlags()).toBe(true)
				expect(isInternalQaBuild()).toBe(false)
				expect(isAdsTestMode(false)).toBe(false)
				expect(isQaDemoAdsOverrideEnabled(false)).toBe(false)
				// Monetized channel is on; still must never resolve demo units.
				expect(areStoreAdsChannelEnabled()).toBe(true)
				expect(resolveBannerUnitId('calendar', false)).toBe(
					'R-M-20020358-7',
				)
				expect(
					resolveInterstitialUnitId(false, 'schedule_share_return'),
				).toBe('R-M-20020358-11')
				expect(resolveBannerUnitId('calendar', false)).not.toBe(
					YANDEX_DEMO_UNITS.banner,
				)
			},
		)
	})

	it('keeps RuStore production channel on without demo units under conflict', () => {
		setAppVariantForTests('production')
		setActiveStoreIdForTests('rustore')
		withEnv(
			{
				APP_VARIANT: 'production',
				EXPO_PUBLIC_APP_VARIANT: 'qa',
				EXPO_PUBLIC_QA_DEMO_ADS: '1',
			},
			() => {
				expect(areStoreAdsChannelEnabled()).toBe(true)
				expect(isAdsTestMode(false)).toBe(false)
				const unit = resolveBannerUnitId('calendar', false)
				expect(unit).not.toBeNull()
				expect(unit).not.toBe(YANDEX_DEMO_UNITS.banner)
			},
		)
	})

	it('preserves standalone QA APK demo path for both stores', () => {
		setAppVariantForTests('qa')
		withEnv(
			{
				APP_VARIANT: 'qa',
				EXPO_PUBLIC_APP_VARIANT: 'qa',
				EXPO_PUBLIC_QA_DEMO_ADS: '1',
			},
			() => {
				expect(isInternalQaBuild()).toBe(true)
				expect(isAdsTestMode(false)).toBe(true)
				setActiveStoreIdForTests('rustore')
				expect(resolveBannerUnitId('calendar', false)).toBe(
					YANDEX_DEMO_UNITS.banner,
				)
				setActiveStoreIdForTests('googleplay')
				expect(isQaDemoAdsOverrideEnabled(false)).toBe(true)
				expect(resolveBannerUnitId('calendar', false)).toBe(
					YANDEX_DEMO_UNITS.banner,
				)
			},
		)
	})

	it('development Metro may use demo when not production identity', () => {
		setAppVariantForTests('development')
		setActiveStoreIdForTests('googleplay')
		withEnv(
			{
				EXPO_PUBLIC_APP_VARIANT: undefined,
				EXPO_PUBLIC_QA_DEMO_ADS: '1',
			},
			() => {
				expect(isQaDemoAdsOverrideEnabled(true)).toBe(true)
				expect(isQaDemoAdsOverrideEnabled(false)).toBe(false)
			},
		)
	})
})
