/**
 * Phase 9.3 — UMP status / TCF → adsAllowed + setUserConsent mapping.
 */

import {
	resolveUmpAdsDecision,
	resolveYandexPersonalizedFromTcf,
	YANDEX_ADS_AC_VENDOR_ID,
} from '@/src/privacy/ump/ump-policy'
import type { UmpConsentSnapshot, UmpTcfSignals } from '@/src/privacy/ump/types'

function snap (
	partial: Partial<UmpConsentSnapshot> & Pick<UmpConsentSnapshot, 'status'>,
): UmpConsentSnapshot {
	return {
		canRequestAds: false,
		privacyOptionsRequirement: 'NOT_REQUIRED',
		tcf: {
			tcString: null,
			gdprApplies: null,
			cmpSdkId: null,
			purposeConsents: null,
			vendorConsents: null,
			addtlConsent: null,
		},
		...partial,
	}
}

describe('UMP ads decision matrix', () => {
	it('NOT_REQUIRED enables ordinary ads with setUserConsent true', () => {
		const d = resolveUmpAdsDecision(
			snap({ status: 'NOT_REQUIRED', canRequestAds: true }),
		)
		expect(d.adsAllowed).toBe(true)
		expect(d.yandexUserConsent).toBe(true)
		expect(d.reason).toContain('not_required')
	})

	it('REQUIRED without canRequestAds waits for the Google form', () => {
		const d = resolveUmpAdsDecision(
			snap({ status: 'REQUIRED', canRequestAds: false }),
		)
		expect(d.adsAllowed).toBe(false)
		expect(d.yandexUserConsent).toBe(false)
	})

	it('OBTAINED without personalization still allows ads with setUserConsent false', () => {
		const d = resolveUmpAdsDecision(
			snap({
				status: 'OBTAINED',
				canRequestAds: true,
				tcf: {
					tcString: 'tc',
					gdprApplies: 1,
					cmpSdkId: 300,
					purposeConsents: '1',
					vendorConsents: null,
					addtlConsent: null,
				},
			}),
		)
		expect(d.adsAllowed).toBe(true)
		expect(d.yandexUserConsent).toBe(false)
		expect(d.reason).toContain('non_personalized')
	})

	it('OBTAINED with purpose 4 + Yandex AC enables setUserConsent true', () => {
		const tcf: UmpTcfSignals = {
			tcString: 'tc',
			gdprApplies: 1,
			cmpSdkId: 300,
			purposeConsents: '1011',
			vendorConsents: null,
			addtlConsent: `1~${YANDEX_ADS_AC_VENDOR_ID}.99`,
		}
		expect(resolveYandexPersonalizedFromTcf(tcf)).toBe(true)
		const d = resolveUmpAdsDecision(
			snap({ status: 'OBTAINED', canRequestAds: true, tcf }),
		)
		expect(d.adsAllowed).toBe(true)
		expect(d.yandexUserConsent).toBe(true)
	})

	it('does not treat OBTAINED alone as personalization', () => {
		expect(
			resolveYandexPersonalizedFromTcf({
				tcString: 'x',
				gdprApplies: 1,
				cmpSdkId: 1,
				purposeConsents: null,
				vendorConsents: null,
				addtlConsent: null,
			}),
		).toBe(false)
	})

	it('UNKNOWN reuses previous-session canRequestAds', () => {
		const d = resolveUmpAdsDecision(
			snap({ status: 'UNKNOWN', canRequestAds: true }),
		)
		expect(d.adsAllowed).toBe(true)
		expect(d.reason).toContain('previous_session')
	})

	it('UNKNOWN without prior session uses NPA serve fallback', () => {
		const d = resolveUmpAdsDecision(
			snap({ status: 'UNKNOWN', canRequestAds: false }),
		)
		expect(d.adsAllowed).toBe(true)
		expect(d.yandexUserConsent).toBe(false)
		expect(d.reason).toContain('fallback')
	})

	it('UMP unavailable falls back to serve with setUserConsent false', () => {
		const d = resolveUmpAdsDecision(null, { umpUnavailable: true })
		expect(d.adsAllowed).toBe(true)
		expect(d.yandexUserConsent).toBe(false)
	})

	it('analytics independence is out of band — decision never reads analytics', () => {
		const d = resolveUmpAdsDecision(
			snap({ status: 'NOT_REQUIRED', canRequestAds: true }),
		)
		expect(Object.keys(d)).not.toContain('analyticsAllowed')
	})
})
