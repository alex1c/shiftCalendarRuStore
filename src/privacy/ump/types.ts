/**
 * Shared UMP snapshot types (native module + pure policy).
 */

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
