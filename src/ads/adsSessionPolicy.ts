/**
 * Unified interstitial session policy (ForestMusic-safe UX).
 *
 * Primary triggers: schedule_share_return, launch_threshold.
 * Legacy statistics/pdf/neutral triggers are disabled to prevent uncontrolled
 * frequency. Configurable starting limits — not permanent business law.
 */

import {
	isProductionAppIdentity,
	isQaAppIdentity,
	resolveAuthoritativeAppVariant,
} from '@/src/config/app-identity'

import {
	INTERSTITIAL_GLOBAL_COOLDOWN_MS,
	INTERSTITIAL_MAX_PER_SESSION,
} from './adsMonetizationParams'

export {
	INTERSTITIAL_GLOBAL_COOLDOWN_MS,
	INTERSTITIAL_MAX_PER_SESSION,
} from './adsMonetizationParams'

export type InterstitialTrigger =
	| 'schedule_share_return'
	| 'launch_threshold'

/** Legacy triggers kept only for migration/tests — always rejected. */
export type LegacyInterstitialTrigger =
	| 'statistics_viewed'
	| 'pdf_shared'
	| 'neutral_navigation'

export type AdsSessionState = {
	/** Epoch ms when the ads session started. */
	startedAt: number
	/** Soft interaction counter (tab focuses, completed neutral actions). */
	interactionCount: number
	/** Interstitials shown in this process lifetime. */
	interstitialCountThisSession: number
	/** Last interstitial show epoch ms (null if none). */
	lastInterstitialAt: number | null
	/**
	 * True when this cold start is the user's first time reaching main UI.
	 * Interstitials are blocked for the entire first-launch session.
	 */
	isFirstLaunchSession: boolean
	/** Nested protected-flow depth (edit day, backup, salary, privacy, …). */
	protectedDepth: number
	/** True while onboarding / first-create flow is active. */
	isOnboardingActive: boolean
	/** True while system Share sheet / similar external UI owns the screen. */
	isShareSheetActive: boolean
	/** AppState === 'active'. */
	isAppActive: boolean
	/** Soft keyboard visible — block interstitial. */
	isKeyboardVisible: boolean
	/**
	 * Cold-launch threshold reached this session — one eligible opportunity.
	 * Cleared after a show attempt (fill or no-fill) or consent withdrawal.
	 */
	pendingLaunchOpportunity: boolean
}

export type InterstitialDecision =
	| { allowed: true }
	| { allowed: false; reason: string }

/**
 * Effective cooldown. Internal QA APKs may lower via
 * EXPO_PUBLIC_QA_INTERSTITIAL_COOLDOWN_MS (compile-time only).
 * Production builds ignore the QA override.
 * Baseline: adsMonetizationParams.INTERSTITIAL_GLOBAL_COOLDOWN_MS (Phase 9.6).
 */
export function getInterstitialGlobalCooldownMs (): number {
	const variant = resolveAuthoritativeAppVariant()
	if (isProductionAppIdentity(variant)) {
		return INTERSTITIAL_GLOBAL_COOLDOWN_MS
	}
	if (isQaAppIdentity(variant)) {
		const forced = Number(process.env.EXPO_PUBLIC_QA_INTERSTITIAL_COOLDOWN_MS)
		if (Number.isFinite(forced) && forced >= 0 && forced <= INTERSTITIAL_GLOBAL_COOLDOWN_MS) {
			return Math.floor(forced)
		}
	}
	return INTERSTITIAL_GLOBAL_COOLDOWN_MS
}

/** @deprecated Prefer INTERSTITIAL_GLOBAL_COOLDOWN_MS — kept for older tests. */
export const INTERSTITIAL_MIN_SESSION_MS = INTERSTITIAL_GLOBAL_COOLDOWN_MS

/** Soft interactions hint (share path may skip this via trigger rules). */
export const INTERSTITIAL_MIN_INTERACTIONS = 1

const PRIMARY_TRIGGERS: ReadonlySet<InterstitialTrigger> = new Set([
	'schedule_share_return',
	'launch_threshold',
])

export function createAdsSessionState (
	options: {
		now?: number
		isFirstLaunchSession?: boolean
	} = {},
): AdsSessionState {
	return {
		startedAt: options.now ?? Date.now(),
		interactionCount: 0,
		interstitialCountThisSession: 0,
		lastInterstitialAt: null,
		isFirstLaunchSession: options.isFirstLaunchSession ?? false,
		protectedDepth: 0,
		isOnboardingActive: false,
		isShareSheetActive: false,
		isAppActive: true,
		isKeyboardVisible: false,
		pendingLaunchOpportunity: false,
	}
}

export function recordAdsInteraction (
	state: AdsSessionState,
	amount: number = 1,
): AdsSessionState {
	return {
		...state,
		interactionCount: state.interactionCount + amount,
	}
}

export function markInterstitialShown (
	state: AdsSessionState,
	now: number = Date.now(),
): AdsSessionState {
	return {
		...state,
		interstitialCountThisSession: state.interstitialCountThisSession + 1,
		lastInterstitialAt: now,
		pendingLaunchOpportunity: false,
	}
}

/** After a no-fill / error / skip — consume launch opportunity without counting a show. */
export function consumeLaunchOpportunity (
	state: AdsSessionState,
): AdsSessionState {
	return {
		...state,
		pendingLaunchOpportunity: false,
	}
}

export function setPendingLaunchOpportunity (
	state: AdsSessionState,
	pending: boolean,
): AdsSessionState {
	return {
		...state,
		pendingLaunchOpportunity: pending,
	}
}

export function enterProtectedFlow (
	state: AdsSessionState,
): AdsSessionState {
	return {
		...state,
		protectedDepth: state.protectedDepth + 1,
	}
}

export function exitProtectedFlow (
	state: AdsSessionState,
): AdsSessionState {
	return {
		...state,
		protectedDepth: Math.max(0, state.protectedDepth - 1),
	}
}

export function setOnboardingActive (
	state: AdsSessionState,
	active: boolean,
): AdsSessionState {
	return {
		...state,
		isOnboardingActive: active,
	}
}

export function setShareSheetActive (
	state: AdsSessionState,
	active: boolean,
): AdsSessionState {
	return {
		...state,
		isShareSheetActive: active,
	}
}

export function setAppActive (
	state: AdsSessionState,
	active: boolean,
): AdsSessionState {
	return {
		...state,
		isAppActive: active,
	}
}

export function setKeyboardVisible (
	state: AdsSessionState,
	visible: boolean,
): AdsSessionState {
	return {
		...state,
		isKeyboardVisible: visible,
	}
}

/**
 * Decide whether an interstitial may show for a primary trigger.
 */
export function evaluateInterstitialEligibility (
	state: AdsSessionState,
	trigger: InterstitialTrigger | LegacyInterstitialTrigger | string,
	now: number = Date.now(),
): InterstitialDecision {
	if (!PRIMARY_TRIGGERS.has(trigger as InterstitialTrigger)) {
		return { allowed: false, reason: 'unsupported_or_legacy_trigger' }
	}
	if (state.isFirstLaunchSession) {
		return { allowed: false, reason: 'first_launch_session' }
	}
	if (state.isOnboardingActive) {
		return { allowed: false, reason: 'onboarding_active' }
	}
	if (state.protectedDepth > 0) {
		return { allowed: false, reason: 'protected_flow' }
	}
	if (!state.isAppActive) {
		return { allowed: false, reason: 'app_backgrounded' }
	}
	if (state.isShareSheetActive) {
		return { allowed: false, reason: 'share_sheet_active' }
	}
	if (state.isKeyboardVisible) {
		return { allowed: false, reason: 'keyboard_visible' }
	}
	if (state.interstitialCountThisSession >= INTERSTITIAL_MAX_PER_SESSION) {
		return { allowed: false, reason: 'session_cap' }
	}
	if (
		state.lastInterstitialAt != null &&
		now - state.lastInterstitialAt < getInterstitialGlobalCooldownMs()
	) {
		return { allowed: false, reason: 'global_cooldown' }
	}
	if (trigger === 'launch_threshold' && !state.pendingLaunchOpportunity) {
		return { allowed: false, reason: 'no_launch_opportunity' }
	}
	return { allowed: true }
}
