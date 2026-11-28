/**
 * Coordinated mutation gate for local data wipe.
 *
 * Wipe must:
 * 1. Block new persists (`wipeInProgress`)
 * 2. Bump generation so stale completions abandon React updates
 * 3. Drain in-flight writes before storage removal
 *
 * A generation check alone after AsyncStorage.setItem is insufficient —
 * the write itself can restore deleted data. Final deletion runs only
 * after in-flight work has drained (or never started).
 */

let clearGeneration = 0
let wipeInProgress = false
let inFlightWrites = 0
const drainWaiters: (() => void)[] = []

function flushDrainWaiters (): void {
	if (inFlightWrites > 0) {
		return
	}
	while (drainWaiters.length > 0) {
		const resolve = drainWaiters.shift()
		resolve?.()
	}
}

/** Monotonic wipe generation — stale async work compares against this. */
export function getLocalDataClearGeneration (): number {
	return clearGeneration
}

/** True while a wipe is draining / scrubbing storage. */
export function isLocalDataWipeInProgress (): boolean {
	return wipeInProgress
}

/** True when a captured generation is still the live wipe epoch. */
export function isLocalDataGenerationCurrent (generation: number): boolean {
	return generation === clearGeneration && !wipeInProgress
}

/**
 * Run a persistence write under the wipe gate.
 * Returns ok:false when a wipe is active or the generation changed mid-flight
 * — callers must not apply React state or schedule reminders in that case.
 */
export async function runLocalDataWrite<T> (
	operation: () => Promise<T>,
): Promise<{ ok: true; value: T } | { ok: false }> {
	if (wipeInProgress) {
		return { ok: false }
	}
	const generation = clearGeneration
	inFlightWrites += 1
	try {
		const value = await operation()
		if (wipeInProgress || clearGeneration !== generation) {
			return { ok: false }
		}
		return { ok: true, value }
	} finally {
		inFlightWrites -= 1
		flushDrainWaiters()
	}
}

/** Wait until every in-flight gated write has settled. */
export async function drainLocalDataWrites (): Promise<void> {
	if (inFlightWrites === 0) {
		return
	}
	await new Promise<void>((resolve) => {
		drainWaiters.push(resolve)
	})
}

/**
 * Begin a wipe epoch: block new writes, bump generation, drain in-flight.
 * Caller performs storage scrub, then must call `endLocalDataWipe()`.
 */
export async function beginLocalDataWipe (): Promise<number> {
	wipeInProgress = true
	clearGeneration += 1
	await drainLocalDataWrites()
	return clearGeneration
}

/** Release the wipe lock so normal persists can resume after a successful scrub. */
export function endLocalDataWipe (): void {
	wipeInProgress = false
}

/** Test helper — reset gate state between Jest cases. */
export function resetLocalDataMutationGateForTests (): void {
	clearGeneration = 0
	wipeInProgress = false
	inFlightWrites = 0
	drainWaiters.length = 0
}
