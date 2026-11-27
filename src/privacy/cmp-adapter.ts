/**
 * CMP adapter boundary — first-party gate today; certified CMP later.
 *
 * Current release is NOT a Google-certified / IAB-registered CMP.
 * Presence of an IAB TC string alone must NEVER enable ads.
 *
 * Adapted from bloodPressureDiaryRuStore cmp-adapter (SHA 8d74ef20).
 */

import type { PurposeDecision } from './consent-types'

export type ConsentPurpose =
	| 'analytics_appmetrica'
	| 'ads_yandex'
	| 'ads_personalized'

export type ConsentRuntimeSnapshot = {
	provider: 'first_party_gate' | 'google_certified_cmp' | 'none'
	purposes: Partial<Record<ConsentPurpose, boolean>>
	blocksGoogleDemandUntilCmp: boolean
	jurisdictionHint: 'unknown'
}

/**
 * Resolves runtime permissions from first-party purposes and optional CMP signals.
 */
export function resolveConsentRuntimeSnapshot (input: {
	analytics: PurposeDecision | null
	ads: PurposeDecision | null
	hasGoogleCertifiedCmpIntegration?: boolean
	cmpAllowsPersonalizedAds?: boolean
	cmpAllowsAnalytics?: boolean
}): ConsentRuntimeSnapshot {
	const hasCmp = input.hasGoogleCertifiedCmpIntegration === true
	const adsGranted = input.ads === 'granted'
	const analyticsGranted = input.analytics === 'granted'
	const adsDenied = input.ads === 'denied'

	const personalized =
		!adsDenied &&
		adsGranted &&
		(hasCmp ? input.cmpAllowsPersonalizedAds === true : true)

	const analytics =
		analyticsGranted &&
		(hasCmp ? input.cmpAllowsAnalytics !== false : true)

	return {
		provider: hasCmp ? 'google_certified_cmp' : 'first_party_gate',
		purposes: {
			analytics_appmetrica: analytics,
			ads_yandex: adsGranted && !adsDenied,
			ads_personalized: personalized,
		},
		blocksGoogleDemandUntilCmp: !hasCmp,
		jurisdictionHint: 'unknown',
	}
}

/** Mediation partners blocked until owner + CMP approval. */
export const BLOCKED_MEDIATION_PARTNERS_UNTIL_APPROVAL = [
	'admob',
	'mintegral',
	'applovin',
	'unity',
	'ironsource',
] as const

/**
 * Future CMP provider interface — wire Usercentrics (or approved fallback)
 * without rewriting product gates.
 */
export type FutureCmpProvider = {
	readonly id: string
	readonly isGoogleCertified: boolean
	requestUpdate: () => Promise<void>
	openPrivacyOptions: () => Promise<void>
	getPurposeGrants: () => Promise<{
		analytics: PurposeDecision | null
		ads: PurposeDecision | null
	}>
}
