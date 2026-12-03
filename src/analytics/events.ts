/**
 * Privacy-safe analytics event names and property allowlisting.
 * Only explicitly allowed keys may leave the device via AppMetrica.
 */

export const ANALYTICS_EVENTS = {
	appOpen: 'app_open',
	onboardingCompleted: 'onboarding_completed',
	profileCreated: 'profile_created',
	profileSwitched: 'profile_switched',
	customCycleCreated: 'custom_cycle_created',
	dayOverrideCreated: 'day_override_created',
	vacationSet: 'vacation_set',
	extraShiftSet: 'extra_shift_set',
	salaryEnabled: 'salary_enabled',
	notificationEnabled: 'notification_enabled',
	backupCreated: 'backup_created',
	backupRestored: 'backup_restored',
	pdfShared: 'pdf_shared',
	statisticsViewed: 'statistics_viewed',
	adOpportunity: 'ad_opportunity',
	adRequest: 'ad_request',
	adLoaded: 'ad_loaded',
	adImpression: 'ad_impression',
	adNoFill: 'ad_no_fill',
	adError: 'ad_error',
	interstitialSkipped: 'interstitial_skipped',
	interstitialDismissed: 'interstitial_dismissed',
	/** Phase 9.6 lifecycle names (stable for measurement dashboards). */
	interstitialRequested: 'interstitial_requested',
	interstitialLoaded: 'interstitial_loaded',
	interstitialShown: 'interstitial_shown',
	interstitialImpression: 'interstitial_impression',
	interstitialFailed: 'interstitial_failed',
	bannerRequested: 'banner_requested',
	bannerLoaded: 'banner_loaded',
	bannerLoadFailed: 'banner_load_failed',
	bannerImpression: 'banner_impression',
	bannerRetry: 'banner_retry',
} as const

export type AnalyticsEventName =
	(typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS]

/**
 * Explicit allowlist — anything else is dropped (fail closed for free text).
 * Values must stay coarse enums / buckets, never salaries, notes, or names.
 */
export const ALLOWED_ANALYTICS_PROPERTY_KEYS = [
	'feature_enabled',
	'period_type',
	'schedule_type',
	'profile_count',
	'override_type',
	'store',
	'format',
	'placement',
	'trigger',
	'outcome',
	'retry_attempt',
	'error_category',
] as const

/** Keys that must never leave the device via analytics (defense in depth). */
export const SENSITIVE_ANALYTICS_KEYS = [
	'salary',
	'salary_amount',
	'amount',
	'hourly',
	'hourly_rate',
	'rate',
	'notes',
	'note',
	'name',
	'profile_name',
	'schedule',
	'cycle',
	'date',
	'start_date',
	'end_date',
	'vacation_date',
	'notification',
	'notification_body',
	'backup',
	'backup_contents',
	'content',
	'text',
	'title',
] as const

export type AnalyticsPrimitive = string | number | boolean

export type AnalyticsProperties = Record<string, AnalyticsPrimitive>

/**
 * Bucket profile counts so we never send exact identity-adjacent sizes
 * beyond coarse buckets.
 */
export function bucketProfileCount (count: number): string {
	if (count <= 0) {
		return '0'
	}
	if (count === 1) {
		return '1'
	}
	if (count === 2) {
		return '2'
	}
	return '3_plus'
}

/**
 * Allowlist-only sanitizer with sensitive-key denylist as defense in depth.
 */
export function sanitizeAnalyticsProperties (
	input: Record<string, unknown> | undefined,
): AnalyticsProperties | undefined {
	if (!input) {
		return undefined
	}
	const allowed = new Set<string>(
		ALLOWED_ANALYTICS_PROPERTY_KEYS.map((key) => key.toLowerCase()),
	)
	const blocked = new Set<string>(
		SENSITIVE_ANALYTICS_KEYS.map((key) => key.toLowerCase()),
	)
	const result: AnalyticsProperties = {}
	for (const [rawKey, value] of Object.entries(input)) {
		const key = rawKey.trim()
		if (!key) {
			continue
		}
		const lower = key.toLowerCase()
		if (blocked.has(lower) || !allowed.has(lower)) {
			continue
		}
		if (
			typeof value === 'string' ||
			typeof value === 'number' ||
			typeof value === 'boolean'
		) {
			if (typeof value === 'string' && value.length > 32) {
				continue
			}
			result[key] = value
		}
	}
	return Object.keys(result).length > 0 ? result : undefined
}
