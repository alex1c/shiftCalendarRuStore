/**
 * Write representative localized PDF HTML samples for Phase 4.1 evidence.
 */
import fs from 'fs'
import path from 'path'

import {
	buildMonthExportModel,
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	requireSchedulePreset,
} from '../src/domain'
import { setActiveStoreIdForTests } from '../src/config/active-store'
import { buildCalendarPdfHtml } from '../src/export/buildCalendarPdfHtml'
import { localizeCalendarExportModel } from '../src/i18n/localize-pdf'
import type { AppLocale } from '../src/i18n'

const stamp = new Date('2026-11-01T12:00:00.000Z')
const schedule = createWorkScheduleFromPreset({
	preset: requireSchedulePreset('2-2'),
	startDate: '2026-11-01',
	now: stamp,
})
const profile = buildScheduleProfile({
	name: 'Alex',
	schedule,
	accent: 'blue',
	isPrimary: true,
	now: stamp,
})
const model = buildMonthExportModel({
	year: 2026,
	month: 11,
	primary: profile,
	sourceEpoch: 0,
})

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
