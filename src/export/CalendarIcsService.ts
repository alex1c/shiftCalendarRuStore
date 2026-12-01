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
	assertExportSourceCurrent,
	deleteExportFileIfPresent,
	deleteOwnedExportUri,
	registerOwnedExportUri,
	resolveExportEpoch,
	resolveExportTargetFile,
	runGuardedExport,
	runGuardedShareHandoff,
	stampExportSourceEpoch,
} from './export-wipe-coordination'

export type CreatedCalendarIcs = IcsBuildResult & {
	uri: string
	exportEpoch: number
}

export type CreateCalendarIcsInput = IcsBuildInput & {
	/**
	 * Provenance from the live data generation that produced this request.
	 * Required for wipe integrity — do not omit for retained stale closures.
	 */
	sourceEpoch?: number
}

/**
 * Serialize ICS into the app-owned export directory.
 * Aborts cleanly when a wipe epoch is active or completes mid-write.
 */
export async function createCalendarIcs (
	input: CreateCalendarIcsInput,
): Promise<CreatedCalendarIcs> {
	const exportEpoch = resolveExportEpoch(
		input.sourceEpoch ?? stampExportSourceEpoch(),
	)

	return runGuardedExport(
		async () => {
			assertExportSourceCurrent(exportEpoch)
			const built = buildIcsCalendar(input)
			const slug = toAsciiFileSlug(input.calendarName) || 'schedule'
			const fileName = built.fileName.includes(slug)
				? built.fileName
				: built.fileName.replace(
					'shift_schedule_',
					`shift_schedule_${slug}_`,
				)
			const target = resolveExportTargetFile(fileName)
			target.create({ overwrite: true })
			await registerOwnedExportUri(target.uri)
			assertExportSourceCurrent(exportEpoch)
			// UTF-8 via legacy writer — matches backup path for Android ContentResolver.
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
		(created) => {
			deleteExportFileIfPresent(created.uri)
			void deleteOwnedExportUri(created.uri)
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
