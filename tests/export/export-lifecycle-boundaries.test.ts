/**
 * Phase 5.8 — export lifecycle boundary regressions (B-05 remaining P1s).
 * Exercises production services + deletion orchestrator.
 */

import { File } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { captureRef, releaseCapture } from 'react-native-view-shot'

import {
	buildMonthExportModel,
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	emptyOverrideMap,
	monthDateRange,
	requireSchedulePreset,
} from '@/src/domain'
import {
	acquireExportSourceContext,
	captureCalendarPng,
	createCalendarIcs,
	createCalendarPdf,
	listOwnedExportUrisForTests,
	publishOwnedExportFile,
	registerOwnedExportUri,
	resetExportPreviewSessionForTests,
	resetExportWipeHooksForTests,
	resetOwnedExportUrisForTests,
	shareCalendarPdf,
} from '@/src/export'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import { resetLocalDataMutationGateForTests } from '@/src/privacy/local-data-mutation-gate'
import { setUiPreferencesReadBarrierForTests } from '@/src/i18n/preferences'

const fsMock = jest.requireMock('expo-file-system') as {
	__fsStore: Map<string, { name: string; kind: string }>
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

describe('Phase 5.8 export lifecycle boundaries', () => {
	beforeEach(() => {
		resetLocalDataMutationGateForTests()
		resetExportWipeHooksForTests()
		resetOwnedExportUrisForTests()
		resetExportPreviewSessionForTests()
		fsMock.__resetFsStore()
		setUiPreferencesReadBarrierForTests(null)
		jest.clearAllMocks()
		;(Sharing.isAvailableAsync as jest.Mock).mockResolvedValue(true)
		;(Sharing.shareAsync as jest.Mock).mockResolvedValue(undefined)
		;(globalThis as { __fsFailNextMove?: boolean }).__fsFailNextMove = false
		;(globalThis as { __viewShotUri?: string }).__viewShotUri = undefined
	})

	afterEach(() => {
		setUiPreferencesReadBarrierForTests(null)
		resetExportWipeHooksForTests()
	})

	describe('P1 PDF preference-loading race', () => {
		it('does not call shareAsync when wipe completes during readUiPreferences', async () => {
			const source = acquireExportSourceContext()
			const created = await createCalendarPdf({
				year: 2026,
				month: 11,
				primary: profile(),
				sourceEpoch: source.sourceEpoch,
				source,
			})

			let release!: () => void
			const gate = new Promise<void>((resolve) => {
				release = resolve
			})
			setUiPreferencesReadBarrierForTests(async () => {
				await gate
			})

			const sharePromise = shareCalendarPdf(
				created.uri,
				created.fileName,
				created.exportEpoch,
			)
			await Promise.resolve()
			await Promise.resolve()
			const wipe = await clearAllLocalAppData()
			expect(wipe.ok).toBe(true)
			release()
			await expect(sharePromise).rejects.toThrow('EXPORT_ABORTED_WIPE')
			expect(Sharing.shareAsync).not.toHaveBeenCalled()
		})
	})

	describe('P1 failed native PNG publication ownership', () => {
		it('cleans external-cache capture source when move fails', async () => {
			const externalUri =
				'external-cache/ReactNative-snapshot-image-orphan.png'
			;(globalThis as { __viewShotUri?: string }).__viewShotUri =
				externalUri
			;(globalThis as { __fsFailNextMove?: boolean }).__fsFailNextMove =
				true

			const source = acquireExportSourceContext()
			const model = buildMonthExportModel({
				year: 2026,
				month: 11,
				primary: profile(),
				sourceEpoch: source.sourceEpoch,
			})

			await expect(
				captureCalendarPng({} as never, model),
			).rejects.toThrow('fs_move_failed')

			expect(new File(externalUri).exists).toBe(false)
			expect(releaseCapture).toHaveBeenCalled()
			expect(listOwnedExportUrisForTests()).not.toContain(externalUri)
		})

		it('wipe removes registered external artifact when immediate cleanup fails', async () => {
			const externalUri =
				'external-cache/ReactNative-snapshot-image-retained.png'
			fsMock.__fsStore.set(externalUri, {
				name: 'ReactNative-snapshot-image-retained.png',
				kind: 'file',
			})
			await registerOwnedExportUri(externalUri)
			expect(new File(externalUri).exists).toBe(true)

			const unrelated = new File('external-cache/unrelated-photo.jpg')
			unrelated.create()

			const wipe = await clearAllLocalAppData()
			expect(wipe.ok).toBe(true)
			expect(new File(externalUri).exists).toBe(false)
			expect(unrelated.exists).toBe(true)
			expect(listOwnedExportUrisForTests()).toHaveLength(0)
		})

		it('publishOwnedExportFile registers then cleans on move failure', async () => {
			const sourceUri = 'cache/ReactNative-snapshot-image-internal.png'
			fsMock.__fsStore.set(sourceUri, {
				name: 'ReactNative-snapshot-image-internal.png',
				kind: 'file',
			})
			;(globalThis as { __fsFailNextMove?: boolean }).__fsFailNextMove =
				true

			await expect(
				publishOwnedExportFile({
					sourceUri,
					fileName: 'Moi_grafik_smen_2026-11.png',
					releaseNative: releaseCapture,
				}),
			).rejects.toThrow('fs_move_failed')

			expect(new File(sourceUri).exists).toBe(false)
		})

		it('normal capture after failed publish still works', async () => {
			;(globalThis as { __viewShotUri?: string }).__viewShotUri =
				'cache/ReactNative-snapshot-image-ok.png'
			const source = acquireExportSourceContext()
			const model = buildMonthExportModel({
				year: 2026,
				month: 11,
				primary: profile(),
				sourceEpoch: source.sourceEpoch,
			})
			const created = await captureCalendarPng({} as never, model)
			expect(new File(created.uri).exists).toBe(true)
			expect(captureRef).toHaveBeenCalled()
		})
	})

	describe('P1 stale preview provenance', () => {
		it('rejects retained schedule model after wipe (PNG)', async () => {
			const source = acquireExportSourceContext()
			const model = buildMonthExportModel({
				year: 2026,
				month: 11,
				primary: profile(),
				sourceEpoch: source.sourceEpoch,
			})
			const staleEpoch = model.sourceEpoch
			await clearAllLocalAppData()
			expect(acquireExportSourceContext().sourceEpoch).not.toBe(
				staleEpoch,
			)

			await expect(
				captureCalendarPng({} as never, model),
			).rejects.toThrow('EXPORT_ABORTED_WIPE')
			expect(captureRef).not.toHaveBeenCalled()
		})

		it('rejects retained comparison model after wipe', async () => {
			const source = acquireExportSourceContext()
			const primary = profile()
			const secondary = buildScheduleProfile({
				name: 'Марина',
				schedule: createWorkScheduleFromPreset({
					preset: requireSchedulePreset('2-2'),
					startDate: '2026-11-01',
					now: STAMP,
				}),
				overrides: emptyOverrideMap(),
				accent: 'green',
				isPrimary: false,
				now: STAMP,
			})
			const model = buildMonthExportModel({
				year: 2026,
				month: 11,
				primary,
				secondary,
				combined: true,
				sourceEpoch: source.sourceEpoch,
			})
			await clearAllLocalAppData()
			await expect(
				captureCalendarPng({} as never, model),
			).rejects.toThrow('EXPORT_ABORTED_WIPE')
			expect(captureRef).not.toHaveBeenCalled()
		})

		it('rejects stale PDF generation request', async () => {
			const primary = profile()
			const stale = acquireExportSourceContext()
			await clearAllLocalAppData()
			await expect(
				createCalendarPdf({
					year: 2026,
					month: 11,
					primary,
					sourceEpoch: stale.sourceEpoch,
					source: stale,
				}),
			).rejects.toThrow('EXPORT_ABORTED_WIPE')
		})

		it('rejects stale ICS generation request', async () => {
			const primary = profile()
			const stale = acquireExportSourceContext()
			await clearAllLocalAppData()
			await expect(
				createCalendarIcs({
					schedule: primary.schedule,
					overrides: primary.overrides,
					range: monthDateRange(2026, 11),
					profileId: primary.id,
					calendarName: primary.name,
					formatSummary: (day) => day.shift.shortName,
					now: STAMP,
					source: stale,
				}),
			).rejects.toThrow('EXPORT_ABORTED_WIPE')
		})

		it('allows fresh export after wipe + re-onboarding stamp', async () => {
			await clearAllLocalAppData()
			await clearAllLocalAppData()
			const source = acquireExportSourceContext()
			const created = await createCalendarPdf({
				year: 2026,
				month: 11,
				primary: profile(),
				sourceEpoch: source.sourceEpoch,
				source,
			})
			expect(new File(created.uri).exists).toBe(true)
			await shareCalendarPdf(
				created.uri,
				created.fileName,
				created.exportEpoch,
			)
			expect(Sharing.shareAsync).toHaveBeenCalledTimes(1)
		})
	})
})
