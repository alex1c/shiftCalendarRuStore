/**
 * Regional advertising policy engine — F4 final production posture.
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
	const previousNpa = process.env.EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE

	afterEach(() => {
		if (previousRegion === undefined) {
			delete process.env.EXPO_PUBLIC_PRIVACY_REGION
		} else {
			process.env.EXPO_PUBLIC_PRIVACY_REGION = previousRegion
		}
		if (previousNpa === undefined) {
			delete process.env.EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE
		} else {
			process.env.EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE = previousNpa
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

	it('defaults Google Play UNKNOWN to consent-before-SDK engine baseline', () => {
		// Engine baseline remains conservative; consent-policy overlays UMP
		// (Phase 9.3) so Play production does not use this as the final gate.
		delete process.env.EXPO_PUBLIC_PRIVACY_REGION
		const decision = resolveRegionalAdsPolicy({ storeId: 'googleplay' })
		expect(decision.mode).toBe('UNKNOWN_REGION_RESTRICTED')
		expect(decision.adsServingRequiresExplicitGrant).toBe(true)
		expect(decision.firstRunShowsAdsOptIn).toBe(true)
		expect(decision.serveAdsWhenPersonalizationDenied).toBe(false)
		expect(decision.defaultYandexUserConsent).toBe(false)
		expect(canServeAdsUnderRegionalPolicy(decision, 'granted')).toBe(true)
		expect(canServeAdsUnderRegionalPolicy(decision, 'denied')).toBe(false)
		expect(canServeAdsUnderRegionalPolicy(decision, null)).toBe(false)
		expect(resolveYandexUserConsentForPolicy(decision, 'granted')).toBe(
			true,
		)
		expect(resolveYandexUserConsentForPolicy(decision, 'denied')).toBe(
			false,
		)
	})

	it('honors explicit EEA override — refuse keeps SDK restricted', () => {
		delete process.env.EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE
		const decision = resolveRegionalAdsPolicy({
			storeId: 'rustore',
			explicitRegion: 'EEA',
		})
		expect(decision.region).toBe('EEA_UK_CH')
		expect(decision.mode).toBe('CONSENT_REQUIRED')
		expect(decision.adsServingRequiresExplicitGrant).toBe(true)
		expect(decision.serveAdsWhenPersonalizationDenied).toBe(false)
		expect(canServeAdsUnderRegionalPolicy(decision, 'denied')).toBe(false)
		expect(canServeAdsUnderRegionalPolicy(decision, 'granted')).toBe(true)
		expect(resolveYandexUserConsentForPolicy(decision, 'granted')).toBe(
			true,
		)
		expect(resolveYandexUserConsentForPolicy(decision, 'denied')).toBe(
			false,
		)
	})

	it('reads EXPO_PUBLIC_PRIVACY_REGION from process.env when no env arg is passed', () => {
		process.env.EXPO_PUBLIC_PRIVACY_REGION = 'EEA'
		const decision = resolveRegionalAdsPolicy({ storeId: 'rustore' })
		expect(decision.region).toBe('EEA_UK_CH')
		expect(decision.mode).toBe('CONSENT_REQUIRED')
	})

	it('allows explicit RU on Google Play as STANDARD', () => {
		const decision = resolveRegionalAdsPolicy({
			storeId: 'googleplay',
			explicitRegion: 'RU',
		})
		expect(decision.region).toBe('RU')
		expect(decision.effectiveMode).toBe('STANDARD_AD_SUPPORTED')
		expect(decision.adsServingRequiresExplicitGrant).toBe(false)
		expect(decision.showAdsAvailabilityToggle).toBe(false)
		expect(decision.defaultYandexUserConsent).toBe(true)
		expect(decision.implementationStatus).toBe('verified')
	})

	it('maps unverified US scaffold to UNKNOWN consent-before-SDK gates', () => {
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
		expect(decision.effectiveMode).toBe('UNKNOWN_REGION_RESTRICTED')
		expect(decision.adsServingRequiresExplicitGrant).toBe(true)
		expect(decision.serveAdsWhenPersonalizationDenied).toBe(false)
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

	it('QA NPA flag does not reopen refuse-to-serve in production policy', () => {
		process.env.EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE = '1'
		const decision = resolveRegionalAdsPolicy({
			storeId: 'googleplay',
			explicitRegion: 'EEA',
		})
		expect(decision.serveAdsWhenPersonalizationDenied).toBe(false)
		expect(canServeAdsUnderRegionalPolicy(decision, 'denied')).toBe(false)
	})
})
