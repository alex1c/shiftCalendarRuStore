/**
 * Durable consent persistence, policy, and optional SDK sync.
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
	resetOptionalSdkSyncForTests,
} from '@/src/privacy/optional-sdk-sync'
import { sanitizeAnalyticsProperties } from '@/src/analytics/events'
import { resolveBannerUnitId } from '@/src/ads/adsConfig'
import { setActiveStoreIdForTests } from '@/src/config/active-store'

describe('consent persistence', () => {
	beforeEach(async () => {
		resetConsentWriteQueueForTests()
		resetOptionalSdkSyncForTests()
		await clearPersistedPrivacyConsent()
		await AsyncStorage.clear()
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
})

describe('consent policy', () => {
	it('uses durable restore for production Google Play and RuStore', () => {
		const play = resolveConsentRequirement({
			storeId: 'googleplay',
			isProductionRuntime: true,
		})
		expect(play.requiresExplicitConsent).toBe(true)
		expect(play.restoresPersistedConsentOnColdStart).toBe(true)
		expect(play.isFirstPartyGateOnly).toBe(true)

		const ru = resolveConsentRequirement({
			storeId: 'rustore',
			isProductionRuntime: true,
		})
		expect(ru.restoresPersistedConsentOnColdStart).toBe(true)
	})

	it('treats unanswered purposes as pending', () => {
		const req = resolveConsentRequirement({
			storeId: 'googleplay',
			isProductionRuntime: true,
		})
		expect(
			isConsentPending({ analytics: null, ads: null }, req),
		).toBe(true)
		expect(
			isConsentPending(
				{ analytics: 'granted', ads: 'denied' },
				req,
			),
		).toBe(false)
		expect(canEnableAds('denied', req)).toBe(false)
		expect(canEnableAnalytics('granted', req)).toBe(true)
	})
})

describe('optional SDK sync + ads gate', () => {
	afterEach(() => {
		setActiveStoreIdForTests(null)
		resetOptionalSdkSyncForTests()
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: true,
		})
	})

	it('blocks banner units when ads consent withdrawn', () => {
		setActiveStoreIdForTests('rustore')
		applyOptionalSdkPermissionsSync({
			adsAllowed: false,
			analyticsAllowed: true,
		})
		expect(getOptionalSdkPermissions().adsAllowed).toBe(false)
		expect(resolveBannerUnitId('calendar', false)).toBeNull()
	})

	it('keeps Google Play production banners null even if consent grants ads', () => {
		setActiveStoreIdForTests('googleplay')
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: true,
		})
		expect(resolveBannerUnitId('calendar', false)).toBeNull()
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
