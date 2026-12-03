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
import { isGoogleUmpFeatureEnabled } from './ump/ump-feature'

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
	/**
	 * Google UMP path (Phase 9.3). Inactive by default since Phase 9.4 —
	 * requires EXPO_PUBLIC_ENABLE_GOOGLE_UMP=1. Preserved for future use.
	 */
	usesGoogleUmp: boolean
	/** Snapshot of the regional engine decision used for UI + gates. */
	regional: RegionalAdsPolicyDecision
}

export function resolveConsentRequirement (input: {
	storeId: StoreId
	isProductionRuntime: boolean
	explicitRegion?: string | null
	/** Ephemeral Play Billing country — never persisted by this layer. */
	playCountryCode?: string | null
}): ConsentRequirement {
	const regional = resolveRegionalAdsPolicy({
		storeId: input.storeId,
		explicitRegion: input.explicitRegion,
		playCountryCode: input.playCountryCode,
	})

	if (!input.isProductionRuntime) {
		return {
			requiresExplicitConsent: false,
			reason: 'development_runtime',
			isFirstPartyGateOnly: true,
			blocksGoogleDemandUntilCmp: true,
			adsPersonalizationSeparable: false,
			usesGoogleUmp: false,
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
			usesGoogleUmp: false,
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
			usesGoogleUmp: false,
			restoresPersistedConsentOnColdStart: true,
			regional,
		}
	}

	// Google Play — UMP only when explicitly re-enabled (Phase 9.4 default: off).
	if (isGoogleUmpFeatureEnabled()) {
		return {
			requiresExplicitConsent: true,
			reason: 'production_googleplay_ump',
			isFirstPartyGateOnly: false,
			blocksGoogleDemandUntilCmp: false,
			adsPersonalizationSeparable: true,
			usesGoogleUmp: true,
			restoresPersistedConsentOnColdStart: true,
			regional: {
				...regional,
				showAdsAvailabilityToggle: false,
				firstRunShowsAdsOptIn: false,
				serveAdsWhenPersonalizationDenied: true,
				adsServingRequiresExplicitGrant: false,
				personalizationRequiresExplicitGrant: true,
				notes:
					`${regional.notes} Phase 9.3 UMP path (opt-in only); ` +
					`TCF + setUserConsent mapped in ump-policy.`,
			},
		}
	}

	// Default Play: first-party regional engine + Yandex setUserConsent.
	// Does not initialize UMP or require AdMob APPLICATION_ID.
	return {
		requiresExplicitConsent: true,
		reason: 'production_googleplay_first_party',
		isFirstPartyGateOnly: true,
		blocksGoogleDemandUntilCmp: true,
		adsPersonalizationSeparable: false,
		usesGoogleUmp: false,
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
	if (requirement.usesGoogleUmp) {
		// Ads consent is owned by UMP; first-party modal only needs analytics.
		return state.analytics === null
	}
	if (!requirement.regional.adsServingRequiresExplicitGrant) {
		// Monetization notice (or availability-first) — any recorded ads
		// purpose clears pending (granted notice ack OR denied = no personalization).
		return state.ads === null
	}
	// CONSENT_REQUIRED: personalization + analytics must be decided.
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
	if (requirement.usesGoogleUmp) {
		// Persisted ads purpose mirrors last UMP allow; deny never used as kill switch.
		return ads === 'granted'
	}
	return canServeAdsUnderRegionalPolicy(requirement.regional, ads)
}

/**
 * Phase 9.5: advertising availability after a durable decision.
 * Personalization refuse must not act as a global ads kill switch when policy
 * allows serve-after-refuse.
 */
export function isAdsAvailabilityGranted (
	ads: PurposeDecision | null,
	requirement: ConsentRequirement,
): boolean {
	return canEnableAds(ads, requirement)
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
