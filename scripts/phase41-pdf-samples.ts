/**
 * Write representative localized PDF HTML samples for Phase 4.1 evidence.
 */
import fs from 'fs'
import path from 'path'

import { setActiveStoreIdForTests } from '../src/config/active-store'
import { buildCalendarPdfHtml } from '../src/export/buildCalendarPdfHtml'
import { localizeCalendarExportModel } from '../src/i18n/localize-pdf'
import type { AppLocale } from '../src/i18n'

/** Caller supplies a model built from an acquired synthetic repository snapshot. */
export function writePdfSamples (model: import('../src/domain').CalendarExportModel) {
	const outDir = path.join(
		'docs',
		'google-play',
		'evidence',
		'phase-4.1',
		'pdf',
	)
	fs.mkdirSync(outDir, { recursive: true })
	setActiveStoreIdForTests('rustore')

	for (const loc of ['ru', 'en', 'de', 'id'] as AppLocale[]) {
		const localized = localizeCalendarExportModel(model, loc)
		const html = buildCalendarPdfHtml(localized)
		fs.writeFileSync(path.join(outDir, `november-2-2-${loc}.html`), html)
		const off = localized.summaryLines.find((line) => line.id === 'offDays')
		console.log(loc, 'offDays=', off?.label, off?.value)
	}

	setActiveStoreIdForTests(null)

}
