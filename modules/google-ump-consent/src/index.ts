/**
 * JS façade for the Google UMP native module (Play builds).
 */

import { requireNativeModule } from 'expo-modules-core'
import { Platform } from 'react-native'

export type UmpConsentStatus =
	| 'UNKNOWN'
	| 'NOT_REQUIRED'
	| 'REQUIRED'
	| 'OBTAINED'

export type UmpPrivacyOptionsRequirement =
	| 'UNKNOWN'
	| 'NOT_REQUIRED'
	| 'REQUIRED'

export type UmpTcfSignals = {
	tcString: string | null
	gdprApplies: number | null
	cmpSdkId: number | null
	purposeConsents: string | null
	vendorConsents: string | null
	addtlConsent: string | null
}

export type UmpConsentSnapshot = {
	status: UmpConsentStatus
	canRequestAds: boolean
	privacyOptionsRequirement: UmpPrivacyOptionsRequirement
	formError?: string | null
	updateError?: string | null
	tcf: UmpTcfSignals
}

type NativeGoogleUmp = {
	gatherConsent: (debugGeography: string | null) => Promise<UmpConsentSnapshot>
	getConsentSnapshot: () => Promise<UmpConsentSnapshot>
	showPrivacyOptionsForm: () => Promise<UmpConsentSnapshot>
	readTcfSignals: () => Promise<UmpTcfSignals>
	resetForDebug: () => void
}

function getNative (): NativeGoogleUmp | null {
	if (Platform.OS !== 'android') {
		return null
	}
	try {
		return requireNativeModule<NativeGoogleUmp>('GoogleUmpConsent')
	} catch {
		return null
	}
}

/** True when the native UMP module is linked (Android). */
export function isGoogleUmpNativeAvailable (): boolean {
	return getNative() != null
}

/**
 * Request consent info update and present Google forms when required.
 * @param debugGeography QA only: EEA | NOT_EEA | DISABLED
 */
export async function gatherGoogleUmpConsent (
	debugGeography: string | null = null,
): Promise<UmpConsentSnapshot | null> {
	const native = getNative()
	if (!native) {
		return null
	}
	return native.gatherConsent(debugGeography)
}

export async function getGoogleUmpConsentSnapshot (): Promise<UmpConsentSnapshot | null> {
	const native = getNative()
	if (!native) {
		return null
	}
	return native.getConsentSnapshot()
}

export async function showGoogleUmpPrivacyOptionsForm (): Promise<UmpConsentSnapshot | null> {
	const native = getNative()
	if (!native) {
		return null
	}
	return native.showPrivacyOptionsForm()
}

export async function readGoogleUmpTcfSignals (): Promise<UmpTcfSignals | null> {
	const native = getNative()
	if (!native) {
		return null
	}
	return native.readTcfSignals()
}

/** Test / QA only — never call in production paths. */
export function resetGoogleUmpForDebug (): void {
	getNative()?.resetForDebug()
}
