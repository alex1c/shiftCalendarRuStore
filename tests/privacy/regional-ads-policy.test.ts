/**
 * Regional advertising policy engine — Phase 9.5 availability-first.
 */

import {
	canServeAdsUnderRegionalPolicy,
	isRegionalModeVerifiedForRuntime,
	parsePrivacyRegionCode,
	preferredModeForRegion,
	resolveRegionalAdsPolicy,
	resolveYandexUserConsentForPolicy,
} from '@/src/privacy/regional-ads-policy'

describe('regional ads policy engine (Phase 9.5)', () => {
	const previousRegion = process.env.EXPO_PUBLIC_PRIVACY_REGION

	afterEach(() => {
		if (previousRegion === undefined) {
			delete process.env.EXPO_PUBLIC_PRIVACY_REGION
		} else {
			process.env.EXPO_PUBLIC_PRIVACY_REGION = previousRegion
		}
	})

	it('parses explicit region tokens including DE / TR', () => {
		expect(parsePrivacyRegionCode('ru')).toBe('RU')
		expect(parsePrivacyRegionCode('DE')).toBe('EEA_UK_CH')
		expect(parsePrivacyRegionCode('EEA')).toBe('EEA_UK_CH')
		expect(parsePrivacyRegionCode('US')).toBe('US')
		expect(parsePrivacyRegionCode('TR')).toBe('OTHER')
		expect(parsePrivacyRegionCode('not-a-region')).toBeNull()
	})

	it('defaults RuStore channel to STANDARD (unchanged)', () => {
		delete process.env.EXPO_PUBLIC_PRIVACY_REGION
		const decision = resolveRegionalAdsPolicy({ storeId: 'rustore' })
		expect(decision.mode).toBe('STANDARD_AD_SUPPORTED')
		expect(decision.implementationStatus).toBe('verified')
		expect(decision.showAdsAvailabilityToggle).toBe(false)
		expect(decision.adsServingRequiresExplicitGrant).toBe(false)
		expect(decision.defaultYandexUserConsent).toBe(true)
	})

	it('Google Play UNKNOWN is availability-first — not an EEA wall', () => {
		delete process.env.EXPO_PUBLIC_PRIVACY_REGION
		const decision = resolveRegionalAdsPolicy({
			storeId: 'googleplay',
			playCountryCode: null,
		})
		expect(decision.region).toBe('UNKNOWN')
		expect(decision.effectiveMode).toBe('AVAILABILITY_FIRST')
		expect(decision.showAdsAvailabilityToggle).toBe(false)
		expect(decision.serveAdsWhenPersonalizationDenied).toBe(true)
		expect(decision.defaultYandexUserConsent).toBe(false)
		expect(canServeAdsUnderRegionalPolicy(decision, 'granted')).toBe(true)
		expect(canServeAdsUnderRegionalPolicy(decision, 'denied')).toBe(true)
		expect(canServeAdsUnderRegionalPolicy(decision, null)).toBe(false)
		expect(resolveYandexUserConsentForPolicy(decision, 'granted')).toBe(
			true,
		)
		expect(resolveYandexUserConsentForPolicy(decision, 'denied')).toBe(
			false,
		)
		expect(resolveYandexUserConsentForPolicy(decision, null)).toBe(false)
	})

	it('Play Country DE → CONSENT_REQUIRED with serve-after-refuse', () => {
		const decision = resolveRegionalAdsPolicy({
			storeId: 'googleplay',
			playCountryCode: 'DE',
		})
		expect(decision.region).toBe('EEA_UK_CH')
		expect(decision.effectiveMode).toBe('CONSENT_REQUIRED')
		expect(decision.showAdsAvailabilityToggle).toBe(false)
		expect(decision.showPersonalizationControl).toBe(true)
		expect(decision.serveAdsWhenPersonalizationDenied).toBe(true)
		expect(canServeAdsUnderRegionalPolicy(decision, 'denied')).toBe(true)
		expect(resolveYandexUserConsentForPolicy(decision, 'denied')).toBe(
			false,
		)
	})

	it('Play Country RU on Google Play → STANDARD', () => {
		const decision = resolveRegionalAdsPolicy({
			storeId: 'googleplay',
			playCountryCode: 'RU',
		})
		expect(decision.effectiveMode).toBe('STANDARD_AD_SUPPORTED')
		expect(decision.showAdsAvailabilityToggle).toBe(false)
		expect(decision.defaultYandexUserConsent).toBe(true)
	})

	it('Play Country US → opt-out style availability', () => {
		const decision = resolveRegionalAdsPolicy({
			storeId: 'googleplay',
			playCountryCode: 'US',
		})
		expect(decision.region).toBe('US')
		expect(decision.effectiveMode).toBe('REGIONAL_OPT_OUT_REQUIRED')
		expect(decision.serveAdsWhenPersonalizationDenied).toBe(true)
		expect(decision.defaultYandexUserConsent).toBe(true)
		expect(decision.showAdsAvailabilityToggle).toBe(false)
	})

	it('Play Country TR → OTHER availability-first', () => {
		const decision = resolveRegionalAdsPolicy({
			storeId: 'googleplay',
			playCountryCode: 'TR',
		})
		expect(decision.region).toBe('OTHER')
		expect(decision.effectiveMode).toBe('AVAILABILITY_FIRST')
		expect(canServeAdsUnderRegionalPolicy(decision, 'denied')).toBe(true)
	})

	it('ignores Play Country on RuStore builds', () => {
		const decision = resolveRegionalAdsPolicy({
			storeId: 'rustore',
			playCountryCode: 'DE',
		})
		expect(decision.region).toBe('RU')
		expect(decision.effectiveMode).toBe('STANDARD_AD_SUPPORTED')
	})

	it('explicit EXPO_PUBLIC_PRIVACY_REGION overrides Play Country', () => {
		process.env.EXPO_PUBLIC_PRIVACY_REGION = 'EEA'
		const decision = resolveRegionalAdsPolicy({
			storeId: 'googleplay',
			playCountryCode: 'US',
		})
		expect(decision.region).toBe('EEA_UK_CH')
		expect(decision.effectiveMode).toBe('CONSENT_REQUIRED')
	})

	it('marks Phase 9.5 modes verified', () => {
		expect(preferredModeForRegion('UNKNOWN')).toBe('AVAILABILITY_FIRST')
		expect(isRegionalModeVerifiedForRuntime('AVAILABILITY_FIRST')).toBe(
			true,
		)
		expect(
			isRegionalModeVerifiedForRuntime('REGIONAL_OPT_OUT_REQUIRED'),
		).toBe(true)
	})
})
