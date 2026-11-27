/**
 * Generation-guarded optional SDK permission sync.
 * Reject / withdraw flips gates immediately; bootstrap effects observe flags.
 */

export type OptionalSdkPermissions = {
	analyticsAllowed: boolean
	adsAllowed: boolean
}

type Listener = (next: OptionalSdkPermissions) => void

let current: OptionalSdkPermissions = {
	analyticsAllowed: false,
	adsAllowed: false,
}
let generation = 0
const listeners = new Set<Listener>()

/** Synchronous gate flip — call before any await on deny paths. */
export function applyOptionalSdkPermissionsSync (
	next: OptionalSdkPermissions,
): number {
	generation += 1
	current = { ...next }
	for (const listener of listeners) {
		listener(current)
	}
	return generation
}

export function getOptionalSdkPermissions (): OptionalSdkPermissions {
	return { ...current }
}

export function getOptionalSdkSyncGeneration (): number {
	return generation
}

export function subscribeOptionalSdkPermissions (
	listener: Listener,
): () => void {
	listeners.add(listener)
	listener(current)
	return () => {
		listeners.delete(listener)
	}
}

export function resetOptionalSdkSyncForTests (): void {
	current = { analyticsAllowed: false, adsAllowed: false }
	generation = 0
	listeners.clear()
}
