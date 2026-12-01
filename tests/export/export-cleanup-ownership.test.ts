/**
 * B-05A — completed production export files must not survive wipe.
 */

import { Directory, File, Paths } from 'expo-file-system'

import {
	buildCalendarPdfFileName,
	buildCalendarPngFileName,
	buildIcsFileName,
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	emptyOverrideMap,
	monthDateRange,
	requireSchedulePreset,
} from '@/src/domain'
import {
	acquireExportSourceContext,
	clearAppOwnedExportCacheFiles,
	createCalendarIcs,
	createCalendarPdf,
	EXPORT_CACHE_DIR_NAME,
	resolveExportTargetFile,
} from '@/src/export'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import { resetLocalDataMutationGateForTests } from '@/src/privacy/local-data-mutation-gate'

const fsMock = jest.requireMock('expo-file-system') as {
	__fsStore: Map<string, { name: string; kind: string }>
	__resetFsStore: () => void
}

const STAMP = new Date('2026-11-01T12:00:00.000Z')

function seedLegacyRoot (fileName: string): void {
	const file = new File(Paths.cache, fileName)
	file.create()
}

function seedOwned (fileName: string): File {
	return resolveExportTargetFile(fileName)
}

describe('B-05A export cleanup ownership', () => {
	beforeEach(() => {
		resetLocalDataMutationGateForTests()
		fsMock.__resetFsStore()
	})

	it('removes production Moi_grafik_smen PDF/PNG via deletion orchestrator', async () => {
		const pdfName = buildCalendarPdfFileName({
			year: 2026,
			month: 11,
			mode: 'single',
			primaryName: 'Я',
			isPrimaryProfile: true,
		})
		const pngName = buildCalendarPngFileName({
			year: 2026,
			month: 11,
			mode: 'single',
			primaryName: 'Я',
			isPrimaryProfile: true,
		})
		expect(pdfName).toBe('Moi_grafik_smen_2026-11.pdf')
		expect(pngName).toBe('Moi_grafik_smen_2026-11.png')

		const pdf = seedOwned(pdfName)
		const png = seedOwned(pngName)
		pdf.create()
		png.create()
		expect(pdf.exists).toBe(true)
		expect(png.exists).toBe(true)

		const unrelated = new File(Paths.cache, 'unrelated-notes.txt')
		unrelated.create()

		const result = await clearAllLocalAppData()
		expect(result.ok).toBe(true)
		expect(pdf.exists).toBe(false)
		expect(png.exists).toBe(false)
		expect(unrelated.exists).toBe(true)
	})

	it('removes combined PNG and ICS from owned directory', async () => {
		const combined = buildCalendarPngFileName({
			year: 2026,
			month: 9,
			mode: 'combined',
			primaryName: 'Я',
			secondaryName: 'Марина',
			isPrimaryProfile: true,
		})
		const ics = buildIcsFileName('2026-09', 'profile1')
		seedOwned(combined).create()
		seedOwned(ics).create()

		const wipe = await clearAppOwnedExportCacheFiles()
		expect(wipe.ok).toBe(true)
		expect(seedOwned(combined).exists).toBe(false)
		expect(seedOwned(ics).exists).toBe(false)
	})

	it('scrubs legacy root-cache Moi_grafik_smen files', async () => {
		seedLegacyRoot('Moi_grafik_smen_2026-11.pdf')
		seedLegacyRoot('Moi_grafik_smen_combined_Ya_Marina_2026-09.png')
		const legacyPdf = new File(Paths.cache, 'Moi_grafik_smen_2026-11.pdf')
		expect(legacyPdf.exists).toBe(true)

		const result = await clearAllLocalAppData()
		expect(result.ok).toBe(true)
		expect(legacyPdf.exists).toBe(false)
	})

	it('treats already-absent export dir as success', async () => {
		const wipe = await clearAppOwnedExportCacheFiles()
		expect(wipe.ok).toBe(true)
		expect(wipe.removed).toBe(0)
	})

	it('covers multiple months and profile-named files', async () => {
		const names = [
			buildCalendarPdfFileName({
				year: 2026,
				month: 1,
				mode: 'single',
				primaryName: 'Я',
				isPrimaryProfile: true,
			}),
			buildCalendarPdfFileName({
				year: 2027,
				month: 12,
				mode: 'single',
				primaryName: 'Alex',
				isPrimaryProfile: false,
			}),
			buildIcsFileName('2026-06', 'abcd1234'),
		]
		for (const name of names) {
			seedOwned(name).create()
		}
		await clearAllLocalAppData()
		for (const name of names) {
			expect(seedOwned(name).exists).toBe(false)
		}
	})

	it('preserves export dir name constant for ownership', () => {
		const dir = new Directory(Paths.cache, EXPORT_CACHE_DIR_NAME)
		expect(dir.uri).toContain(EXPORT_CACHE_DIR_NAME)
		void buildScheduleProfile({
			name: 'A',
			schedule: createWorkScheduleFromPreset({
				preset: requireSchedulePreset('2-2'),
				startDate: '2026-11-01',
				now: STAMP,
			}),
			overrides: emptyOverrideMap(),
			accent: 'blue',
			isPrimary: true,
		})
	})

	it('removes files created by production PDF/ICS services', async () => {
		const primary = buildScheduleProfile({
			name: 'Я',
			schedule: createWorkScheduleFromPreset({
				preset: requireSchedulePreset('2-2'),
				startDate: '2026-11-01',
				now: STAMP,
			}),
			overrides: emptyOverrideMap(),
			accent: 'blue',
			isPrimary: true,
			now: STAMP,
		})
		const source = acquireExportSourceContext()
		const pdf = await createCalendarPdf({
			year: 2026,
			month: 11,
			primary,
			sourceEpoch: source.sourceEpoch,
			source,
		})
		const ics = await createCalendarIcs({
			schedule: primary.schedule,
			overrides: primary.overrides,
			range: monthDateRange(2026, 11),
			profileId: primary.id,
			calendarName: primary.name,
			formatSummary: (day) => day.shift.shortName,
			now: STAMP,
			source,
		})
		expect(new File(pdf.uri).exists).toBe(true)
		expect(new File(ics.uri).exists).toBe(true)

		const result = await clearAllLocalAppData()
		expect(result.ok).toBe(true)
		expect(new File(pdf.uri).exists).toBe(false)
		expect(new File(ics.uri).exists).toBe(false)
	})
})
