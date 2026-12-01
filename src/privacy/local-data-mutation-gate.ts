/**
 * Coordinated mutation gate for local data wipe.
 *
 * Wipe must:
 * 1. Block new user mutations (`wipeInProgress`)
 * 2. Bump generation so stale completions abandon React updates
 * 3. Drain in-flight user writes, reminder reschedules, AND exports
 * 4. Invalidate the reschedule pipeline so queued work is skipped
 *
 * Internal wipe bookkeeping (dual-deny journal, storage multiRemove) must
 * NOT enter `runLocalDataWrite` — that would deadlock on wipeInProgress.
 *
 * A generation check alone after AsyncStorage.setItem is insufficient —
 * the write itself can restore deleted data. Final deletion runs only
 * after in-flight work has drained (or never started).
 *
 * Exports (PDF / PNG / ICS) register here so a wipe cannot leave
 * regenerable personal schedule files behind a successful deletion.
 */

let clearGeneration = 0
let wipeInProgress = false
let inFlightWrites = 0
let inFlightReschedules = 0
let inFlightExports = 0
let reschedulePipelineEpoch = 0
const writeDrainWaiters: (() => void)[] = []
const rescheduleDrainWaiters: (() => void)[] = []
const exportDrainWaiters: (() => void)[] = []

function flushWriteDrainWaiters (): void {
	if (inFlightWrites > 0) {
		return
	}
	while (writeDrainWaiters.length > 0) {
		writeDrainWaiters.shift()?.()
	}
}

function flushRescheduleDrainWaiters (): void {
	if (inFlightReschedules > 0) {
		return
	}
	while (rescheduleDrainWaiters.length > 0) {
		rescheduleDrainWaiters.shift()?.()
	}
}

function flushExportDrainWaiters (): void {
	if (inFlightExports > 0) {
		return
	}
	while (exportDrainWaiters.length > 0) {
		exportDrainWaiters.shift()?.()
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

/** Epoch bumped when wipe invalidates queued reschedule work. */
export function getReschedulePipelineEpoch (): number {
	return reschedulePipelineEpoch
}

/**
 * Run a user-facing persistence write under the wipe gate.
 * Returns ok:false when a wipe is active or the generation changed mid-flight
 * — callers must not apply React state in that case.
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
		flushWriteDrainWaiters()
	}
}

/**
 * Track a reminder rebuild under the wipe gate.
 * Blocked while wipe is active; in-flight work is drained before cancel.
 */
export async function runLocalDataReschedule<T> (
	operation: () => Promise<T>,
): Promise<{ ok: true; value: T } | { ok: false }> {
	if (wipeInProgress) {
		return { ok: false }
	}
	const generation = clearGeneration
	const pipelineEpoch = reschedulePipelineEpoch
	inFlightReschedules += 1
	try {
		const value = await operation()
		if (
			wipeInProgress ||
			clearGeneration !== generation ||
			pipelineEpoch !== reschedulePipelineEpoch
		) {
			return { ok: false }
		}
		return { ok: true, value }
	} finally {
		inFlightReschedules -= 1
		flushRescheduleDrainWaiters()
	}
}

/**
 * Track PDF / PNG / ICS export under the wipe gate.
 * Blocked while wipe is active; in-flight exports drain before scrub so
 * late native capture cannot publish schedule files after deletion.
 */
export async function runLocalDataExport<T> (
	operation: () => Promise<T>,
): Promise<{ ok: true; value: T } | { ok: false }> {
	if (wipeInProgress) {
		return { ok: false }
	}
	const generation = clearGeneration
	inFlightExports += 1
	try {
		const value = await operation()
		if (wipeInProgress || clearGeneration !== generation) {
			return { ok: false }
		}
		return { ok: true, value }
	} finally {
		inFlightExports -= 1
		flushExportDrainWaiters()
	}
}

/** Wait until every in-flight gated write has settled. */
export async function drainLocalDataWrites (): Promise<void> {
	if (inFlightWrites === 0) {
		return
	}
	await new Promise<void>((resolve) => {
		writeDrainWaiters.push(resolve)
	})
}

/** Wait until every in-flight gated reschedule has settled. */
export async function drainLocalDataReschedules (): Promise<void> {
	if (inFlightReschedules === 0) {
		return
	}
	await new Promise<void>((resolve) => {
		rescheduleDrainWaiters.push(resolve)
	})
}

/** Wait until every in-flight gated export has settled. */
export async function drainLocalDataExports (): Promise<void> {
	if (inFlightExports === 0) {
		return
	}
	await new Promise<void>((resolve) => {
		exportDrainWaiters.push(resolve)
	})
}

type WipeBeginListener = () => void

const wipeBeginListeners = new Set<WipeBeginListener>()

/**
 * Register a listener invoked when a wipe epoch begins (before drains).
 * Used to cancel delayed share-return advertising timers.
 */
export function registerWipeBeginListener (
	listener: WipeBeginListener,
): () => void {
	wipeBeginListeners.add(listener)
	return () => {
		wipeBeginListeners.delete(listener)
	}
}

/**
 * Begin a wipe epoch: block new mutations, bump generation, invalidate
 * queued reschedules, drain in-flight writes / reschedules / exports.
 * Caller performs storage scrub, then must call `endLocalDataWipe()`.
 */
export async function beginLocalDataWipe (): Promise<number> {
	wipeInProgress = true
	clearGeneration += 1
	reschedulePipelineEpoch += 1
	for (const listener of wipeBeginListeners) {
		listener()
	}
	await drainLocalDataWrites()
	await drainLocalDataReschedules()
	await drainLocalDataExports()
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
	inFlightReschedules = 0
	inFlightExports = 0
	reschedulePipelineEpoch = 0
	writeDrainWaiters.length = 0
	rescheduleDrainWaiters.length = 0
	exportDrainWaiters.length = 0
	// Keep wipeBeginListeners — modules register once at import time.
}
