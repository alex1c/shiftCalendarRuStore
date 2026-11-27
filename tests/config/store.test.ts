/**
 * Multi-store resolution, links, SDK gates, and PDF footer wiring.
 */

import {
	getActiveStoreConfig,
	requiresExplicitStoreId,
	setActiveStoreIdForTests,
} from '@/src/config/active-store'
import {
	GOOGLE_PLAY_LOGICAL_PLACEMENTS,
	RUSTORE_BANNER_PLACEMENT_UNITS,
	googlePlayProductionAdsConfigured,
	resolveProductionBannerUnitId,
	resolveProductionInterstitialUnitId,
	yandexAdsGooglePlayProduction,
	yandexAdsRustoreProduction,
} from '@/src/config/ads'
import { releaseConfig } from '@/src/config/release'
import {
	ANDROID_PACKAGE_ID,
	PLANNED_PRIVACY_POLICY_URL,
	PUBLISHED_RUSTORE_PRIVACY_POLICY_URL,
	STORE_CONFIGS,
	isGooglePlayAppUrl,
	isRustoreAppUrl,
	resolveStoreId,
} from '@/src/config/store'
import { buildPdfFooter } from '@/src/export/buildCalendarPdfHtml'
import { STORAGE_KEYS, STORAGE_SCHEMA_VERSION } from '@/src/storage/keys'

describe('store ID resolution', () => {
	afterEach(() => {
		setActiveStoreIdForTests(null)
	})

	it('defaults to rustore in development when APP_STORE is unset', () => {
		expect(
			resolveStoreId(undefined, {
				requireExplicit: false,
				developmentDefault: 'rustore',
			}),
		).toBe('rustore')
	})

	it('requires explicit store for production', () => {
		expect(requiresExplicitStoreId('production', true)).toBe(true)
		expect(requiresExplicitStoreId(undefined, false)).toBe(true)
		expect(() =>
			resolveStoreId(undefined, { requireExplicit: true }),
		).toThrow(/APP_STORE must be/)
		expect(() => resolveStoreId('', { requireExplicit: true })).toThrow(
			/APP_STORE must be/,
		)
	})

	it('rejects invalid APP_STORE values', () => {
		expect(() =>
			resolveStoreId('amazon', { requireExplicit: true }),
		).toThrow(/APP_STORE must be/)
		expect(() =>
			resolveStoreId('amazon', { requireExplicit: false }),
		).toThrow(/Invalid APP_STORE/)
	})

	it('accepts rustore and googleplay', () => {
		expect(resolveStoreId('rustore', { requireExplicit: true })).toBe(
			'rustore',
		)
		expect(resolveStoreId('googleplay', { requireExplicit: true })).toBe(
			'googleplay',
		)
	})
})

describe('store-specific links', () => {
	afterEach(() => {
		setActiveStoreIdForTests(null)
	})

	it('keeps RuStore catalog + published privacy URLs', () => {
		setActiveStoreIdForTests('rustore')
		const cfg = getActiveStoreConfig()
		expect(cfg.appUrl).toBe(
			`https://www.rustore.ru/catalog/app/${ANDROID_PACKAGE_ID}`,
		)
		expect(cfg.appUrlVerifiedLive).toBe(true)
		expect(cfg.privacyPolicyUrl).toBe(PUBLISHED_RUSTORE_PRIVACY_POLICY_URL)
		expect(cfg.privacyPolicyUrlStatus).toBe('published')
		expect(cfg.otherAppsUrl).toContain('rustore.ru/catalog/developer/')
		expect(isRustoreAppUrl(cfg.appUrl)).toBe(true)
		expect(isGooglePlayAppUrl(cfg.appUrl)).toBe(false)
	})

	it('uses Play listing template marked unverified + planned privacy', () => {
		setActiveStoreIdForTests('googleplay')
		const cfg = getActiveStoreConfig()
		expect(cfg.appUrl).toBe(
			`https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE_ID}`,
		)
		expect(cfg.appUrlVerifiedLive).toBe(false)
		expect(cfg.privacyPolicyUrl).toBe(PLANNED_PRIVACY_POLICY_URL)
		expect(cfg.privacyPolicyUrlStatus).toBe('planned')
		expect(cfg.otherAppsUrl).toBeNull()
		expect(isGooglePlayAppUrl(cfg.appUrl)).toBe(true)
		expect(isRustoreAppUrl(cfg.appUrl)).toBe(false)
	})

	it('does not cross-wire store hosts in STORE_CONFIGS', () => {
		expect(STORE_CONFIGS.rustore.appUrl.includes('play.google.com')).toBe(
			false,
		)
		expect(STORE_CONFIGS.googleplay.appUrl.includes('rustore.ru')).toBe(
			false,
		)
	})
})

describe('PDF footer configuration', () => {
	afterEach(() => {
		setActiveStoreIdForTests(null)
	})

	it('uses RuStore CTA by default in tests', () => {
		setActiveStoreIdForTests('rustore')
		expect(buildPdfFooter()).toContain(releaseConfig.pdfAppUrl)
		expect(buildPdfFooter()).toContain('Мой график смен в RuStore')
	})

	it('switches PDF CTA to Google Play when store is googleplay', () => {
		setActiveStoreIdForTests('googleplay')
		const html = buildPdfFooter()
		expect(html).toContain(
			`https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE_ID}`,
		)
		expect(html).toContain('Мой график смен в Google Play')
		expect(html).not.toContain('rustore.ru')
	})
})

describe('advertising configuration', () => {
	it('preserves RuStore production banner mapping to R-M-20020358-3', () => {
		expect(RUSTORE_BANNER_PLACEMENT_UNITS.calendar).toBe(
			'R-M-20020358-3',
		)
		expect(resolveProductionBannerUnitId('calendar', 'rustore')).toBe(
			'R-M-20020358-3',
		)
		expect(resolveProductionInterstitialUnitId('rustore')).toBe(
			yandexAdsRustoreProduction.interstitial,
		)
		expect(STORE_CONFIGS.rustore.optionalAdsEnabled).toBe(true)
	})

	it('keeps Google Play logical placements without invented block IDs', () => {
		expect(GOOGLE_PLAY_LOGICAL_PLACEMENTS).toHaveLength(6)
		for (const key of GOOGLE_PLAY_LOGICAL_PLACEMENTS) {
			expect(yandexAdsGooglePlayProduction[key]).toBeNull()
		}
		expect(googlePlayProductionAdsConfigured()).toBe(false)
		expect(
			resolveProductionBannerUnitId('calendar', 'googleplay'),
		).toBeNull()
		expect(resolveProductionInterstitialUnitId('googleplay')).toBeNull()
	})

	it('disables Google Play optional ads and analytics until consent', () => {
		expect(STORE_CONFIGS.googleplay.optionalAdsEnabled).toBe(false)
		expect(STORE_CONFIGS.googleplay.optionalAnalyticsEnabled).toBe(false)
		expect(
			STORE_CONFIGS.googleplay.futureConsent
				.requiresConsentBeforeOptionalSdks,
		).toBe(true)
		expect(
			STORE_CONFIGS.googleplay.futureConsent
				.restoresPersistedConsentOnColdStart,
		).toBeNull()
	})
})

describe('storage compatibility', () => {
	it('keeps existing AsyncStorage schema keys and version', () => {
		expect(STORAGE_SCHEMA_VERSION).toBe(3)
		expect(STORAGE_KEYS.schedule).toBe('@shiftcalendar/schedule')
		expect(STORAGE_KEYS.profiles).toBe('@shiftcalendar/profiles')
		expect(STORAGE_KEYS.salary).toBe('@shiftcalendar/salary')
		expect(ANDROID_PACKAGE_ID).toBe(
			'com.calculatorplatform.shiftcalendar',
		)
	})
})
