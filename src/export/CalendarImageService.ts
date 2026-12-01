/**
 * Capture a mounted calendar image view to PNG and share it.
 */

import { PixelRatio, type View } from 'react-native'
import { captureRef, releaseCapture } from 'react-native-view-shot'

import {
	buildCalendarPngFileName,
	type CalendarExportModel,
} from '@/src/domain'
import { assertExportModelSource } from './export-source-context'
import {
	assertExportSourceCurrent,
	deleteExportFileIfPresent,
	deleteOwnedExportUri,
	EXPORT_ABORTED_WIPE,
	publishOwnedExportFile,
	resolveExportEpoch,
	runExportPauseAfterNativeCaptureForTests,
	runGuardedExport,
	runGuardedShareHandoff,
	takeNativeExportOwnership,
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
 * Provenance comes from `model.sourceEpoch`. Native URI ownership is taken
 * immediately when capture returns — before any stale-result assertion.
 */
export async function captureCalendarPng (
	viewRef: View,
	model: CalendarExportModel,
): Promise<CreatedCalendarPng> {
	assertExportModelSource(model)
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
			})

			// Test hook: wipe can begin after native file exists, before ownership.
			await runExportPauseAfterNativeCaptureForTests()

			// 1) Take ownership before any provenance assert / early return.
			await takeNativeExportOwnership(uri)

			// 2) Validate original provenance.
			try {
				assertExportSourceCurrent(exportEpoch)
			} catch (error) {
				// 3) Stale — remove artifact or retain ownership for retry.
				try {
					releaseCapture(uri)
				} catch {
					// best-effort
				}
				deleteExportFileIfPresent(uri)
				const stillThere = await deleteOwnedExportUri(uri)
				if (!stillThere.ok) {
					// Ownership retained for wipe/retry.
				}
				throw error
			}

			// 4) Publish if valid.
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
		async (created) => {
			deleteExportFileIfPresent(created.uri)
			await deleteOwnedExportUri(created.uri)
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
			await deleteOwnedExportUri(created.uri)
		}
		throw error
	}
	return created
}
