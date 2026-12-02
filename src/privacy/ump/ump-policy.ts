/**
 * Pure policy mapping from Google UMP / TCF signals to ForestMusic ads gates.
 * No native calls — unit-tested independently of the device CMP.
 *
 * Yandex AC vendor id 1033 is documented in Yandex Open Bidding materials.
 * OBTAINED never implies unconditional personalization.
 */

import type {
	UmpConsentSnapshot,
	UmpConsentStatus,
	UmpTcfSignals,
} from './types'

/** Additional Consent / documented Yandex ads partner id. */
export const YANDEX_ADS_AC_VENDOR_ID = '1033'

export type UmpAdsDecision = {
	/** Whether Yandex may initialize and request ads. */
	adsAllowed: boolean
	/** Value for MobileAds.setUserConsent — not proof of consent-free processing. */
	yandexUserConsent: boolean
	/** Human-readable path for diagnostics / reports. */
	reason: string
	status: UmpConsentStatus
}

function purposeBit (purposeConsents: string | null | undefined, purposeId: number): boolean {
	if (!purposeConsents || purposeId < 1) {
		return false
	}
	const index = purposeId - 1
	return purposeConsents.length > index && purposeConsents.charAt(index) === '1'
}

/** True when TCF / AC signals indicate Yandex may receive personalized consent. */
export function resolveYandexPersonalizedFromTcf (tcf: UmpTcfSignals | null | undefined): boolean {
	if (!tcf) {
		return false
	}
	// GDPR does not apply in this context.
	if (tcf.gdprApplies === 0) {
		return true
	}
	if (tcf.gdprApplies !== 1) {
		// Unset / unknown — do not invent personalization grant from silence.
		return false
	}
	const addtl = tcf.addtlConsent ?? ''
	// IAB Additional Consent: "1~1033.227.755" (version~dot-separated vendor ids).
	const acBody = /^\d+~(.+)$/.exec(addtl)?.[1] ?? addtl
	const yandexInAc = acBody
		.split('.')
		.map((part) => part.trim())
		.includes(YANDEX_ADS_AC_VENDOR_ID)

	// Purpose 1 = store/access; Purpose 3 = select basic ads; Purpose 4 = select personalized ads.
	const storage = purposeBit(tcf.purposeConsents, 1)
	const personalizedAds = purposeBit(tcf.purposeConsents, 4)
	// Personalized processing requires purpose 4 + Yandex present in AC string.
	return storage && personalizedAds && yandexInAc
}

/**
 * Map a UMP snapshot (+ optional gather failure) to ads availability and setUserConsent.
 */
export function resolveUmpAdsDecision (
	snapshot: UmpConsentSnapshot | null,
	options: { umpUnavailable?: boolean } = {},
): UmpAdsDecision {
	if (options.umpUnavailable || snapshot == null) {
		// Maximum lawful SDK-supported fallback: serve with setUserConsent(false).
		return {
			adsAllowed: true,
			yandexUserConsent: false,
			reason: 'ump_unavailable_fallback_serve_npa',
			status: 'UNKNOWN',
		}
	}

	const status = snapshot.status
	const canRequest = snapshot.canRequestAds === true
	const personalized = resolveYandexPersonalizedFromTcf(snapshot.tcf)

	if (status === 'NOT_REQUIRED') {
		return {
			adsAllowed: true,
			yandexUserConsent: true,
			reason: 'ump_not_required_ordinary_ads',
			status,
		}
	}

	if (status === 'REQUIRED' && !canRequest) {
		// Form still outstanding and no prior session grant.
		return {
			adsAllowed: false,
			yandexUserConsent: false,
			reason: 'ump_required_awaiting_form',
			status,
		}
	}

	if (status === 'OBTAINED' || (status === 'REQUIRED' && canRequest)) {
		return {
			// OBTAINED / prior-session canRequest: serve even when personalization is false.
			adsAllowed: canRequest || status === 'OBTAINED',
			yandexUserConsent: personalized,
			reason: personalized
				? 'ump_obtained_personalized'
				: 'ump_obtained_non_personalized_serve',
			status: canRequest && status === 'REQUIRED' ? 'OBTAINED' : status,
		}
	}

	if (status === 'UNKNOWN') {
		if (canRequest) {
			// Previous-session decision still usable.
			return {
				adsAllowed: true,
				yandexUserConsent: personalized,
				reason: 'ump_unknown_reuse_previous_session',
				status,
			}
		}
		return {
			adsAllowed: true,
			yandexUserConsent: false,
			reason: 'ump_unknown_fallback_serve_npa',
			status,
		}
	}

	// Network / form errors with prior canRequestAds.
	if (canRequest) {
		return {
			adsAllowed: true,
			yandexUserConsent: personalized,
			reason: 'ump_error_reuse_previous_can_request',
			status,
		}
	}

	return {
		adsAllowed: true,
		yandexUserConsent: false,
		reason: 'ump_error_fallback_serve_npa',
		status,
	}
}

export function isUmpPrivacyOptionsRequired (
	snapshot: UmpConsentSnapshot | null,
): boolean {
	return snapshot?.privacyOptionsRequirement === 'REQUIRED'
}
