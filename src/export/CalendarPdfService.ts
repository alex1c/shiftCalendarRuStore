/**
 * Native PDF create + share for calendar month exports.
 */

import { File } from 'expo-file-system'
import * as Print from 'expo-print'
import * as Sharing from 'expo-sharing'

import {
	buildMonthExportModel,
	type BuildMonthExportModelInput,
	type CalendarExportModel,
} from '@/src/domain'
import type { AppLocale } from '@/src/i18n'
import { localizeCalendarExportModel } from '@/src/i18n/localize-pdf'
import { resolveLocaleFromPreference } from '@/src/i18n/device-locale'
import { readUiPreferences } from '@/src/i18n/preferences'
import { translate } from '@/src/i18n/translate'
import { buildCalendarPdfHtml } from './buildCalendarPdfHtml'
import {
	captureExportEpoch,
	deleteExportFileIfPresent,
	resolveExportTargetFile,
	runGuardedExport,
	runGuardedShareHandoff,
} from './export-wipe-coordination'

/** A4 landscape at 72 DPI (points). */
const PDF_WIDTH = 842
const PDF_HEIGHT = 595

export type CreatedCalendarPdf = {
	uri: string
	fileName: string
	model: CalendarExportModel
	html: string
	/** Wipe generation that owns this artifact. */
	exportEpoch: number
}

/**
 * Generate a month PDF in the app-owned export directory.
 * Registered under the wipe gate so mid-print deletion aborts publish.
 */
export async function createCalendarPdf (
	input: BuildMonthExportModelInput & { locale?: AppLocale },
): Promise<CreatedCalendarPdf> {
	const exportEpoch = captureExportEpoch()
	return runGuardedExport(
		async () => {
			const prefs = await readUiPreferences()
			const locale =
				input.locale ?? resolveLocaleFromPreference(prefs.locale)
			const model = localizeCalendarExportModel(
				buildMonthExportModel(input),
				locale,
			)
			const html = buildCalendarPdfHtml(model)
			const printed = await Print.printToFileAsync({
				html,
				width: PDF_WIDTH,
				height: PDF_HEIGHT,
			})

			const target = resolveExportTargetFile(model.fileName)
			if (target.exists) {
				target.delete()
			}
			const source = new File(printed.uri)
			await source.move(target)

			return {
				uri: target.uri,
				fileName: model.fileName,
				model,
				html,
				exportEpoch,
			}
		},
		(created) => {
			deleteExportFileIfPresent(created.uri)
		},
	)
}

/** Open the system share sheet for a generated PDF. */
export async function shareCalendarPdf (
	uri: string,
	fileName: string,
	exportEpoch: number,
): Promise<void> {
	await runGuardedShareHandoff(exportEpoch, async () => {
		const prefs = await readUiPreferences()
		const locale = resolveLocaleFromPreference(prefs.locale)
		await Sharing.shareAsync(uri, {
			mimeType: 'application/pdf',
			dialogTitle: translate(locale, 'pdf.shareSubject'),
			UTI: 'com.adobe.pdf',
		})
		void fileName
	})
}

/** Create the month PDF and open share. */
export async function createAndShareCalendarPdf (
	input: BuildMonthExportModelInput,
): Promise<CreatedCalendarPdf> {
	const created = await createCalendarPdf(input)
	await shareCalendarPdf(created.uri, created.fileName, created.exportEpoch)
	return created
}
