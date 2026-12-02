/**
 * Phase 9.4 — UMP remains opt-in only; default release config is inactive.
 */

import { isGoogleUmpFeatureEnabled } from '@/src/privacy/ump/ump-feature'
import { resolveConsentRequirement } from '@/src/privacy/consent-policy'

describe('Google UMP feature gate', () => {
	const previous = process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP

	afterEach(() => {
		if (previous === undefined) {
			delete process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP
		} else {
			process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP = previous
		}
	})

	it('is disabled by default', () => {
		delete process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP
		expect(isGoogleUmpFeatureEnabled()).toBe(false)
		expect(
			resolveConsentRequirement({
				storeId: 'googleplay',
				isProductionRuntime: true,
			}).usesGoogleUmp,
		).toBe(false)
	})

	it('does not treat empty or arbitrary values as enabled', () => {
		process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP = ''
		expect(isGoogleUmpFeatureEnabled()).toBe(false)
		process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP = 'true'
		expect(isGoogleUmpFeatureEnabled()).toBe(false)
	})

	it('enables only with exact opt-in flag', () => {
		process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP = '1'
		expect(isGoogleUmpFeatureEnabled()).toBe(true)
	})
})
