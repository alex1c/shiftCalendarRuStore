/**
 * Store-aware consent policy for AppMetrica + Yandex Mobile Ads.
 *
 * Owner decisions (Phase 2):
 * - Durable consent (restore valid decisions on cold start) — both stores.
 * - Independent advertising and application analytics purposes.
 * - Do NOT copy BP Diary Play session-only gate as the final model.
 *
 * Google Play production ads remain disabled at the store-config layer until
 * CMP/legal approval — consent grants alone do not invent ad unit IDs.
 */

import type { StoreId } from '@/src/config/store'

import type {
	PersistedPrivacyConsent,
	PurposeDecision,
} from './consent-types'
import { resolveConsentRuntimeSnapshot } from './cmp-adapter'

export type ConsentRequirement = {
	requiresExplicitConsent: boolean
	reason: string
	isFirstPartyGateOnly: boolean
	blocksGoogleDemandUntilCmp: boolean
	/** Yandex SDK has no enforceable non-personalized-only mode here. */
	adsPersonalizationSeparable: boolean
	/** When true, valid disk decisions become active runtime consent. */
	restoresPersistedConsentOnColdStart: boolean
}

export function resolveConsentRequirement (input: {
	storeId: StoreId
	isProductionRuntime: boolean
}): ConsentRequirement {
	if (!input.isProductionRuntime) {
		return {
			requiresExplicitConsent: false,
			reason: 'development_runtime',
			isFirstPartyGateOnly: true,
			blocksGoogleDemandUntilCmp: true,
			adsPersonalizationSeparable: false,
			restoresPersistedConsentOnColdStart: true,
		}
	}

	if (input.storeId === 'rustore') {
		return {
			requiresExplicitConsent: true,
			reason: 'production_rustore_durable_independent_purposes',
			isFirstPartyGateOnly: true,
			blocksGoogleDemandUntilCmp: true,
			adsPersonalizationSeparable: false,
			restoresPersistedConsentOnColdStart: true,
		}
	}

	return {
		requiresExplicitConsent: true,
		reason: 'production_googleplay_durable_independent_purposes',
		isFirstPartyGateOnly: true,
		blocksGoogleDemandUntilCmp: true,
		adsPersonalizationSeparable: false,
		restoresPersistedConsentOnColdStart: true,
	}
}

/** True when a required prompt has not been answered for either purpose. */
export function isConsentPending (
	state: Pick<PersistedPrivacyConsent, 'analytics' | 'ads'>,
	requirement: ConsentRequirement,
): boolean {
	if (!requirement.requiresExplicitConsent) {
		return false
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
	return ads === 'granted'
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
