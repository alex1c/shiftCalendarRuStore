/** Export data and provenance are acquired together from the profile repository. */
import type { ScheduleProfile } from '@/src/domain/profiles'
import { getProfiles, getActiveProfileId } from '@/src/storage'
import {
	getLocalDataClearGeneration,
	isLocalDataGenerationCurrent,
	isLocalDataWipeInProgress,
	runLocalDataWrite,
} from '@/src/privacy/local-data-mutation-gate'

export const EXPORT_ABORTED_WIPE = 'EXPORT_ABORTED_WIPE'
export const EXPORT_SOURCE_PROVENANCE_REQUIRED = 'EXPORT_SOURCE_PROVENANCE_REQUIRED'
export type ExportSourceContext = {
	readonly sourceEpoch: number
	readonly primary: ScheduleProfile
	readonly secondary: ScheduleProfile | null
}
const issuedSources = new WeakSet<object>()
const modelBindings = new WeakMap<object, ExportSourceContext>()
function freezeTree<T> (value: T): T {
	if (value && typeof value === 'object') {
		for (const child of Object.values(value)) freezeTree(child)
		Object.freeze(value)
	}
	return value
}
/** IDs only. React closures and caller-owned objects are never data sources. */
export async function acquireExportSourceContext (selection: {
	primaryProfileId?: string
	secondaryProfileId?: string
} = {}): Promise<ExportSourceContext> {
	if (isLocalDataWipeInProgress()) throw new Error(EXPORT_ABORTED_WIPE)
	if (!selection || typeof selection !== 'object' ||
		Object.keys(selection).some(key => key !== 'primaryProfileId' && key !== 'secondaryProfileId') ||
		Object.values(selection).some(id => typeof id !== 'string' || !id)) {
		throw new Error(EXPORT_SOURCE_PROVENANCE_REQUIRED)
	}
	const generation = getLocalDataClearGeneration()
	// Provider hydration uses this repository. Migration may write, so drain the read too.
	const result = await runLocalDataWrite(async () => {
		const profiles = await getProfiles()
		const primaryId = selection.primaryProfileId ?? await getActiveProfileId()
		const primary = profiles.find(profile => profile.id === primaryId)
		const secondary = selection.secondaryProfileId
			? profiles.find(profile => profile.id === selection.secondaryProfileId)
			: null
		if (!primary || (selection.secondaryProfileId && !secondary)) throw new Error('EXPORT_SOURCE_UNAVAILABLE')
		return { primary, secondary: secondary ?? null }
	})
	if (!result.ok || !isLocalDataGenerationCurrent(generation)) throw new Error(EXPORT_ABORTED_WIPE)
	const snapshot: ExportSourceContext = freezeTree({ sourceEpoch: generation, ...JSON.parse(JSON.stringify(result.value)) })
	issuedSources.add(snapshot)
	return snapshot
}
export function requireExportSourceContext (source: ExportSourceContext | null | undefined): ExportSourceContext {
	if (!source || !issuedSources.has(source)) throw new Error(EXPORT_SOURCE_PROVENANCE_REQUIRED)
	return source
}
export function assertExportSourceContextCurrent (source: ExportSourceContext): void {
	const required = requireExportSourceContext(source)
	if (!isLocalDataGenerationCurrent(required.sourceEpoch)) throw new Error(EXPORT_ABORTED_WIPE)
}
/** Opaque model binding survives presentation-only spreads/localization. */
export function bindExportModel (source: ExportSourceContext): object {
	assertExportSourceContextCurrent(source)
	const binding = Object.freeze({})
	modelBindings.set(binding, source)
	return binding
}
export function assertExportModelSource (model: { source: ExportSourceContext; sourceEpoch: number; sourceBinding: object }): void {
	if (modelBindings.get(model.sourceBinding) !== model.source || model.sourceEpoch !== model.source?.sourceEpoch) throw new Error(EXPORT_SOURCE_PROVENANCE_REQUIRED)
	assertExportSourceContextCurrent(model.source)
}
