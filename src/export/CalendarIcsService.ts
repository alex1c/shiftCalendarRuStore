/**
 * Write ICS to the app-owned export directory and open the system share sheet.
 * Generation stays on-device; no uploads.
 */

import {
	EncodingType,
	writeAsStringAsync,
} from 'expo-file-system/legacy'

import {
	buildIcsCalendar,
	toAsciiFileSlug,
	type IcsBuildInput,
	type IcsBuildResult,
} from '@/src/domain'
import {
	assertExportSourceContextCurrent,
	requireExportSourceContext,
	type ExportSourceContext,
} from './export-source-context'
import {
	assertExportSourceCurrent,
	deleteExportFileIfPresent,
	deleteOwnedExportUri,
	resolveExportTargetFile,
	runGuardedExport,
	runGuardedShareHandoff,
	takeNativeExportOwnership,
} from './export-wipe-coordination'

export type CreatedCalendarIcs = IcsBuildResult & {
	uri: string
	exportEpoch: number
}

export type CreateCalendarIcsInput = Omit<IcsBuildInput, 'schedule' | 'overrides' | 'profileId' | 'calendarName'> & {
	/** Required provenance — no current-generation fallback. */
	source: ExportSourceContext
}

/**
 * Serialize ICS into the app-owned export directory.
 * Requires a typed source context acquired from live application state.
 */
export async function createCalendarIcs (
	input: CreateCalendarIcsInput,
): Promise<CreatedCalendarIcs> {
	const source = requireExportSourceContext(input.source)
	assertExportSourceContextCurrent(source)
	const exportEpoch = source.sourceEpoch

	return runGuardedExport(
		async () => {
			assertExportSourceCurrent(exportEpoch)
			if ('schedule' in input || 'overrides' in input || 'profileId' in input || 'calendarName' in input) {
				throw new Error('EXPORT_SOURCE_PROVENANCE_REQUIRED')
			}
			const built = buildIcsCalendar({
    ...input,
    schedule: source.primary.schedule,
    overrides: source.primary.overrides,
    profileId: source.primary.id,
    calendarName: source.primary.name,
   })
			const slug = toAsciiFileSlug(source.primary.name) || 'schedule'
			const fileName = built.fileName.includes(slug)
				? built.fileName
				: built.fileName.replace(
					'shift_schedule_',
					`shift_schedule_${slug}_`,
				)
			const target = resolveExportTargetFile(fileName)
			target.create({ overwrite: true })
			await takeNativeExportOwnership(target.uri)
			assertExportSourceCurrent(exportEpoch)
			await writeAsStringAsync(target.uri, built.ics, {
				encoding: EncodingType.UTF8,
			})
			assertExportSourceCurrent(exportEpoch)
			return {
				...built,
				fileName,
				uri: target.uri,
				exportEpoch,
			}
		},
		async (created) => {
			deleteExportFileIfPresent(created.uri)
			await deleteOwnedExportUri(created.uri)
		},
		exportEpoch,
	)
}

export async function shareCalendarIcs (
	uri: string,
	dialogTitle: string,
	exportEpoch: number,
): Promise<void> {
	await runGuardedShareHandoff(exportEpoch, async () => ({
		uri,
		options: {
			mimeType: 'text/calendar',
			dialogTitle,
			UTI: 'public.calendar-event',
		},
	}))
}

export async function createAndShareCalendarIcs (
	input: CreateCalendarIcsInput,
	dialogTitle: string,
): Promise<CreatedCalendarIcs> {
	const created = await createCalendarIcs(input)
	await shareCalendarIcs(created.uri, dialogTitle, created.exportEpoch)
	return created
}
