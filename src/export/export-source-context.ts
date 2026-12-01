/**
 * Authoritative export source provenance.
 *
 * An ExportSourceContext may only be acquired from live application state
 * while no wipe is in progress. Retained raw profiles / models must carry
 * this context — rebuilding must copy it, never mint a fresh epoch.
 */

import {
	getLocalDataClearGeneration,
	isLocalDataGenerationCurrent,
	isLocalDataWipeInProgress,
} from '@/src/privacy/local-data-mutation-gate'

export const EXPORT_ABORTED_WIPE = 'EXPORT_ABORTED_WIPE'
export const EXPORT_SOURCE_PROVENANCE_REQUIRED =
	'EXPORT_SOURCE_PROVENANCE_REQUIRED'

/**
 * Opaque provenance handle. Callers must treat `sourceEpoch` as immutable
 * for the lifetime of the bound schedule data.
 */
export type ExportSourceContext = {
	readonly sourceEpoch: number
}

/**
 * Acquire provenance from authoritative current application state.
 * Fails closed during wipe. Never use this to refresh a retained source.
 */
export function acquireExportSourceContext (): ExportSourceContext {
	if (isLocalDataWipeInProgress()) {
		throw new Error(EXPORT_ABORTED_WIPE)
	}
	return Object.freeze({
		sourceEpoch: getLocalDataClearGeneration(),
	})
}

/**
 * Require a typed source context. Missing provenance fails closed —
 * there is no current-generation fallback.
 */
export function requireExportSourceContext (
	source: ExportSourceContext | null | undefined,
): ExportSourceContext {
	if (
		source == null ||
		typeof source.sourceEpoch !== 'number' ||
		!Number.isFinite(source.sourceEpoch)
	) {
		throw new Error(EXPORT_SOURCE_PROVENANCE_REQUIRED)
	}
	return source
}

/** Assert the source context is still the live wipe generation. */
export function assertExportSourceContextCurrent (
	source: ExportSourceContext,
): void {
	const required = requireExportSourceContext(source)
	if (
		isLocalDataWipeInProgress() ||
		!isLocalDataGenerationCurrent(required.sourceEpoch)
	) {
		throw new Error(EXPORT_ABORTED_WIPE)
	}
}
