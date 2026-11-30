/**
 * Capture a mounted calendar image view to PNG and share it.
 */

import { PixelRatio, type View } from 'react-native'
import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { captureRef } from 'react-native-view-shot'

import {
	buildCalendarPngFileName,
	type CalendarExportModel,
} from '@/src/domain'
import {
	deleteExportFileIfPresent,
	EXPORT_ABORTED_WIPE,
	runGuardedExport,
} from './export-wipe-coordination'

export type CreatedCalendarPng = {
	uri: string
	fileName: string
}

/** Target physical width ≈ 1080 px. */
export const EXPORT_IMAGE_TARGET_WIDTH_PX = 1080

/**
 * Capture `viewRef` to a cache PNG.
 * Caller must keep the view mounted and laid out before calling.
 * Aborts if a wipe epoch starts or completes during capture.
 */
export async function captureCalendarPng (
	viewRef: View,
	model: CalendarExportModel,
): Promise<CreatedCalendarPng> {
	return runGuardedExport(
		async () => {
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
			const target = new File(Paths.cache, fileName)
			if (target.exists) {
				target.delete()
			}
			const source = new File(uri)
			await source.move(target)
			return { uri: target.uri, fileName }
		},
		(created) => {
			deleteExportFileIfPresent(created.uri)
		},
	)
}

export async function shareCalendarPng (
	uri: string,
	dialogTitle: string,
	message?: string,
): Promise<void> {
	const available = await Sharing.isAvailableAsync()
	if (!available) {
		throw new Error('SHARE_UNAVAILABLE')
	}
	// Share itself is not gated for an indefinite activity — wipe aborts
	// publish of new files; already-handed-off URIs are outside app control.
	await Sharing.shareAsync(uri, {
		mimeType: 'image/png',
		dialogTitle,
		UTI: 'public.png',
		...(message ? { } : {}),
	})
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
		await shareCalendarPng(created.uri, dialogTitle, message)
	} catch (error) {
		if (
			error instanceof Error &&
			error.message === EXPORT_ABORTED_WIPE
		) {
			deleteExportFileIfPresent(created.uri)
		}
		throw error
	}
	return created
}
