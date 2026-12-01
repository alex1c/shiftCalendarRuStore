/**
 * Capture a mounted calendar image view to PNG and share it.
 */

import { PixelRatio, type View } from 'react-native'
import { captureRef, releaseCapture } from 'react-native-view-shot'

import {
	buildCalendarPngFileName,
	type CalendarExportModel,
} from '@/src/domain'
import {
	assertExportSourceCurrent,
	deleteExportFileIfPresent,
	deleteOwnedExportUri,
	EXPORT_ABORTED_WIPE,
	publishOwnedExportFile,
	resolveExportEpoch,
	runGuardedExport,
	runGuardedShareHandoff,
} from './export-wipe-coordination'

export type CreatedCalendarPng = {
	uri: string
	fileName: string
	exportEpoch: number
}

/** Target physical width ≈ 1080 px. */
export const EXPORT_IMAGE_TARGET_WIDTH_PX = 1080

/**
 * Capture `viewRef` to an app-owned export PNG.
 * Provenance comes from `model.sourceEpoch` — retained stale previews cannot
 * acquire a fresh wipe generation after deletion.
 */
export async function captureCalendarPng (
	viewRef: View,
	model: CalendarExportModel,
): Promise<CreatedCalendarPng> {
	const exportEpoch = resolveExportEpoch(model.sourceEpoch)

	return runGuardedExport(
		async () => {
			assertExportSourceCurrent(exportEpoch)
			const fileName = buildCalendarPngFileName({
				year: model.year,
				month: model.month,
				mode: model.mode,
				primaryName: model.primaryName,
				secondaryName: model.secondaryName,
				isPrimaryProfile: true,
			})
			const pixelRatio = PixelRatio.get()
			const width = EXPORT_IMAGE_TARGET_WIDTH_PX / pixelRatio
			const uri = await captureRef(viewRef, {
				format: 'png',
				quality: 1,
				result: 'tmpfile',
				width,
				// Height left adaptive from the view layout.
			})
			assertExportSourceCurrent(exportEpoch)

			const published = await publishOwnedExportFile({
				sourceUri: uri,
				fileName,
				releaseNative: releaseCapture,
			})
			return {
				uri: published.uri,
				fileName: published.fileName,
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

export async function shareCalendarPng (
	uri: string,
	dialogTitle: string,
	exportEpoch: number,
	message?: string,
): Promise<void> {
	await runGuardedShareHandoff(exportEpoch, async () => ({
		uri,
		options: {
			mimeType: 'image/png',
			dialogTitle,
			UTI: 'public.png',
			...(message ? {} : {}),
		},
	}))
	void message
}

export async function captureAndShareCalendarPng (
	viewRef: View,
	model: CalendarExportModel,
	dialogTitle: string,
	message?: string,
): Promise<CreatedCalendarPng> {
	const created = await captureCalendarPng(viewRef, model)
	try {
		await shareCalendarPng(
			created.uri,
			dialogTitle,
			created.exportEpoch,
			message,
		)
	} catch (error) {
		if (
			error instanceof Error &&
			error.message === EXPORT_ABORTED_WIPE
		) {
			deleteExportFileIfPresent(created.uri)
			void deleteOwnedExportUri(created.uri)
		}
		throw error
	}
	return created
}
