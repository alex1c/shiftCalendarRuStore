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

/** Resets bridge state for unit tests. */
export function resetSdkConsentBridgeForTests (): void {
	lastAppliedAdsConsent = null
	lastAppliedLocationConsent = null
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
 */
export function applyYandexUserConsent (ads: PurposeDecision | null): void {
	const enabled = resolveYandexUserConsentFlag(ads)
	if (lastAppliedAdsConsent === enabled) {
		return
	}
	try {
		const sdk = loadYandexAds()
		if (!sdk) {
			return
		}
		sdk.MobileAds.setUserConsent(enabled)
		lastAppliedAdsConsent = enabled
	} catch {
		/* Native module may be unavailable */
	}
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
