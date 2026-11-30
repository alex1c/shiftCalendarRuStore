/**
 * Native PDF create + share for calendar month exports.
 */

import { File, Paths } from 'expo-file-system'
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
	deleteExportFileIfPresent,
	runGuardedExport,
} from './export-wipe-coordination'

/** A4 landscape at 72 DPI (points). */
const PDF_WIDTH = 842
const PDF_HEIGHT = 595

export type CreatedCalendarPdf = {
	uri: string
	fileName: string
	model: CalendarExportModel
	html: string
}

/**
 * Generate a month PDF in the cache directory with a stable ASCII filename.
 * Registered under the wipe gate so mid-print deletion aborts publish.
 */
export async function createCalendarPdf (
	input: BuildMonthExportModelInput & { locale?: AppLocale },
): Promise<CreatedCalendarPdf> {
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

			const target = new File(Paths.cache, model.fileName)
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
): Promise<void> {
	const available = await Sharing.isAvailableAsync()
	if (!available) {
		throw new Error('SHARE_UNAVAILABLE')
	}
	const prefs = await readUiPreferences()
	const locale = resolveLocaleFromPreference(prefs.locale)
	await Sharing.shareAsync(uri, {
		mimeType: 'application/pdf',
		dialogTitle: translate(locale, 'pdf.shareSubject'),
		UTI: 'com.adobe.pdf',
	})
	void fileName
}

/** Create the month PDF and open share. */
export async function createAndShareCalendarPdf (
	input: BuildMonthExportModelInput,
): Promise<CreatedCalendarPdf> {
	const created = await createCalendarPdf(input)
	await shareCalendarPdf(created.uri, created.fileName)
	return created
}
