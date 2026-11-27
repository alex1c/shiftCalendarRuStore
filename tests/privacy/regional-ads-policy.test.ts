/**
 * Regional advertising policy engine — ForestMusic reusable module.
 */

import {
	canServeAdsUnderRegionalPolicy,
	isRegionalModeVerifiedForRuntime,
	parsePrivacyRegionCode,
	preferredModeForRegion,
	resolveRegionalAdsPolicy,
	resolveYandexUserConsentForPolicy,
} from '@/src/privacy/regional-ads-policy'

describe('regional ads policy engine', () => {
	const previousRegion = process.env.EXPO_PUBLIC_PRIVACY_REGION

	afterEach(() => {
		if (previousRegion === undefined) {
			delete process.env.EXPO_PUBLIC_PRIVACY_REGION
		} else {
			process.env.EXPO_PUBLIC_PRIVACY_REGION = previousRegion
		}
	})

	it('parses explicit region tokens without treating language as jurisdiction', () => {
		expect(parsePrivacyRegionCode('ru')).toBe('RU')
		expect(parsePrivacyRegionCode('EEA')).toBe('EEA_UK_CH')
		expect(parsePrivacyRegionCode('uk')).toBe('EEA_UK_CH')
		expect(parsePrivacyRegionCode('US')).toBe('US')
		expect(parsePrivacyRegionCode('not-a-region')).toBeNull()
	})

	it('defaults RuStore channel to STANDARD_AD_SUPPORTED (verified)', () => {
		delete process.env.EXPO_PUBLIC_PRIVACY_REGION
		const decision = resolveRegionalAdsPolicy({ storeId: 'rustore' })
		expect(decision.mode).toBe('STANDARD_AD_SUPPORTED')
		expect(decision.implementationStatus).toBe('verified')
		expect(decision.showAdsAvailabilityToggle).toBe(false)
		expect(decision.adsServingRequiresExplicitGrant).toBe(false)
		expect(decision.defaultYandexUserConsent).toBe(true)
	})

	it('defaults Google Play without explicit region to UNKNOWN conservative', () => {
		delete process.env.EXPO_PUBLIC_PRIVACY_REGION
		const decision = resolveRegionalAdsPolicy({ storeId: 'googleplay' })
		expect(decision.mode).toBe('UNKNOWN_REGION_RESTRICTED')
		expect(decision.adsServingRequiresExplicitGrant).toBe(true)
		expect(decision.showAdsAvailabilityToggle).toBe(true)
	})

	it('honors explicit EEA override on any store', () => {
		const decision = resolveRegionalAdsPolicy({
			storeId: 'rustore',
			explicitRegion: 'EEA',
		})
		expect(decision.region).toBe('EEA_UK_CH')
		expect(decision.mode).toBe('CONSENT_REQUIRED')
		expect(decision.adsServingRequiresExplicitGrant).toBe(true)
	})

	it('reads EXPO_PUBLIC_PRIVACY_REGION from process.env when no env arg is passed', () => {
		process.env.EXPO_PUBLIC_PRIVACY_REGION = 'EEA'
		const decision = resolveRegionalAdsPolicy({ storeId: 'rustore' })
		expect(decision.region).toBe('EEA_UK_CH')
		expect(decision.mode).toBe('CONSENT_REQUIRED')
	})

	it('refuses STANDARD on Google Play even with explicit RU override', () => {
		const decision = resolveRegionalAdsPolicy({
			storeId: 'googleplay',
			explicitRegion: 'RU',
		})
		expect(decision.region).toBe('RU')
		expect(decision.mode).toBe('CONSENT_REQUIRED')
		expect(decision.adsServingRequiresExplicitGrant).toBe(true)
		expect(decision.showAdsAvailabilityToggle).toBe(true)
		expect(decision.implementationStatus).toBe('conservative_fallback')
	})

	it('does not activate unverified US opt-out mode for serving gates', () => {
		expect(preferredModeForRegion('US')).toBe('REGIONAL_OPT_OUT_REQUIRED')
		expect(isRegionalModeVerifiedForRuntime('REGIONAL_OPT_OUT_REQUIRED')).toBe(
			false,
		)
		expect(
			isRegionalModeVerifiedForRuntime('NON_PERSONALIZED_AD_SUPPORTED'),
		).toBe(false)

		const decision = resolveRegionalAdsPolicy({
			storeId: 'googleplay',
			explicitRegion: 'US',
		})
		expect(decision.mode).toBe('REGIONAL_OPT_OUT_REQUIRED')
		expect(decision.implementationStatus).toBe('scaffolded_not_activated')
		// Effective serving still requires explicit grant (conservative).
		expect(decision.adsServingRequiresExplicitGrant).toBe(true)
	})

	it('STANDARD serves only after monetization notice acknowledgment', () => {
		const decision = resolveRegionalAdsPolicy({ storeId: 'rustore' })
		expect(canServeAdsUnderRegionalPolicy(decision, null)).toBe(false)
		expect(canServeAdsUnderRegionalPolicy(decision, 'denied')).toBe(false)
		expect(canServeAdsUnderRegionalPolicy(decision, 'granted')).toBe(true)
		expect(resolveYandexUserConsentForPolicy(decision, 'granted')).toBe(
			true,
		)
		expect(resolveYandexUserConsentForPolicy(decision, null)).toBe(false)
	})
})
