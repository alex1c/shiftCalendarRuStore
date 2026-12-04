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
	RUSTORE_LOGICAL_ACTIVE_UNITS,
	RUSTORE_LOGICAL_PLACEMENTS,
	googlePlayProductionAdsConfigured,
	resolveProductionBannerUnitId,
	resolveProductionInterstitialUnitId,
	yandexAdsGooglePlayProduction,
	yandexAdsRustoreProduction,
} from '@/src/config/ads'
import { releaseConfig } from '@/src/config/release'
import {
	ANDROID_PACKAGE_ID,
	PUBLISHED_PRIVACY_POLICY_URL,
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

	it('uses Play listing template marked unverified + published Landing privacy', () => {
		setActiveStoreIdForTests('googleplay')
		const cfg = getActiveStoreConfig()
		expect(cfg.appUrl).toBe(
			`https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE_ID}`,
		)
		expect(cfg.appUrlVerifiedLive).toBe(false)
		expect(cfg.privacyPolicyUrl).toBe(PUBLISHED_PRIVACY_POLICY_URL)
		expect(cfg.privacyPolicyUrlStatus).toBe('published')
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

	it('suppresses unverified Google Play listing href in PDF footer', () => {
		setActiveStoreIdForTests('googleplay')
		const html = buildPdfFooter()
		expect(html).toContain('Мой график смен в Google Play')
		expect(html).not.toContain('play.google.com')
		expect(html).not.toContain('href=')
		expect(html).not.toContain('rustore.ru')
		expect(releaseConfig.pdfAppUrl).toBeNull()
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

	it('applies Phase R1 final RuStore map: banners -3, share -5, launch -13', () => {
		expect(RUSTORE_LOGICAL_PLACEMENTS).toHaveLength(6)
		expect(RUSTORE_LOGICAL_ACTIVE_UNITS.RS_BANNER_CALENDAR).toBe(
			'R-M-20020358-3',
		)
		expect(RUSTORE_LOGICAL_ACTIVE_UNITS.RS_BANNER_OTHER).toBe(
			'R-M-20020358-3',
		)
		expect(RUSTORE_LOGICAL_ACTIVE_UNITS.RS_INTERSTITIAL_SHARE).toBe(
			'R-M-20020358-5',
		)
		expect(RUSTORE_LOGICAL_ACTIVE_UNITS.RS_INTERSTITIAL_LAUNCH).toBe(
			'R-M-20020358-13',
		)
		expect(yandexAdsRustoreProduction.interstitialLaunch).toBe(
			'R-M-20020358-13',
		)
		expect(
			resolveProductionInterstitialUnitId('rustore', 'share'),
		).toBe('R-M-20020358-5')
		expect(
			resolveProductionInterstitialUnitId('rustore', 'launch'),
		).toBe('R-M-20020358-13')
		// Legacy banners stay inventory-only; active map must not use them.
		expect(RUSTORE_BANNER_PLACEMENT_UNITS.calendar).toBe(
			'R-M-20020358-3',
		)
		for (const unit of Object.values(RUSTORE_BANNER_PLACEMENT_UNITS)) {
			expect(unit).toBe('R-M-20020358-3')
			expect(unit).not.toMatch(/R-M-20020358-[124]$/)
		}
		// Must never activate Google Play cabinet IDs on the RuStore map.
		for (const unit of Object.values(RUSTORE_LOGICAL_ACTIVE_UNITS)) {
			expect(unit).not.toMatch(/R-M-20020358-1[0-2]|R-M-20020358-[7-9]/)
		}
	})

	it('configures Google Play cabinet IDs with monetized channel on', () => {
		expect(GOOGLE_PLAY_LOGICAL_PLACEMENTS).toHaveLength(6)
		expect(yandexAdsGooglePlayProduction.GP_BANNER_CALENDAR).toBe(
			'R-M-20020358-7',
		)
		expect(yandexAdsGooglePlayProduction.GP_INTERSTITIAL_SHARE).toBe(
			'R-M-20020358-11',
		)
		expect(yandexAdsGooglePlayProduction.GP_INTERSTITIAL_LAUNCH).toBe(
			'R-M-20020358-12',
		)
		expect(googlePlayProductionAdsConfigured()).toBe(true)
		expect(
			resolveProductionBannerUnitId('calendar', 'googleplay'),
		).toBe('R-M-20020358-7')
		expect(resolveProductionInterstitialUnitId('googleplay', 'share')).toBe(
			'R-M-20020358-11',
		)
		expect(STORE_CONFIGS.googleplay.optionalAdsEnabled).toBe(true)
	})

	it('enables Google Play ads channel; analytics remain consent-gated', () => {
		expect(STORE_CONFIGS.googleplay.optionalAdsEnabled).toBe(true)
		expect(STORE_CONFIGS.googleplay.optionalAnalyticsEnabled).toBe(true)
		expect(
			STORE_CONFIGS.googleplay.futureConsent
				.requiresConsentBeforeOptionalSdks,
		).toBe(true)
		expect(
			STORE_CONFIGS.googleplay.futureConsent
				.restoresPersistedConsentOnColdStart,
		).toBe(true)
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
