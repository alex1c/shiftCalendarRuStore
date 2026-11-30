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
import { isLocalDataWipeInProgress } from '@/src/privacy/local-data-mutation-gate'

export type CreatedCalendarPng = {
	uri: string
	fileName: string
}

/** Target physical width ≈ 1080 px. */
export const EXPORT_IMAGE_TARGET_WIDTH_PX = 1080

/**
 * Capture `viewRef` to a cache PNG.
 * Caller must keep the view mounted and laid out before calling.
 */
export async function captureCalendarPng (
	viewRef: View,
	model: CalendarExportModel,
): Promise<CreatedCalendarPng> {
	if (isLocalDataWipeInProgress()) {
		throw new Error('EXPORT_ABORTED_WIPE')
	}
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
	if (isLocalDataWipeInProgress()) {
		throw new Error('EXPORT_ABORTED_WIPE')
	}
	const target = new File(Paths.cache, fileName)
	if (target.exists) {
		target.delete()
	}
	const source = new File(uri)
	await source.move(target)
	return { uri: target.uri, fileName }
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
	await Sharing.shareAsync(uri, {
		mimeType: 'image/png',
		dialogTitle,
		UTI: 'public.png',
		...(message ? { } : {}),
	})
	// expo-sharing does not reliably attach EXTRA_TEXT on all Android targets;
	// callers may copy message separately when needed.
	void message
}

export async function captureAndShareCalendarPng (
	viewRef: View,
	model: CalendarExportModel,
	dialogTitle: string,
	message?: string,
): Promise<CreatedCalendarPng> {
	const created = await captureCalendarPng(viewRef, model)
	await shareCalendarPng(created.uri, dialogTitle, message)
	return created
}
