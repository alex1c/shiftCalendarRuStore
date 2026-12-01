/**
 * Store-aware consent policy for AppMetrica + Yandex Mobile Ads.
 *
 * Phase 3.2: advertising availability is driven by the regional ads policy
 * engine. Personalized-data consent (Yandex setUserConsent) remains a separate
 * concern from “show ads at all”.
 *
 * Google Play production ads remain disabled at the store-config layer until
 * owner approval — regional policy alone does not invent ad unit resolution.
 */

import type { StoreId } from '@/src/config/store'

import type {
	PersistedPrivacyConsent,
	PurposeDecision,
} from './consent-types'
import { resolveConsentRuntimeSnapshot } from './cmp-adapter'
import {
	canServeAdsUnderRegionalPolicy,
	resolveRegionalAdsPolicy,
	type RegionalAdsPolicyDecision,
} from './regional-ads-policy'

export type ConsentRequirement = {
	requiresExplicitConsent: boolean
	reason: string
	isFirstPartyGateOnly: boolean
	blocksGoogleDemandUntilCmp: boolean
	/**
	 * True when a verified separable personalization API exists.
	 * Yandex 8.7.0 exposes setUserConsent for GDPR personal-data processing;
	 * official docs do not document a separate NPA product mode guarantee.
	 */
	adsPersonalizationSeparable: boolean
	/** When true, valid disk decisions become active runtime consent. */
	restoresPersistedConsentOnColdStart: boolean
	/** Snapshot of the regional engine decision used for UI + gates. */
	regional: RegionalAdsPolicyDecision
}

export function resolveConsentRequirement (input: {
	storeId: StoreId
	isProductionRuntime: boolean
	explicitRegion?: string | null
}): ConsentRequirement {
	const regional = resolveRegionalAdsPolicy({
		storeId: input.storeId,
		explicitRegion: input.explicitRegion,
	})

	if (!input.isProductionRuntime) {
		return {
			requiresExplicitConsent: false,
			reason: 'development_runtime',
			isFirstPartyGateOnly: true,
			blocksGoogleDemandUntilCmp: true,
			adsPersonalizationSeparable: false,
			restoresPersistedConsentOnColdStart: true,
			regional,
		}
	}

	if (regional.effectiveMode === 'STANDARD_AD_SUPPORTED') {
		return {
			requiresExplicitConsent: true,
			reason: 'production_standard_ad_supported_monetization_notice',
			isFirstPartyGateOnly: true,
			blocksGoogleDemandUntilCmp: true,
			adsPersonalizationSeparable: false,
			restoresPersistedConsentOnColdStart: true,
			regional,
		}
	}

	if (input.storeId === 'rustore') {
		return {
			requiresExplicitConsent: true,
			reason: 'production_rustore_consent_required_fallback',
			isFirstPartyGateOnly: true,
			blocksGoogleDemandUntilCmp: true,
			adsPersonalizationSeparable: false,
			restoresPersistedConsentOnColdStart: true,
			regional,
		}
	}

	// Google Play: UNKNOWN Option F uses monetization notice; EEA uses consent UI.
	const reason =
		regional.effectiveMode === 'UNKNOWN_REGION_RESTRICTED'
			? 'production_googleplay_unknown_option_f_monetization_notice'
			: regional.effectiveMode === 'STANDARD_AD_SUPPORTED'
				? 'production_googleplay_standard_explicit_region'
				: 'production_googleplay_consent_required'

	return {
		requiresExplicitConsent: true,
		reason,
		isFirstPartyGateOnly: true,
		blocksGoogleDemandUntilCmp: true,
		adsPersonalizationSeparable:
			regional.personalizationRequiresExplicitGrant,
		restoresPersistedConsentOnColdStart: true,
		regional,
	}
}

/**
 * True when a required first-run prompt has not been completed.
 * STANDARD: only monetization notice ack (ads purpose) is required.
 * CONSENT_REQUIRED: both ads + analytics purposes must be non-null.
 */
export function isConsentPending (
	state: Pick<PersistedPrivacyConsent, 'analytics' | 'ads'>,
	requirement: ConsentRequirement,
): boolean {
	if (!requirement.requiresExplicitConsent) {
		return false
	}
	if (!requirement.regional.adsServingRequiresExplicitGrant) {
		// Monetization notice acknowledgment is stored as ads === 'granted'.
		return state.ads === null
	}
	return state.analytics === null || state.ads === null
}

export function canEnableAnalytics (
	analytics: PurposeDecision | null,
	requirement: ConsentRequirement,
): boolean {
	if (!requirement.requiresExplicitConsent) {
		return true
	}
	return analytics === 'granted'
}

export function canEnableAds (
	ads: PurposeDecision | null,
	requirement: ConsentRequirement,
): boolean {
	if (!requirement.requiresExplicitConsent) {
		return true
	}
	return canServeAdsUnderRegionalPolicy(requirement.regional, ads)
}

export function snapshotFromPurposes (
	state: Pick<PersistedPrivacyConsent, 'analytics' | 'ads'>,
) {
	return resolveConsentRuntimeSnapshot({
		analytics: state.analytics,
		ads: state.ads,
		hasGoogleCertifiedCmpIntegration: false,
	})
}
