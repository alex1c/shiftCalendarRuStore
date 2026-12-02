/**
 * Play-only Google UMP gather + mapping. RuStore never calls this.
 */

import Constants from 'expo-constants'
import { Platform } from 'react-native'

import {
	gatherGoogleUmpConsent,
	isGoogleUmpNativeAvailable,
	type UmpConsentSnapshot,
} from '../../../modules/google-ump-consent/src'
import {
	resolveUmpAdsDecision,
	type UmpAdsDecision,
} from './ump-policy'

export type UmpBootstrapResult = {
	snapshot: UmpConsentSnapshot | null
	decision: UmpAdsDecision
	nativeAvailable: boolean
	admobApplicationIdConfigured: boolean
}

function readAdmobApplicationIdConfigured (): boolean {
	const fromEnv = process.env.EXPO_PUBLIC_ADMOB_APPLICATION_ID?.trim()
	if (fromEnv) {
		return true
	}
	const extra = Constants.expoConfig?.extra as
		| { admobApplicationId?: string }
		| undefined
	return Boolean(extra?.admobApplicationId?.trim())
}

function readDebugGeography (): string | null {
	const fromEnv = process.env.EXPO_PUBLIC_UMP_DEBUG_GEOGRAPHY?.trim()
	if (fromEnv) {
		return fromEnv
	}
	const extra = Constants.expoConfig?.extra as
		| { umpDebugGeography?: string }
		| undefined
	return extra?.umpDebugGeography?.trim() || null
}

/**
 * Run UMP gather on Android Play. Returns fallback decision when native/UMP
 * is unavailable — never invents setUserConsent(true) under uncertainty.
 */
export async function bootstrapGoogleUmpForPlay (): Promise<UmpBootstrapResult> {
	const admobApplicationIdConfigured = readAdmobApplicationIdConfigured()
	const nativeAvailable =
		Platform.OS === 'android' && isGoogleUmpNativeAvailable()

	if (!nativeAvailable) {
		return {
			snapshot: null,
			decision: resolveUmpAdsDecision(null, { umpUnavailable: true }),
			nativeAvailable: false,
			admobApplicationIdConfigured,
		}
	}

	try {
		const snapshot = await gatherGoogleUmpConsent(readDebugGeography())
		return {
			snapshot,
			decision: resolveUmpAdsDecision(snapshot, {
				umpUnavailable: snapshot == null,
			}),
			nativeAvailable: true,
			admobApplicationIdConfigured,
		}
	} catch {
		return {
			snapshot: null,
			decision: resolveUmpAdsDecision(null, { umpUnavailable: true }),
			nativeAvailable: true,
			admobApplicationIdConfigured,
		}
	}
}
