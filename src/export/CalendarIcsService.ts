/**
 * Write ICS to the app-owned export directory and open the system share sheet.
 * Generation stays on-device; no uploads.
 */

import {
	EncodingType,
	writeAsStringAsync,
} from 'expo-file-system/legacy'
import * as Sharing from 'expo-sharing'

import {
	buildIcsCalendar,
	toAsciiFileSlug,
	type IcsBuildInput,
	type IcsBuildResult,
} from '@/src/domain'
import {
	captureExportEpoch,
	deleteExportFileIfPresent,
	resolveExportTargetFile,
	runGuardedExport,
	runGuardedShareHandoff,
} from './export-wipe-coordination'

export type CreatedCalendarIcs = IcsBuildResult & {
	uri: string
	exportEpoch: number
}

/**
 * Serialize ICS into the app-owned export directory.
 * Aborts cleanly when a wipe epoch is active or completes mid-write.
 */
export async function createCalendarIcs (
	input: IcsBuildInput,
): Promise<CreatedCalendarIcs> {
	const exportEpoch = captureExportEpoch()
	return runGuardedExport(
		async () => {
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
			// UTF-8 via legacy writer — matches backup path for Android ContentResolver.
			await writeAsStringAsync(target.uri, built.ics, {
				encoding: EncodingType.UTF8,
			})
			return {
				...built,
				fileName,
				uri: target.uri,
				exportEpoch,
			}
		},
		(created) => {
			deleteExportFileIfPresent(created.uri)
		},
	)
}

export async function shareCalendarIcs (
	uri: string,
	dialogTitle: string,
	exportEpoch: number,
): Promise<void> {
	await runGuardedShareHandoff(exportEpoch, async () => {
		await Sharing.shareAsync(uri, {
			mimeType: 'text/calendar',
			dialogTitle,
			UTI: 'public.calendar-event',
		})
	})
}

export async function createAndShareCalendarIcs (
	input: IcsBuildInput,
	dialogTitle: string,
): Promise<CreatedCalendarIcs> {
	const created = await createCalendarIcs(input)
	await shareCalendarIcs(created.uri, dialogTitle, created.exportEpoch)
	return created
}
