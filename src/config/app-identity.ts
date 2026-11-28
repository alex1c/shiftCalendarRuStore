/**
 * Authoritative application identity for ads / QA gates.
 *
 * Embedded `extra.appVariant` from app.config.ts is the single source of
 * truth for release/QA APKs. Conflicting EXPO_PUBLIC_* flags must never
 * elevate a production identity into demo/QA advertising mode.
 */

import Constants from 'expo-constants'

export type AppVariant = 'production' | 'qa' | 'development'

let testOverride: AppVariant | null = null

/** Test-only override so Jest can pin identity without Expo Constants. */
export function setAppVariantForTests (variant: AppVariant | null): void {
	testOverride = variant
}

function readEmbeddedAppVariant (): string | undefined {
	const extra = Constants.expoConfig?.extra as
		| { appVariant?: string }
		| undefined
	return extra?.appVariant
}

function normalizeVariant (raw: string | undefined | null): AppVariant | null {
	const trimmed = raw?.trim().toLowerCase()
	if (trimmed === 'production' || trimmed === 'qa' || trimmed === 'development') {
		return trimmed
	}
	return null
}

/**
 * Resolve the authoritative app variant.
 *
 * Precedence:
 * 1. Test override
 * 2. Embedded Expo `extra.appVariant` (baked at prebuild / bundle time)
 * 3. APP_VARIANT process env (native/Gradle / Node tooling)
 * 4. EXPO_PUBLIC_APP_VARIANT only when no stronger identity exists
 * 5. development
 *
 * Conflict rule: when embedded (or APP_VARIANT) is `production`, any
 * EXPO_PUBLIC_APP_VARIANT=qa / QA_DEMO_ADS flag is ignored for identity.
 */
export function resolveAuthoritativeAppVariant (
	options: {
		embedded?: string | undefined
		appVariantEnv?: string | undefined
		expoPublicVariant?: string | undefined
		isDev?: boolean
	} = {},
): AppVariant {
	if (testOverride) {
		return testOverride
	}
	const embedded = normalizeVariant(
		options.embedded ?? readEmbeddedAppVariant(),
	)
	if (embedded) {
		return embedded
	}
	const appEnv = normalizeVariant(
		options.appVariantEnv ??
			(typeof process !== 'undefined' ? process.env.APP_VARIANT : undefined),
	)
	if (appEnv) {
		return appEnv
	}
	const pub = normalizeVariant(
		options.expoPublicVariant ??
			(typeof process !== 'undefined'
				? process.env.EXPO_PUBLIC_APP_VARIANT
				: undefined),
	)
	if (pub) {
		return pub
	}
	const isDev =
		options.isDev ??
		(typeof __DEV__ === 'boolean' ? __DEV__ : true)
	return isDev ? 'development' : 'production'
}

/** True when the authoritative identity is the store-bound production build. */
export function isProductionAppIdentity (
	variant: AppVariant = resolveAuthoritativeAppVariant(),
): boolean {
	return variant === 'production'
}

/** True when the authoritative identity is the internal QA APK. */
export function isQaAppIdentity (
	variant: AppVariant = resolveAuthoritativeAppVariant(),
): boolean {
	return variant === 'qa'
}

/**
 * Detect conflicting public flags that claim QA while identity is production.
 * Used by validators and regression tests — never elevates identity to QA.
 */
export function hasConflictingQaPublicFlags (
	variant: AppVariant = resolveAuthoritativeAppVariant(),
): boolean {
	if (variant !== 'production') {
		return false
	}
	const pub = typeof process !== 'undefined'
		? process.env.EXPO_PUBLIC_APP_VARIANT
		: undefined
	const demo = typeof process !== 'undefined'
		? process.env.EXPO_PUBLIC_QA_DEMO_ADS
		: undefined
	return pub === 'qa' || demo === '1'
}
