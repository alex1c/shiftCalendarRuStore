/**
 * Phase 9.4 — Google UMP is preserved in-tree but inactive unless explicitly
 * re-enabled. Default release / QA configuration must not initialize UMP,
 * request Google consent forms, or require an AdMob APPLICATION_ID.
 *
 * Opt-in (future owner approval only):
 *   EXPO_PUBLIC_ENABLE_GOOGLE_UMP=1
 */

/**
 * True only when the owner explicitly re-enables Google UMP.
 * Default: false for all stores and variants.
 */
export function isGoogleUmpFeatureEnabled (
	env: NodeJS.ProcessEnv = process.env,
): boolean {
	return env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP === '1'
}
