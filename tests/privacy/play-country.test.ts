/**
 * Ephemeral Play Country mapping — never persists.
 */

import {
	getSessionPlayCountryCode,
	mapPlayCountryToPrivacyRegion,
	mayUsePlayBillingCountry,
	rememberPlayCountryCodeInSession,
	resetPlayCountrySessionForTests,
	resolvePrivacyRegionFromSignals,
} from '@/src/privacy/play-country'
import { parsePrivacyRegionCode } from '@/src/privacy/regional-ads-policy'

describe('play country mapping', () => {
	afterEach(() => {
		resetPlayCountrySessionForTests()
	})

	it('maps ISO codes without inventing consent', () => {
		expect(mapPlayCountryToPrivacyRegion('DE')).toBe('EEA_UK_CH')
		expect(mapPlayCountryToPrivacyRegion('ru')).toBe('RU')
		expect(mapPlayCountryToPrivacyRegion('US')).toBe('US')
		expect(mapPlayCountryToPrivacyRegion('TR')).toBe('OTHER')
		expect(mapPlayCountryToPrivacyRegion(null)).toBe('UNKNOWN')
		expect(mapPlayCountryToPrivacyRegion('')).toBe('UNKNOWN')
	})

	it('allows Billing country only on googleplay', () => {
		expect(mayUsePlayBillingCountry('googleplay')).toBe(true)
		expect(mayUsePlayBillingCountry('rustore')).toBe(false)
	})

	it('keeps country in session RAM only', () => {
		expect(getSessionPlayCountryCode()).toBeUndefined()
		rememberPlayCountryCodeInSession('DE')
		expect(getSessionPlayCountryCode()).toBe('DE')
		rememberPlayCountryCodeInSession(null)
		expect(getSessionPlayCountryCode()).toBeNull()
	})

	it('resolves signals with explicit override first', () => {
		const result = resolvePrivacyRegionFromSignals({
			storeId: 'googleplay',
			explicitRegion: 'RU',
			playCountryCode: 'DE',
			parseExplicit: parsePrivacyRegionCode,
		})
		expect(result.region).toBe('RU')
	})
})
