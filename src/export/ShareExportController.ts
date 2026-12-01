/**
 * Shared share-return interstitial controller for PDF / PNG / ICS.
 * One opportunity after the system share sheet returns — never stacked
 * per format selection, preview, or generation step.
 *
 * Share-return timers carry the export wipe-generation epoch so a
 * completed local-data deletion cannot create a stale advertising
 * opportunity.
 */

import { registerWipeBeginListener } from '@/src/privacy/local-data-mutation-gate'

import { isExportEpochCurrent } from './export-wipe-coordination'

export type ShareExportFormat = 'pdf' | 'png' | 'ics'

export type ShareExportHooks = {
	setShareSheet: (active: boolean) => void
	requestInterstitial: (trigger: 'schedule_share_return') => Promise<boolean> | boolean
}

const pendingShareReturnTimers = new Set<ReturnType<typeof setTimeout>>()

/** Cancel delayed share-return callbacks (called when wipe begins). */
export function cancelPendingShareReturnTimers (): void {
	for (const timer of pendingShareReturnTimers) {
		clearTimeout(timer)
	}
	pendingShareReturnTimers.clear()
}

export function resetShareExportControllerForTests (): void {
	cancelPendingShareReturnTimers()
}

// Cancel delayed share-return ads as soon as a wipe epoch begins.
registerWipeBeginListener(() => {
	cancelPendingShareReturnTimers()
})

/**
 * Run an export+share operation under the shared interstitial policy.
 * `operation` should open the system share sheet and resolve when it returns
 * (success or cancel — Android cannot always distinguish).
 *
 * `exportEpoch` is the wipe-generation captured when the export file was
 * created — never refreshed at share-return time for a stale artifact.
 * Pass `null` (or a getter returning `null`) until creation publishes the
 * real epoch (create-then-share flows).
 */
export async function runShareExportWithInterstitial (
	hooks: ShareExportHooks,
	operation: () => Promise<void>,
	exportEpoch: number | null | (() => number | null),
): Promise<{ shared: boolean; error: unknown | null }> {
	const readEpoch = (): number | null =>
		typeof exportEpoch === 'function' ? exportEpoch() : exportEpoch

	const epochBefore = readEpoch()
	// Skip stale-check only while creation has not published an epoch yet.
	if (epochBefore != null && !isExportEpochCurrent(epochBefore)) {
		return { shared: false, error: new Error('EXPORT_ABORTED_WIPE') }
	}

	hooks.setShareSheet(true)
	let shared = false
	let error: unknown | null = null
	let frozenEpoch: number | null = null
	try {
		await operation()
		const epochAfter = readEpoch()
		frozenEpoch = epochAfter
		if (epochAfter == null || !isExportEpochCurrent(epochAfter)) {
			shared = false
			error = new Error('EXPORT_ABORTED_WIPE')
		} else {
			shared = true
		}
	} catch (err) {
		error = err
	} finally {
		hooks.setShareSheet(false)
	}

	if (
		shared &&
		frozenEpoch != null &&
		isExportEpochCurrent(frozenEpoch)
	) {
		// Freeze the creation epoch — never re-read live generation later.
		const epochForTimer = frozenEpoch
		const timer = setTimeout(() => {
			pendingShareReturnTimers.delete(timer)
			if (!isExportEpochCurrent(epochForTimer)) {
				return
			}
			void hooks.requestInterstitial('schedule_share_return')
		}, 400)
		pendingShareReturnTimers.add(timer)
	}
	return { shared, error }
}
