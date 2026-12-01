/**
 * B-05B — stale share handoff and share-return ads after wipe.
 * Exercises production share services + ShareExportController.
 */

import * as Sharing from 'expo-sharing'

import {
	acquireExportSourceContext,
	captureExportEpoch,
	createCalendarIcs,
	createCalendarPdf,
	resetExportWipeHooksForTests,
	resetShareExportControllerForTests,
	runShareExportWithInterstitial,
	shareCalendarIcs,
	shareCalendarPdf,
	shareCalendarPng,
} from '@/src/export'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import { resetLocalDataMutationGateForTests } from '@/src/privacy/local-data-mutation-gate'
import {
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	emptyOverrideMap,
	monthDateRange,
	requireSchedulePreset,
} from '@/src/domain'

const fsMock = jest.requireMock('expo-file-system') as {
	__resetFsStore: () => void
}

const STAMP = new Date('2026-11-01T12:00:00.000Z')

function profile () {
	return buildScheduleProfile({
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
}

async function createPdf () {
	const primary = profile()
	const source = acquireExportSourceContext()
	return createCalendarPdf({
		year: 2026,
		month: 11,
		primary,
		sourceEpoch: source.sourceEpoch,
		source,
	})
}

async function createIcs () {
	const primary = profile()
	const source = acquireExportSourceContext()
	return createCalendarIcs({
		schedule: primary.schedule,
		overrides: primary.overrides,
		range: monthDateRange(2026, 11),
		profileId: primary.id,
		calendarName: primary.name,
		formatSummary: (day) => day.shift.shortName,
		now: STAMP,
		source,
	})
}

/**
 * Pause isAvailableAsync until `release` is called — reproduces wipe
 * landing between availability resolution and shareAsync.
 */
function pauseAvailability (): { release: () => void; gate: Promise<void> } {
	let release!: () => void
	const gate = new Promise<void>((resolve) => {
		release = resolve
	})
	;(Sharing.isAvailableAsync as jest.Mock).mockImplementation(async () => {
		await gate
		return true
	})
	return { release, gate }
}

describe('B-05B stale share and advertising callbacks', () => {
	beforeEach(() => {
		resetLocalDataMutationGateForTests()
		resetExportWipeHooksForTests()
		resetShareExportControllerForTests()
		fsMock.__resetFsStore()
		jest.clearAllMocks()
		;(Sharing.isAvailableAsync as jest.Mock).mockResolvedValue(true)
		;(Sharing.shareAsync as jest.Mock).mockResolvedValue(undefined)
	})

	afterEach(() => {
		resetExportWipeHooksForTests()
		jest.useRealTimers()
	})

	it('does not call shareAsync when wipe completes during isAvailableAsync (PDF)', async () => {
		const created = await createPdf()
		expect(created.fileName).toBe('Moi_grafik_smen_2026-11.pdf')

		const { release } = pauseAvailability()
		const sharePromise = shareCalendarPdf(
			created.uri,
			created.fileName,
			created.exportEpoch,
		)
		await Promise.resolve()
		const wipe = await clearAllLocalAppData()
		expect(wipe.ok).toBe(true)
		release()
		await expect(sharePromise).rejects.toThrow('EXPORT_ABORTED_WIPE')
		expect(Sharing.shareAsync).not.toHaveBeenCalled()
	})

	it('does not call shareAsync when wipe completes during isAvailableAsync (PNG)', async () => {
		const created = await createPdf()
		// Reuse a published URI shape; shareCalendarPng only gates on epoch.
		const { release } = pauseAvailability()
		const sharePromise = shareCalendarPng(
			created.uri,
			'PNG',
			created.exportEpoch,
		)
		await Promise.resolve()
		await clearAllLocalAppData()
		release()
		await expect(sharePromise).rejects.toThrow('EXPORT_ABORTED_WIPE')
		expect(Sharing.shareAsync).not.toHaveBeenCalled()
	})

	it('does not call shareAsync when wipe completes during isAvailableAsync (ICS)', async () => {
		const created = await createIcs()
		const { release } = pauseAvailability()
		const sharePromise = shareCalendarIcs(
			created.uri,
			'ICS',
			created.exportEpoch,
		)
		await Promise.resolve()
		const wipePromise = clearAllLocalAppData()
		release()
		await expect(sharePromise).rejects.toThrow('EXPORT_ABORTED_WIPE')
		await wipePromise
		expect(Sharing.shareAsync).not.toHaveBeenCalled()
	})

	it('aborts share when wipe happens after generation before share starts', async () => {
		const created = await createPdf()
		await clearAllLocalAppData()
		await expect(
			shareCalendarPdf(created.uri, created.fileName, created.exportEpoch),
		).rejects.toThrow('EXPORT_ABORTED_WIPE')
		expect(Sharing.shareAsync).not.toHaveBeenCalled()
	})

	it('cancels share-return interstitial after wipe before 400ms timer', async () => {
		jest.useFakeTimers()
		const requestInterstitial = jest.fn(async () => true)
		const setShareSheet = jest.fn()
		const epoch = captureExportEpoch()

		const live = await runShareExportWithInterstitial(
			{ setShareSheet, requestInterstitial },
			async () => undefined,
			epoch,
		)
		expect(live.shared).toBe(true)
		expect(requestInterstitial).not.toHaveBeenCalled()

		await clearAllLocalAppData()
		jest.advanceTimersByTime(500)
		expect(requestInterstitial).not.toHaveBeenCalled()
	})

	it('fires exactly one share-return interstitial on normal share', async () => {
		jest.useFakeTimers()
		const requestInterstitial = jest.fn(async () => true)
		const setShareSheet = jest.fn()
		const epoch = captureExportEpoch()
		const live = await runShareExportWithInterstitial(
			{ setShareSheet, requestInterstitial },
			async () => undefined,
			epoch,
		)
		expect(live.shared).toBe(true)
		expect(requestInterstitial).not.toHaveBeenCalled()
		jest.advanceTimersByTime(400)
		expect(requestInterstitial).toHaveBeenCalledTimes(1)
		expect(requestInterstitial).toHaveBeenCalledWith('schedule_share_return')
	})

	it('does not revive stale share-return after wipe + re-onboarding', async () => {
		jest.useFakeTimers()
		const requestInterstitial = jest.fn(async () => true)
		const setShareSheet = jest.fn()
		const staleEpoch = captureExportEpoch()

		const live = await runShareExportWithInterstitial(
			{ setShareSheet, requestInterstitial },
			async () => undefined,
			staleEpoch,
		)
		expect(live.shared).toBe(true)

		await clearAllLocalAppData()
		// Re-onboarding starts a new live epoch; frozen timer must stay stale.
		const freshEpoch = captureExportEpoch()
		expect(freshEpoch).not.toBe(staleEpoch)

		jest.advanceTimersByTime(500)
		expect(requestInterstitial).not.toHaveBeenCalled()

		const next = await runShareExportWithInterstitial(
			{ setShareSheet, requestInterstitial },
			async () => undefined,
			freshEpoch,
		)
		expect(next.shared).toBe(true)
		jest.advanceTimersByTime(400)
		expect(requestInterstitial).toHaveBeenCalledTimes(1)
	})

	it('survives multiple successive wipes without stale interstitial', async () => {
		jest.useFakeTimers()
		const requestInterstitial = jest.fn(async () => true)
		const setShareSheet = jest.fn()
		const epoch = captureExportEpoch()
		await runShareExportWithInterstitial(
			{ setShareSheet, requestInterstitial },
			async () => undefined,
			epoch,
		)
		await clearAllLocalAppData()
		await clearAllLocalAppData()
		jest.advanceTimersByTime(500)
		expect(requestInterstitial).not.toHaveBeenCalled()
	})

	it('allows normal PDF share after wipe + re-onboarding generation', async () => {
		await clearAllLocalAppData()
		const created = await createPdf()
		await shareCalendarPdf(created.uri, created.fileName, created.exportEpoch)
		expect(Sharing.shareAsync).toHaveBeenCalledTimes(1)
	})
})
