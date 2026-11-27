/**
 * Applies purpose consent to Yandex Mobile Ads privacy APIs.
 *
 * Per Yandex GDPR docs, setUserConsent must be passed on every cold launch
 * when a decision exists. Location consent is always forced false (ZERO LOCATION).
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
 * Pushes GDPR-style userConsent into Yandex Mobile Ads.
 * Safe when the native module is unavailable (Jest / incomplete native build).
 */
export function applyYandexUserConsent (ads: PurposeDecision | null): void {
	if (ads === null) {
		return
	}
	const enabled = ads === 'granted'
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
