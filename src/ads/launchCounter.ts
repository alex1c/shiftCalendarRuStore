/**
 * Persistent cold-launch interstitial counter.
 *
 * Counts meaningful JS cold starts only (module flag). Does not count
 * Fast Refresh re-renders, navigation, or AppState resume.
 * Next threshold is randomly chosen in [10, 15] (injectable RNG).
 */

import AsyncStorage from '@react-native-async-storage/async-storage'

export const ADS_LAUNCH_COUNTER_STORAGE_KEY =
	'@shiftcalendar/ads-launch-counter-v1'

export const LAUNCH_THRESHOLD_MIN = 10
export const LAUNCH_THRESHOLD_MAX = 15

export const ADS_LAUNCH_COUNTER_SCHEMA_VERSION = 1

export type LaunchCounterState = {
	schemaVersion: number
	launchCount: number
	nextThreshold: number
}

const DEFAULT_STATE = (): LaunchCounterState => ({
	schemaVersion: ADS_LAUNCH_COUNTER_SCHEMA_VERSION,
	launchCount: 0,
	nextThreshold: LAUNCH_THRESHOLD_MIN,
})

/** Inclusive random integer in [min, max]. */
export function pickLaunchThreshold (
	random: () => number = Math.random,
): number {
	const span = LAUNCH_THRESHOLD_MAX - LAUNCH_THRESHOLD_MIN + 1
	return LAUNCH_THRESHOLD_MIN + Math.floor(random() * span)
}

function parseState (raw: unknown): LaunchCounterState | null {
	if (!raw || typeof raw !== 'object') {
		return null
	}
	const obj = raw as Record<string, unknown>
	if (obj.schemaVersion !== ADS_LAUNCH_COUNTER_SCHEMA_VERSION) {
		return null
	}
	if (typeof obj.launchCount !== 'number' || typeof obj.nextThreshold !== 'number') {
		return null
	}
	if (
		obj.nextThreshold < LAUNCH_THRESHOLD_MIN ||
		obj.nextThreshold > LAUNCH_THRESHOLD_MAX
	) {
		return null
	}
	return {
		schemaVersion: ADS_LAUNCH_COUNTER_SCHEMA_VERSION,
		launchCount: Math.max(0, Math.floor(obj.launchCount)),
		nextThreshold: Math.floor(obj.nextThreshold),
	}
}

export async function readLaunchCounterState (): Promise<LaunchCounterState> {
	try {
		const body = await AsyncStorage.getItem(ADS_LAUNCH_COUNTER_STORAGE_KEY)
		if (!body) {
			return DEFAULT_STATE()
		}
		const parsed = parseState(JSON.parse(body) as unknown)
		return parsed ?? DEFAULT_STATE()
	} catch {
		return DEFAULT_STATE()
	}
}

export async function writeLaunchCounterState (
	state: LaunchCounterState,
): Promise<void> {
	await AsyncStorage.setItem(
		ADS_LAUNCH_COUNTER_STORAGE_KEY,
		JSON.stringify({
			schemaVersion: ADS_LAUNCH_COUNTER_SCHEMA_VERSION,
			launchCount: state.launchCount,
			nextThreshold: state.nextThreshold,
		}),
	)
}

export async function clearLaunchCounterState (): Promise<void> {
	await AsyncStorage.removeItem(ADS_LAUNCH_COUNTER_STORAGE_KEY)
}

export type ColdLaunchIncrementResult = {
	state: LaunchCounterState
	/** True when this cold launch crossed the threshold — one opportunity. */
	thresholdReached: boolean
}

/**
 * Increment once per cold start. When threshold is reached, reset count to 0
 * and pick a new threshold so opportunities do not accumulate.
 */
export function applyColdLaunchIncrement (
	current: LaunchCounterState,
	random: () => number = Math.random,
): ColdLaunchIncrementResult {
	const nextCount = current.launchCount + 1
	const threshold =
		current.nextThreshold >= LAUNCH_THRESHOLD_MIN &&
		current.nextThreshold <= LAUNCH_THRESHOLD_MAX
			? current.nextThreshold
			: pickLaunchThreshold(random)

	if (nextCount >= threshold) {
		return {
			thresholdReached: true,
			state: {
				schemaVersion: ADS_LAUNCH_COUNTER_SCHEMA_VERSION,
				launchCount: 0,
				nextThreshold: pickLaunchThreshold(random),
			},
		}
	}

	return {
		thresholdReached: false,
		state: {
			schemaVersion: ADS_LAUNCH_COUNTER_SCHEMA_VERSION,
			launchCount: nextCount,
			nextThreshold: threshold,
		},
	}
}

let countedThisRuntime = false

/** Test helper — allow a second cold-launch count in the same Jest process. */
export function resetColdLaunchRuntimeFlagForTests (): void {
	countedThisRuntime = false
}

/**
 * Persist + return whether a launch interstitial opportunity should open.
 * No-ops on subsequent calls in the same JS runtime (Fast Refresh safe-ish).
 */
export async function recordMeaningfulColdLaunch (options: {
	random?: () => number
	force?: boolean
} = {}): Promise<ColdLaunchIncrementResult> {
	if (countedThisRuntime && options.force !== true) {
		const state = await readLaunchCounterState()
		return { state, thresholdReached: false }
	}
	countedThisRuntime = true

	const current = await readLaunchCounterState()
	// Ensure a threshold exists on first ever run.
	const seeded: LaunchCounterState =
		current.launchCount === 0 &&
		current.nextThreshold === LAUNCH_THRESHOLD_MIN &&
		!(await AsyncStorage.getItem(ADS_LAUNCH_COUNTER_STORAGE_KEY))
			? {
					...current,
					nextThreshold: pickLaunchThreshold(options.random),
				}
			: current

	const result = applyColdLaunchIncrement(seeded, options.random)
	await writeLaunchCounterState(result.state)
	return result
}
