/**
 * Native PDF create + share for calendar month exports.
 */

import * as Print from 'expo-print'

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
	assertExportSourceCurrent,
	deleteExportFileIfPresent,
	deleteOwnedExportUri,
	publishOwnedExportFile,
	registerOwnedExportUri,
	resolveExportEpoch,
	runGuardedExport,
	runGuardedShareHandoff,
	stampExportSourceEpoch,
} from './export-wipe-coordination'

/** A4 landscape at 72 DPI (points). */
const PDF_WIDTH = 842
const PDF_HEIGHT = 595

export type CreatedCalendarPdf = {
	uri: string
	fileName: string
	model: CalendarExportModel
	html: string
	/** Wipe generation that owns this artifact (source-data provenance). */
	exportEpoch: number
}

/**
 * Generate a month PDF in the app-owned export directory.
 * Uses the model/source epoch — never mints a fresh generation for stale data.
 */
export async function createCalendarPdf (
	input: BuildMonthExportModelInput & { locale?: AppLocale },
): Promise<CreatedCalendarPdf> {
	const exportEpoch = resolveExportEpoch(
		input.sourceEpoch ?? stampExportSourceEpoch(),
	)

	return runGuardedExport(
		async () => {
			assertExportSourceCurrent(exportEpoch)
			const prefs = await readUiPreferences()
			assertExportSourceCurrent(exportEpoch)
			const locale =
				input.locale ?? resolveLocaleFromPreference(prefs.locale)
			const model = localizeCalendarExportModel(
				buildMonthExportModel({
					...input,
					sourceEpoch: exportEpoch,
				}),
				locale,
			)
			const html = buildCalendarPdfHtml(model)
			assertExportSourceCurrent(exportEpoch)
			const printed = await Print.printToFileAsync({
				html,
				width: PDF_WIDTH,
				height: PDF_HEIGHT,
			})
			assertExportSourceCurrent(exportEpoch)

			await registerOwnedExportUri(printed.uri)
			const published = await publishOwnedExportFile({
				sourceUri: printed.uri,
				fileName: model.fileName,
			})

			return {
				uri: published.uri,
				fileName: published.fileName,
				model,
				html,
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

/** Open the system share sheet for a generated PDF. */
export async function shareCalendarPdf (
	uri: string,
	fileName: string,
	exportEpoch: number,
): Promise<void> {
	await runGuardedShareHandoff(exportEpoch, async () => {
		const prefs = await readUiPreferences()
		const locale = resolveLocaleFromPreference(prefs.locale)
		void fileName
		return {
			uri,
			options: {
				mimeType: 'application/pdf',
				dialogTitle: translate(locale, 'pdf.shareSubject'),
				UTI: 'com.adobe.pdf',
			},
		}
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
