/**
 * Durable consent persistence, policy, SDK sync, wipe, and race regressions.
 */

import AsyncStorage from '@react-native-async-storage/async-storage'

import {
	clearPersistedPrivacyConsent,
	getConsentStorageKeysForTests,
	isPersistedConsentValidForRestore,
	readPersistedPrivacyConsent,
	resetConsentWriteQueueForTests,
	writePersistedPrivacyConsent,
} from '@/src/privacy/consent-persistence'
import {
	canEnableAds,
	canEnableAnalytics,
	isConsentPending,
	resolveConsentRequirement,
} from '@/src/privacy/consent-policy'
import {
	CONSENT_POLICY_VERSION,
	CONSENT_SCHEMA_VERSION,
} from '@/src/privacy/consent-types'
import {
	applyOptionalSdkPermissionsSync,
	getOptionalSdkPermissions,
	getOptionalSdkSyncGeneration,
	resetOptionalSdkSyncForTests,
} from '@/src/privacy/optional-sdk-sync'
import {
	applyYandexUserConsent,
	resetSdkConsentBridgeForTests,
	resolveYandexUserConsentFlag,
} from '@/src/privacy/sdk-consent-bridge'
import {
	clearAllLocalAppData,
	listAppOwnedAsyncStorageKeys,
} from '@/src/privacy/clear-local-data'
import { sanitizeAnalyticsProperties } from '@/src/analytics/events'
import { setAppVariantForTests } from '@/src/config/app-identity'
import {
	__resetAnalyticsForTests,
	activateAnalytics,
	isAnalyticsDataSendingEnabled,
	setAnalyticsDataSendingEnabled,
	trackEvent,
} from '@/src/analytics/analytics'
import {
	isQaDemoAdsOverrideEnabled,
	resolveBannerUnitId,
} from '@/src/ads/adsConfig'
import { tryShowInterstitial } from '@/src/ads/interstitialController'
import {
	createAdsSessionState,
	evaluateInterstitialEligibility,
} from '@/src/ads/adsSessionPolicy'
import { setActiveStoreIdForTests } from '@/src/config/active-store'
import { ADS_FIRST_LAUNCH_STORAGE_KEY } from '@/src/ads/adsStorageKeys'
import { UI_HINTS_STORAGE_KEY } from '@/src/learning/uiHints'

// eslint-disable-next-line @typescript-eslint/no-require-imports
const yandexAds = require('yandex-mobile-ads') as {
	MobileAds: {
		setUserConsent: jest.Mock
		setLocationConsent: jest.Mock
	}
}

describe('consent persistence', () => {
	beforeEach(async () => {
		resetConsentWriteQueueForTests()
		resetOptionalSdkSyncForTests()
		resetSdkConsentBridgeForTests()
		await clearPersistedPrivacyConsent()
		await AsyncStorage.clear()
		yandexAds.MobileAds.setUserConsent.mockClear()
		yandexAds.MobileAds.setLocationConsent.mockClear()
	})

	it('starts pending with no record', async () => {
		const record = await readPersistedPrivacyConsent()
		expect(record.analytics).toBeNull()
		expect(record.ads).toBeNull()
		expect(isPersistedConsentValidForRestore(record)).toBe(false)
	})

	it('persists independent purpose grants and restores them', async () => {
		await writePersistedPrivacyConsent({
			analytics: 'granted',
			ads: 'denied',
		})
		const record = await readPersistedPrivacyConsent()
		expect(record.analytics).toBe('granted')
		expect(record.ads).toBe('denied')
		expect(record.schemaVersion).toBe(CONSENT_SCHEMA_VERSION)
		expect(record.policyVersion).toBe(CONSENT_POLICY_VERSION)
		expect(isPersistedConsentValidForRestore(record)).toBe(true)
	})

	it('fail-closes on corrupt JSON', async () => {
		const keys = getConsentStorageKeysForTests()
		await AsyncStorage.setItem(keys.main, '{not-json')
		const record = await readPersistedPrivacyConsent()
		expect(record.storageStatus).toBe('corrupt')
		expect(record.analytics).toBeNull()
		expect(record.ads).toBeNull()
	})

	it('rejects missing schemaVersion without silent upgrade', async () => {
		const keys = getConsentStorageKeysForTests()
		await AsyncStorage.setItem(
			keys.main,
			JSON.stringify({
				policyVersion: CONSENT_POLICY_VERSION,
				analytics: 'granted',
				ads: 'granted',
				updatedAtIso: new Date().toISOString(),
			}),
		)
		const record = await readPersistedPrivacyConsent()
		expect(record.storageStatus).toBe('corrupt')
		expect(isPersistedConsentValidForRestore(record)).toBe(false)
	})

	it('rejects missing policyVersion without silent upgrade', async () => {
		const keys = getConsentStorageKeysForTests()
		await AsyncStorage.setItem(
			keys.main,
			JSON.stringify({
				schemaVersion: CONSENT_SCHEMA_VERSION,
				analytics: 'granted',
				ads: 'granted',
				updatedAtIso: new Date().toISOString(),
			}),
		)
		const record = await readPersistedPrivacyConsent()
		expect(record.storageStatus).toBe('corrupt')
	})

	it('rejects outdated policyVersion and forces re-consent', async () => {
		const keys = getConsentStorageKeysForTests()
		await AsyncStorage.setItem(
			keys.main,
			JSON.stringify({
				schemaVersion: CONSENT_SCHEMA_VERSION,
				policyVersion: CONSENT_POLICY_VERSION - 1,
				analytics: 'granted',
				ads: 'granted',
				updatedAtIso: new Date().toISOString(),
			}),
		)
		const record = await readPersistedPrivacyConsent()
		expect(record.policyVersion).toBe(CONSENT_POLICY_VERSION - 1)
		expect(isPersistedConsentValidForRestore(record)).toBe(false)
	})

	it('rejects malformed purpose values', async () => {
		const keys = getConsentStorageKeysForTests()
		await AsyncStorage.setItem(
			keys.main,
			JSON.stringify({
				schemaVersion: CONSENT_SCHEMA_VERSION,
				policyVersion: CONSENT_POLICY_VERSION,
				analytics: 'maybe',
				ads: 'granted',
				updatedAtIso: new Date().toISOString(),
			}),
		)
		const record = await readPersistedPrivacyConsent()
		expect(record.storageStatus).toBe('corrupt')
	})

	it('overlays deny journal over older grants', async () => {
		await writePersistedPrivacyConsent({
			analytics: 'granted',
			ads: 'granted',
		})
		const keys = getConsentStorageKeysForTests()
		await AsyncStorage.setItem(
			keys.denyIntent,
			JSON.stringify({
				schemaVersion: CONSENT_SCHEMA_VERSION,
				policyVersion: CONSENT_POLICY_VERSION,
				analytics: 'denied',
				ads: 'denied',
				updatedAtIso: new Date().toISOString(),
			}),
		)
		const record = await readPersistedPrivacyConsent()
		expect(record.analytics).toBe('denied')
		expect(record.ads).toBe('denied')
	})

	it('serializes concurrent writes so the last decision wins', async () => {
		const first = writePersistedPrivacyConsent({
			analytics: 'granted',
			ads: 'granted',
		})
		const second = writePersistedPrivacyConsent({
			analytics: 'denied',
			ads: 'denied',
		})
		await Promise.all([first, second])
		const record = await readPersistedPrivacyConsent()
		expect(record.analytics).toBe('denied')
		expect(record.ads).toBe('denied')
	})

	it('does not revive grants when only a deny journal remains (partial write)', async () => {
		const keys = getConsentStorageKeysForTests()
		// Simulate: denial journal committed, main grant record scrubbed/missing.
		await AsyncStorage.setItem(
			keys.denyIntent,
			JSON.stringify({
				schemaVersion: CONSENT_SCHEMA_VERSION,
				policyVersion: CONSENT_POLICY_VERSION,
				analytics: 'denied',
				ads: 'denied',
				updatedAtIso: new Date().toISOString(),
			}),
		)
		await AsyncStorage.removeItem(keys.main)
		const record = await readPersistedPrivacyConsent()
		expect(record.analytics).toBe('denied')
		expect(record.ads).toBe('denied')
		expect(isPersistedConsentValidForRestore(record)).toBe(true)
	})

	it('deny journal overrides a stale main grant left after interrupted withdrawal', async () => {
		const keys = getConsentStorageKeysForTests()
		await AsyncStorage.setItem(
			keys.main,
			JSON.stringify({
				schemaVersion: CONSENT_SCHEMA_VERSION,
				policyVersion: CONSENT_POLICY_VERSION,
				analytics: 'granted',
				ads: 'granted',
				updatedAtIso: new Date().toISOString(),
			}),
		)
		await AsyncStorage.setItem(
			keys.denyIntent,
			JSON.stringify({
				schemaVersion: CONSENT_SCHEMA_VERSION,
				policyVersion: CONSENT_POLICY_VERSION,
				analytics: 'denied',
				ads: 'denied',
				updatedAtIso: new Date().toISOString(),
			}),
		)
		const record = await readPersistedPrivacyConsent()
		expect(record.analytics).toBe('denied')
		expect(record.ads).toBe('denied')
	})
})

describe('consent policy', () => {
	it('uses durable restore for production Google Play and RuStore', () => {
		delete process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP
		const play = resolveConsentRequirement({
			storeId: 'googleplay',
			isProductionRuntime: true,
		})
		expect(play.requiresExplicitConsent).toBe(true)
		expect(play.restoresPersistedConsentOnColdStart).toBe(true)
		// Phase 9.5: UMP off — first-party Play + availability-first UNKNOWN.
		expect(play.usesGoogleUmp).toBe(false)
		expect(play.isFirstPartyGateOnly).toBe(true)
		expect(play.regional.effectiveMode).toBe('AVAILABILITY_FIRST')
		expect(play.regional.adsServingRequiresExplicitGrant).toBe(false)
		expect(play.regional.serveAdsWhenPersonalizationDenied).toBe(true)
		expect(play.regional.showAdsAvailabilityToggle).toBe(false)
		expect(play.reason).toBe('production_googleplay_first_party')

		const ru = resolveConsentRequirement({
			storeId: 'rustore',
			isProductionRuntime: true,
		})
		expect(ru.restoresPersistedConsentOnColdStart).toBe(true)
		expect(ru.usesGoogleUmp).toBe(false)
		expect(ru.regional.mode).toBe('STANDARD_AD_SUPPORTED')
		expect(ru.regional.showAdsAvailabilityToggle).toBe(false)
		expect(ru.regional.adsServingRequiresExplicitGrant).toBe(false)
	})

	it('Play UNKNOWN availability-first pending only needs ads purpose recorded', () => {
		delete process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP
		const req = resolveConsentRequirement({
			storeId: 'googleplay',
			isProductionRuntime: true,
			playCountryCode: null,
		})
		expect(req.usesGoogleUmp).toBe(false)
		expect(
			isConsentPending({ analytics: null, ads: null }, req),
		).toBe(true)
		expect(
			isConsentPending({ analytics: null, ads: 'denied' }, req),
		).toBe(false)
		expect(
			isConsentPending(
				{ analytics: 'denied', ads: 'granted' },
				req,
			),
		).toBe(false)
		expect(canEnableAds('granted', req)).toBe(true)
		expect(canEnableAds('denied', req)).toBe(true)
		expect(canEnableAds(null, req)).toBe(false)
		expect(canEnableAnalytics('granted', req)).toBe(true)
		expect(canEnableAnalytics('denied', req)).toBe(false)
	})

	it('Play UMP opt-in only when EXPO_PUBLIC_ENABLE_GOOGLE_UMP=1', () => {
		const previous = process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP
		process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP = '1'
		const req = resolveConsentRequirement({
			storeId: 'googleplay',
			isProductionRuntime: true,
		})
		expect(req.usesGoogleUmp).toBe(true)
		expect(req.reason).toBe('production_googleplay_ump')
		expect(
			isConsentPending({ analytics: 'granted', ads: null }, req),
		).toBe(false)
		if (previous === undefined) {
			delete process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP
		} else {
			process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP = previous
		}
	})

	it('Play EEA without UMP requires personalization decision; refuse still serves', () => {
		const previousRegion = process.env.EXPO_PUBLIC_PRIVACY_REGION
		const previousUmp = process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP
		delete process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP
		process.env.EXPO_PUBLIC_PRIVACY_REGION = 'EEA'
		const req = resolveConsentRequirement({
			storeId: 'googleplay',
			isProductionRuntime: true,
			explicitRegion: 'EEA',
		})
		expect(req.usesGoogleUmp).toBe(false)
		expect(req.regional.adsServingRequiresExplicitGrant).toBe(true)
		expect(req.regional.serveAdsWhenPersonalizationDenied).toBe(true)
		expect(req.regional.showAdsAvailabilityToggle).toBe(false)
		expect(
			isConsentPending({ analytics: null, ads: null }, req),
		).toBe(true)
		expect(
			isConsentPending(
				{ analytics: 'granted', ads: 'denied' },
				req,
			),
		).toBe(false)
		expect(canEnableAds('denied', req)).toBe(true)
		expect(canEnableAds('granted', req)).toBe(true)
		if (previousRegion === undefined) {
			delete process.env.EXPO_PUBLIC_PRIVACY_REGION
		} else {
			process.env.EXPO_PUBLIC_PRIVACY_REGION = previousRegion
		}
		if (previousUmp === undefined) {
			delete process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP
		} else {
			process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP = previousUmp
		}
	})

	it('RuStore STANDARD only requires monetization notice ack for ads serving', () => {
		const req = resolveConsentRequirement({
			storeId: 'rustore',
			isProductionRuntime: true,
		})
		expect(isConsentPending({ analytics: null, ads: null }, req)).toBe(
			true,
		)
		expect(
			isConsentPending({ analytics: null, ads: 'granted' }, req),
		).toBe(false)
		expect(canEnableAds(null, req)).toBe(false)
		expect(canEnableAds('granted', req)).toBe(true)
		expect(canEnableAnalytics(null, req)).toBe(false)
	})
})

describe('sdk consent bridge', () => {
	beforeEach(() => {
		resetSdkConsentBridgeForTests()
		yandexAds.MobileAds.setUserConsent.mockClear()
	})

	it('treats null / pending as false user consent', () => {
		expect(resolveYandexUserConsentFlag(null)).toBe(false)
		expect(resolveYandexUserConsentFlag('denied')).toBe(false)
		expect(resolveYandexUserConsentFlag('granted')).toBe(true)
		applyYandexUserConsent(null)
		expect(yandexAds.MobileAds.setUserConsent).toHaveBeenCalledWith(false)
	})
})

describe('optional SDK sync + ads gate', () => {
	afterEach(() => {
		setActiveStoreIdForTests(null)
		resetOptionalSdkSyncForTests()
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: true,
			yandexUserConsent: false,
		})
	})

	it('blocks banner units when ads consent withdrawn', () => {
		setActiveStoreIdForTests('rustore')
		applyOptionalSdkPermissionsSync({
			adsAllowed: false,
			analyticsAllowed: true,
			yandexUserConsent: false,
		})
		expect(getOptionalSdkPermissions().adsAllowed).toBe(false)
		expect(resolveBannerUnitId('calendar', false)).toBeNull()
	})

	it('resolves Google Play production banners when consent grants ads', () => {
		setActiveStoreIdForTests('googleplay')
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: true,
			yandexUserConsent: false,
		})
		expect(resolveBannerUnitId('calendar', false)).toBe('R-M-20020358-7')
	})

	it('QA demo ads override is impossible in non-dev production-like builds', () => {
		const previousDemo = process.env.EXPO_PUBLIC_QA_DEMO_ADS
		const previousVariant = process.env.EXPO_PUBLIC_APP_VARIANT
		process.env.EXPO_PUBLIC_QA_DEMO_ADS = '1'
		delete process.env.EXPO_PUBLIC_APP_VARIANT
		try {
			expect(isQaDemoAdsOverrideEnabled(false)).toBe(false)
		} finally {
			if (previousDemo === undefined) {
				delete process.env.EXPO_PUBLIC_QA_DEMO_ADS
			} else {
				process.env.EXPO_PUBLIC_QA_DEMO_ADS = previousDemo
			}
			if (previousVariant === undefined) {
				delete process.env.EXPO_PUBLIC_APP_VARIANT
			} else {
				process.env.EXPO_PUBLIC_APP_VARIANT = previousVariant
			}
		}
	})

	it('QA demo ads override works on internal QA APK even when isDev is false', () => {
		const previousDemo = process.env.EXPO_PUBLIC_QA_DEMO_ADS
		process.env.EXPO_PUBLIC_QA_DEMO_ADS = '1'
		try {
			setAppVariantForTests('qa')
			expect(isQaDemoAdsOverrideEnabled(false)).toBe(true)
			setAppVariantForTests('production')
			expect(isQaDemoAdsOverrideEnabled(false)).toBe(false)
		} finally {
			setAppVariantForTests(null)
			if (previousDemo === undefined) {
				delete process.env.EXPO_PUBLIC_QA_DEMO_ADS
			} else {
				process.env.EXPO_PUBLIC_QA_DEMO_ADS = previousDemo
			}
		}
	})

	it('bumps generation on rapid permission flips', () => {
		const g1 = applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: true,
			yandexUserConsent: false,
		})
		const g2 = applyOptionalSdkPermissionsSync({
			adsAllowed: false,
			analyticsAllowed: false,
			yandexUserConsent: false,
		})
		expect(g2).toBeGreaterThan(g1)
		expect(getOptionalSdkSyncGeneration()).toBe(g2)
	})
})

describe('analytics consent defense', () => {
	beforeEach(() => {
		__resetAnalyticsForTests()
		resetOptionalSdkSyncForTests()
		setActiveStoreIdForTests('rustore')
	})

	afterEach(() => {
		setActiveStoreIdForTests(null)
		resetOptionalSdkSyncForTests()
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: true,
			yandexUserConsent: false,
		})
		__resetAnalyticsForTests()
	})

	it('refuses activateAnalytics and trackEvent when analytics denied', () => {
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: false,
			yandexUserConsent: false,
		})
		expect(activateAnalytics().ok).toBe(false)
		trackEvent('app_open')
		expect(isAnalyticsDataSendingEnabled()).toBe(false)
	})

	it('stops events after setDataSendingEnabled(false)', () => {
		applyOptionalSdkPermissionsSync({
			adsAllowed: false,
			analyticsAllowed: true,
			yandexUserConsent: false,
		})
		setAnalyticsDataSendingEnabled(false)
		trackEvent('app_open')
		expect(isAnalyticsDataSendingEnabled()).toBe(false)
	})
})

describe('interstitial consent abort', () => {
	it('does not show when shouldAbort flips after eligibility', async () => {
		const now = Date.now()
		const warmed = {
			...createAdsSessionState({ isFirstLaunchSession: false }),
			isFirstLaunchSession: false,
			isOnboardingActive: false,
			protectedDepth: 0,
			interactionCount: 100,
			startedAt: now - 60 * 60 * 1000,
			interstitialCountThisSession: 0,
			lastInterstitialAt: null,
			pendingLaunchOpportunity: false,
		}
		setActiveStoreIdForTests('rustore')
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: true,
			yandexUserConsent: false,
		})
		const { result } = await tryShowInterstitial(
			warmed,
			'schedule_share_return',
			{
				isDev: true,
				now,
				shouldAbort: () => true,
				showNative: async () => {
					throw new Error('should_not_run')
				},
			},
		)
		expect(result.shown).toBe(false)
		if (!result.shown) {
			expect(result.reason).toBe('consent_aborted')
		}
		setActiveStoreIdForTests(null)
	})

	it('blocks interstitials while protectedDepth > 0', () => {
		const now = Date.now()
		const protectedState = {
			...createAdsSessionState({ isFirstLaunchSession: false }),
			isFirstLaunchSession: false,
			isOnboardingActive: false,
			protectedDepth: 1,
			interactionCount: 100,
			startedAt: now - 60 * 60 * 1000,
		}
		const decision = evaluateInterstitialEligibility(
			protectedState,
			'schedule_share_return',
			now,
		)
		expect(decision.allowed).toBe(false)
		if (!decision.allowed) {
			expect(decision.reason).toBe('protected_flow')
		}
	})
})

describe('analytics allowlist', () => {
	it('drops non-allowlisted keys even when not in the denylist', () => {
		const clean = sanitizeAnalyticsProperties({
			feature_enabled: true,
			unexpected_free_text: 'hello',
			salary_amount: 100,
		})
		expect(clean).toEqual({ feature_enabled: true })
	})
})

describe('local data deletion', () => {
	beforeEach(async () => {
		resetConsentWriteQueueForTests()
		resetOptionalSdkSyncForTests()
		await AsyncStorage.clear()
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: true,
			yandexUserConsent: false,
		})
	})

	it('lists known ancillary keys and disables SDKs on wipe', async () => {
		await AsyncStorage.setItem(UI_HINTS_STORAGE_KEY, '{"schemaVersion":1}')
		await AsyncStorage.setItem(ADS_FIRST_LAUNCH_STORAGE_KEY, '1')
		await writePersistedPrivacyConsent({
			analytics: 'granted',
			ads: 'granted',
		})
		const keys = listAppOwnedAsyncStorageKeys()
		expect(keys).toEqual(
			expect.arrayContaining([
				UI_HINTS_STORAGE_KEY,
				ADS_FIRST_LAUNCH_STORAGE_KEY,
			]),
		)
		const result = await clearAllLocalAppData()
		expect(result.ok).toBe(true)
		expect(getOptionalSdkPermissions().adsAllowed).toBe(false)
		expect(getOptionalSdkPermissions().analyticsAllowed).toBe(false)
		expect(await AsyncStorage.getItem(UI_HINTS_STORAGE_KEY)).toBeNull()
		expect(await AsyncStorage.getItem(ADS_FIRST_LAUNCH_STORAGE_KEY)).toBeNull()
		const consent = await readPersistedPrivacyConsent()
		expect(consent.analytics).toBeNull()
		expect(consent.ads).toBeNull()
	})
})
