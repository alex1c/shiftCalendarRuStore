import { seedExportSource } from '@/tests/export/source-fixture'
/**
 * B-05 — export operations cannot publish after a complete wipe.
 */

import {
	createCalendarIcs,
	resetExportWipeHooksForTests,
	setExportPauseBeforePublishForTests,
} from '@/src/export'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import {
	beginLocalDataWipe,
	endLocalDataWipe,
	resetLocalDataMutationGateForTests,
} from '@/src/privacy/local-data-mutation-gate'
import {
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	monthDateRange,
	requireSchedulePreset,
} from '@/src/domain'

const STAMP = new Date('2026-09-01T12:00:00.000Z')

async function sampleIcsInput () {
	const schedule = createWorkScheduleFromPreset({
		preset: requireSchedulePreset('2-2'),
		startDate: '2026-09-01',
		now: STAMP,
	})
	const source = (await seedExportSource(buildScheduleProfile({ name: 'Test', schedule, accent: 'blue', isPrimary: true })))
	return {
		range: monthDateRange(2026, 9),
		formatSummary: (day: { shift: { shortName: string } }) =>
			day.shift.shortName,
		now: STAMP,
		source,
	}
}

describe('B-05 export wipe coordination', () => {
	beforeEach(() => {
		resetLocalDataMutationGateForTests()
		resetExportWipeHooksForTests()
	})

	afterEach(() => {
		resetExportWipeHooksForTests()
	})

	it('aborts ICS publish when wipe starts during pause-before-publish', async () => {
		const wipeBox: {
			result: Awaited<ReturnType<typeof clearAllLocalAppData>> | null
		} = { result: null }
		setExportPauseBeforePublishForTests(async () => {
			// Do not await wipe here — wipe drains this export.
			void clearAllLocalAppData().then((result) => {
				wipeBox.result = result
			})
			// Yield so wipe can bump generation + set wipeInProgress.
			await new Promise<void>((resolve) => {
				setTimeout(resolve, 20)
			})
		})

		await expect(createCalendarIcs(await sampleIcsInput())).rejects.toThrow(
			'EXPORT_ABORTED_WIPE',
		)
		// Allow wipe to finish after export aborted and drained.
		await new Promise<void>((resolve) => {
			setTimeout(resolve, 50)
		})
		expect(wipeBox.result?.ok).toBe(true)
	})

	it('throws while wipe epoch is already active', async () => {
		const input = await sampleIcsInput()
		await beginLocalDataWipe()
		try {
			await expect(createCalendarIcs(input)).rejects.toThrow(
				'EXPORT_ABORTED_WIPE',
			)
		} finally {
			endLocalDataWipe()
		}
	})

	it('allows normal ICS after wipe completes', async () => {
		const wipe = await clearAllLocalAppData()
		expect(wipe.ok).toBe(true)
		const created = await createCalendarIcs(await sampleIcsInput())
		expect(created.uri.length).toBeGreaterThan(0)
		expect(created.ics).toContain('BEGIN:VCALENDAR')
	})
})
