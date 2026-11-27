/**
 * AppMetrica wrapper — activates only when a real API key is configured AND
 * optional analytics consent + store flag allow it.
 * Failures never throw to callers; missing key is a quiet no-op.
 *
 * Uses AppMetrica.activate() from @appmetrica/react-native-analytics@4.2.0
 * (activateWithConfig is outdated README API and must not be used).
 * setDataSendingEnabled is supported on the installed native bridge.
 *
 * ZERO LOCATION: locationTracking is always forced false at activate + runtime.
 *
 * Limitation: Disabling application AppMetrica does not stop telemetry that
 * may be embedded inside Yandex Mobile Ads when ads are initialized.
 */

import { getOptionalSdkPermissions } from '@/src/privacy/optional-sdk-sync'
import { getActiveStoreConfig } from '@/src/config/active-store'

import {
	hasAppMetricaApiKey,
	resolveAppMetricaApiKey,
} from './analyticsConfig'
import {
	sanitizeAnalyticsProperties,
	type AnalyticsEventName,
	type AnalyticsProperties,
} from './events'

type AppMetricaActivationConfig = {
	apiKey: string
	sessionTimeout?: number
	firstActivationAsUpdate?: boolean
	logs?: boolean
	locationTracking?: boolean
}

type AppMetricaModule = {
	activate: (config: AppMetricaActivationConfig) => void
	reportEvent: (
		name: string,
		params?: Record<string, string | number | boolean>,
	) => void
	setLocationTracking?: (enabled: boolean) => void
	setDataSendingEnabled?: (enabled: boolean) => void
}

let activated = false
let dataSendingEnabled = false
/**
 * Set only after native activate() throws — avoids hammering a broken SDK.
 * SDK-unavailable / missing-key do NOT lock retries forever.
 */
let activationFailedPermanently = false

/**
 * True when `value` exposes the AppMetrica 4.2 activate/reportEvent surface.
 * Classes are typeof 'function' in JS — must not require typeof === 'object'.
 */
function isAppMetricaModule (value: unknown): value is AppMetricaModule {
	if (value == null) {
		return false
	}
	const kind = typeof value
	if (kind !== 'object' && kind !== 'function') {
		return false
	}
	const record = value as Record<string, unknown>
	return (
		typeof record.activate === 'function' &&
		typeof record.reportEvent === 'function'
	)
}

/**
 * Resolve the AppMetrica default export (or module itself) when it exposes
 * activate() as required by SDK 4.2.0.
 * Accepts object OR callable/class default exports (Hermes runtime).
 */
export function resolveAppMetricaModule (
	mod: unknown,
): AppMetricaModule | null {
	if (isAppMetricaModule(mod)) {
		return mod
	}
	if (mod == null) {
		return null
	}
	const kind = typeof mod
	if (kind !== 'object' && kind !== 'function') {
		return null
	}
	const nested = (mod as { default?: unknown }).default
	if (isAppMetricaModule(nested)) {
		return nested
	}
	return null
}

function loadAppMetrica (): AppMetricaModule | null {
	try {
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const mod = require('@appmetrica/react-native-analytics')
		return resolveAppMetricaModule(mod)
	} catch {
		return null
	}
}

function analyticsRuntimeAllowed (): boolean {
	if (!getActiveStoreConfig().optionalAnalyticsEnabled) {
		return false
	}
	return getOptionalSdkPermissions().analyticsAllowed
}

/**
 * Activate AppMetrica once on success. Defensive consent check — callers must
 * not rely solely on provider wiring. Safe when the key is missing or the
 * native module is unavailable (Expo Go / incomplete native build).
 */
export function activateAnalytics (
	options: { locationTracking?: boolean } = {},
): { ok: boolean; reason?: string } {
	if (!analyticsRuntimeAllowed()) {
		setAnalyticsDataSendingEnabled(false)
		return { ok: false, reason: 'consent_or_store_denied' }
	}
	if (activated) {
		setAnalyticsLocationTracking(false)
		return { ok: true }
	}
	if (activationFailedPermanently) {
		return { ok: false, reason: 'activation_failed_earlier' }
	}
	const apiKey = resolveAppMetricaApiKey()
	if (!apiKey) {
		return { ok: false, reason: 'missing_api_key' }
	}
	const sdk = loadAppMetrica()
	if (!sdk) {
		return { ok: false, reason: 'sdk_unavailable' }
	}
	// Recheck immediately before native activate (race with withdrawal).
	if (!analyticsRuntimeAllowed()) {
		setAnalyticsDataSendingEnabled(false)
		return { ok: false, reason: 'consent_or_store_denied' }
	}
	try {
		sdk.activate({
			apiKey,
			sessionTimeout: 120,
			firstActivationAsUpdate: false,
			logs: __DEV__,
			// ZERO LOCATION — never enable AppMetrica location tracking.
			locationTracking: options.locationTracking === true ? false : false,
		})
		activated = true
		dataSendingEnabled = true
		setAnalyticsLocationTracking(false)
		return { ok: true }
	} catch {
		activationFailedPermanently = true
		activated = false
		return { ok: false, reason: 'activation_threw' }
	}
}

/** Force AppMetrica location tracking off (idempotent, best-effort). */
export function setAnalyticsLocationTracking (enabled: boolean): void {
	try {
		const sdk = loadAppMetrica()
		sdk?.setLocationTracking?.(enabled)
	} catch {
		/* ignore */
	}
}

/** Toggle AppMetrica data sending after withdrawal / restore. */
export function setAnalyticsDataSendingEnabled (enabled: boolean): void {
	dataSendingEnabled = enabled
	try {
		const sdk = loadAppMetrica()
		sdk?.setDataSendingEnabled?.(enabled)
	} catch {
		/* ignore */
	}
}

/** Report a privacy-safe custom event. Never throws. */
export function trackEvent (
	name: AnalyticsEventName | string,
	properties?: Record<string, unknown>,
): void {
	try {
		if (!analyticsRuntimeAllowed() || !dataSendingEnabled) {
			return
		}
		if (!activated && hasAppMetricaApiKey()) {
			activateAnalytics({ locationTracking: false })
		}
		if (!activated || !dataSendingEnabled || !analyticsRuntimeAllowed()) {
			return
		}
		const sdk = loadAppMetrica()
		if (!sdk) {
			return
		}
		const clean = sanitizeAnalyticsProperties(properties)
		if (clean) {
			sdk.reportEvent(name, clean as AnalyticsProperties)
		} else {
			sdk.reportEvent(name)
		}
	} catch {
		// Analytics must never crash product flows.
	}
}

/** Test helper — reset module state between Jest cases. */
export function __resetAnalyticsForTests (): void {
	activated = false
	activationFailedPermanently = false
	dataSendingEnabled = false
}

export function isAnalyticsActivated (): boolean {
	return activated
}

export function isAnalyticsDataSendingEnabled (): boolean {
	return dataSendingEnabled
}
