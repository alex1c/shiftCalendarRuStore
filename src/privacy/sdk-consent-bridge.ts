/**
 * Applies purpose consent to Yandex Mobile Ads privacy APIs.
 *
 * Official Yandex Android SDK 8 GDPR docs:
 * https://ads.yandex.com/helpcenter/en/dev/android/gdpr
 * - setUserConsent must be passed on every cold launch.
 * - "Data collected from users in GDPR countries is only processed with the
 *   user's consent."
 * Official docs do NOT state that setUserConsent(false) disables all ad
 * requests, nor do they document a separate guaranteed NPA product mode.
 *
 * Undecided / pending / null is treated as false (never as permission).
 * Location consent is always forced false (ZERO LOCATION).
 *
 * Verified API surface against yandex-mobile-ads@8.7.0 RN wrapper:
 * MobileAds.setUserConsent / setLocationConsent / initialize.
 *
 * Does not call MobileAds.initialize() — AdsProvider owns init after gates.
 */

import type { PurposeDecision } from './consent-types'
import { loadYandexAds } from '@/src/ads/yandexAdsNative'

let lastAppliedAdsConsent: boolean | null = null
let lastAppliedLocationConsent: boolean | null = null
/** QA-only last applied setUserConsent — never used in production identity. */
let qaLastUserConsent: boolean | null = null

/** Resets bridge state for unit tests. */
export function resetSdkConsentBridgeForTests (): void {
	lastAppliedAdsConsent = null
	lastAppliedLocationConsent = null
	qaLastUserConsent = null
}

/**
 * Resolves Yandex userConsent boolean. Null / undecided → false (fail closed).
 */
export function resolveYandexUserConsentFlag (
	ads: PurposeDecision | null,
): boolean {
	return ads === 'granted'
}

/**
 * Pushes GDPR-style userConsent into Yandex Mobile Ads.
 * Null / pending / denied all apply false — never treat null as permission.
 * Safe when the native module is unavailable (Jest / incomplete native build).
 *
 * @param force When true, re-call the native setter even if the boolean is
 * unchanged — used after async races so a stale granted cannot stick.
 */
export function applyYandexUserConsent (
	ads: PurposeDecision | null,
	options?: { force?: boolean },
): void {
	const enabled = resolveYandexUserConsentFlag(ads)
	if (!options?.force && lastAppliedAdsConsent === enabled) {
		return
	}
	try {
		const sdk = loadYandexAds()
		if (!sdk) {
			return
		}
		sdk.MobileAds.setUserConsent(enabled)
		lastAppliedAdsConsent = enabled
		recordQaConsentDiag(enabled)
	} catch {
		/* Native module may be unavailable */
	}
}

function isQaConsentDiagEnabled (): boolean {
	try {
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const identity = require('@/src/config/app-identity') as {
			resolveAuthoritativeAppVariant?: () => string
			isProductionAppIdentity?: (v: string) => boolean
		}
		const variant = identity.resolveAuthoritativeAppVariant?.() ?? 'development'
		if (identity.isProductionAppIdentity?.(variant)) {
			return false
		}
		return (
			variant === 'qa' ||
			process.env.EXPO_PUBLIC_QA_CONSENT_DIAG === '1'
		)
	} catch {
		return false
	}
}

function recordQaConsentDiag (enabled: boolean): void {
	if (!isQaConsentDiagEnabled()) {
		return
	}
	qaLastUserConsent = enabled
	// Log only on device/QA runs — never spam Jest stdout.
	const underJest =
		typeof process !== 'undefined' &&
		(process.env.JEST_WORKER_ID != null ||
			process.env.NODE_ENV === 'test')
	if (
		!underJest &&
		(__DEV__ || process.env.EXPO_PUBLIC_QA_CONSENT_DIAG === '1')
	) {
		console.log(`[QAConsentDiag] setUserConsent=${enabled}`)
	}
}

/** Test/QA helper — null when diag disabled or never applied. */
export function getQaLastYandexUserConsentForTests (): boolean | null {
	return qaLastUserConsent
}

export function resetQaConsentDiagForTests (): void {
	qaLastUserConsent = null
}

/**
 * Explicit denial helper for pending / fail-closed paths.
 */
export function applyYandexUserConsentDenied (): void {
	applyYandexUserConsent('denied')
}

/**
 * ZERO LOCATION — never grant Yandex advertising location consent.
 * Call on every cold start alongside setUserConsent.
 */
export function applyYandexLocationConsentDenied (): void {
	if (lastAppliedLocationConsent === false) {
		return
	}
	try {
		const sdk = loadYandexAds()
		if (!sdk) {
			return
		}
		sdk.MobileAds.setLocationConsent(false)
		lastAppliedLocationConsent = false
	} catch {
		/* Native module may be unavailable */
	}
}

export function mayInitializeAds (
	ads: PurposeDecision | null,
	requiresGate: boolean,
): boolean {
	if (!requiresGate) {
		return true
	}
	return ads === 'granted'
}

export function mayInitializeAnalytics (
	analytics: PurposeDecision | null,
	requiresGate: boolean,
): boolean {
	if (!requiresGate) {
		return true
	}
	return analytics === 'granted'
}
