/**
 * Shared consent vocabulary for Shift Calendar privacy gate.
 * Purposes are independent: advertising (Yandex Ads) vs app analytics (AppMetrica).
 */

export type PurposeDecision = 'granted' | 'denied'

export type ConsentPurposeState = PurposeDecision | 'pending'

export type ConsentStorageStatus =
	| 'ok'
	| 'unavailable'
	| 'corrupt'
	| 'untrusted'

/** Bump when persisted schema is incompatible (forces re-consent). */
export const CONSENT_SCHEMA_VERSION = 1

/**
 * Bump when legal/policy text materially changes and users must re-confirm.
 * Independent of schema version.
 *
 * v2 — Phase 3.2 revenue-first regional advertising policy / monetization notice.
 * v3 — Phase 9.3 Google UMP on Play; availability-first; ads kill-switch removed.
 * v4 — Phase 9.4 UMP inactive in release config (Yandex-only); first-party Play consent restored.
 * v5 — Phase 9.5 Play Billing country (ephemeral) + serve-after-refuse; no ads kill switch.
 */
export const CONSENT_POLICY_VERSION = 5

export type PersistedPrivacyConsent = {
	schemaVersion: number
	policyVersion: number
	analytics: PurposeDecision | null
	ads: PurposeDecision | null
	updatedAtIso: string | null
	storageStatus: ConsentStorageStatus
}
