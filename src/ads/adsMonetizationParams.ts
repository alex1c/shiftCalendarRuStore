/**
 * Central advertising monetization parameters (ForestMusic).
 *
 * Tunable for measurement-based optimization — not permanent business law.
 * Phase 9.6 balances: shorter interstitial cooldown, higher session cap,
 * earlier launch threshold; banner failure retries stay bounded per Yandex docs.
 *
 * Official sticky-banner guidance (Yandex RN 8.x): strongly discourage
 * unrestricted retry from onAdFailedToLoad; if retries are needed, limit them.
 * https://ads.yandex.com/helpcenter/en/dev/react-native/adaptive-sticky-banner
 */

/** Wall-clock cooldown between any two interstitial impressions. */
export const INTERSTITIAL_GLOBAL_COOLDOWN_MS = 90_000

/** Maximum interstitial impressions per JS process session. */
export const INTERSTITIAL_MAX_PER_SESSION = 5

/** Inclusive randomized cold-launch threshold bounds. */
export const LAUNCH_THRESHOLD_MIN = 6
export const LAUNCH_THRESHOLD_MAX = 10

/**
 * Delays (ms) after a failed banner load before the next bounded remount.
 * Max three retries after the initial request (four attempts total).
 */
export const BANNER_RETRY_DELAYS_MS = [30_000, 60_000, 120_000] as const

export const BANNER_MAX_AUTO_RETRIES = BANNER_RETRY_DELAYS_MS.length
