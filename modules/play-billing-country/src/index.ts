/**
 * JS façade for ephemeral Google Play Billing countryCode.
 *
 * Memory-only — callers must not persist, log, or transmit the value,
 * and must not use it for ads targeting / analytics / profiling.
 */

import { requireNativeModule } from 'expo-modules-core'
import { Platform } from 'react-native'

type NativePlayBillingCountry = {
	getPlayCountryCode: () => Promise<string | null>
}

function getNative (): NativePlayBillingCountry | null {
	if (Platform.OS !== 'android') {
		return null
	}
	try {
		return requireNativeModule<NativePlayBillingCountry>('PlayBillingCountry')
	} catch {
		return null
	}
}

/** True when the native Billing country module is linked. */
export function isPlayBillingCountryNativeAvailable (): boolean {
	return getNative() != null
}

/**
 * One-shot Play Country (ISO-3166-1 alpha-2) or null → treat as UNKNOWN.
 * Never cache across process restarts; session RAM only at call site.
 */
export async function fetchPlayCountryCode (): Promise<string | null> {
	const native = getNative()
	if (!native) {
		return null
	}
	try {
		const code = await native.getPlayCountryCode()
		if (typeof code !== 'string') {
			return null
		}
		const normalized = code.trim().toUpperCase()
		if (!/^[A-Z]{2}$/.test(normalized)) {
			return null
		}
		return normalized
	} catch {
		return null
	}
}
