import { seedExportSource } from '@/tests/export/source-fixture'
/**
 * Phase 5.9 — export architecture invariants (remaining B-05 P1s).
 * Cases A–H from the Phase 5.9 brief.
 */

import AsyncStorage from '@react-native-async-storage/async-storage'
import { File } from 'expo-file-system'
import { Platform } from 'react-native'
import * as Sharing from 'expo-sharing'
import { captureRef } from 'react-native-view-shot'

import {
	buildMonthExportModel,
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	emptyOverrideMap,
	monthDateRange,
	requireSchedulePreset,
} from '@/src/domain'
import {
	captureCalendarPng,
	clearAppOwnedExportCacheFiles,
	createCalendarIcs,
	createCalendarPdf,
	EXPORT_OWNED_URIS_STORAGE_KEY,
	getLastOwnedUriHydrationStatusForTests,
	listOwnedExportUrisForTests,
	resetExportPreviewSessionForTests,
	resetExportWipeHooksForTests,
	resetOwnedExportUrisForTests,
	setExportPauseAfterNativeCaptureForTests,
	setExportPauseAfterNativePrintForTests,
	takeNativeExportOwnership,
} from '@/src/export'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import { resetLocalDataMutationGateForTests } from '@/src/privacy/local-data-mutation-gate'

const fsMock = jest.requireMock('expo-file-system') as {
	__fsStore: Map<string, { name: string; kind: string }>
	__resetFsStore: () => void
}

const STAMP = new Date('2026-11-01T12:00:00.000Z')

function profile (name = 'Я', isPrimary = true) {
	return buildScheduleProfile({
		name,
		schedule: createWorkScheduleFromPreset({
			preset: requireSchedulePreset('2-2'),
			startDate: '2026-11-01',
			now: STAMP,
		}),
		overrides: emptyOverrideMap(),
		accent: 'blue',
		isPrimary,
		now: STAMP,
	})
}

describe('Phase 5.9 export architecture invariants', () => {
	beforeEach(() => {
		jest.replaceProperty(Platform, 'OS', 'android')
		resetLocalDataMutationGateForTests()
		resetExportWipeHooksForTests()
		resetOwnedExportUrisForTests()
		resetExportPreviewSessionForTests()
		fsMock.__resetFsStore()
		jest.clearAllMocks()
			; (Sharing.isAvailableAsync as jest.Mock).mockResolvedValue(true)
			; (Sharing.shareAsync as jest.Mock).mockResolvedValue(undefined)
			; (globalThis as { __fsFailNextMove?: boolean }).__fsFailNextMove = false
			; (globalThis as { __viewShotUri?: string }).__viewShotUri = undefined
	})

	afterEach(() => {
		jest.restoreAllMocks()
		resetExportWipeHooksForTests()
	})

	it('A: wipe cannot succeed while external PNG from mid-capture wipe remains', async () => {
		const source = (await seedExportSource())
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			source: source
		})
		const externalUri =
			'external-cache/ReactNative-snapshot-image-midwipe.png'
			; (globalThis as { __viewShotUri?: string }).__viewShotUri = externalUri

		let entered!: () => void
		const nativeEntered = new Promise<void>(resolve => { entered = resolve })
		let release!: () => void
		const gate = new Promise<void>((resolve) => {
			release = resolve
		})
		setExportPauseAfterNativeCaptureForTests(async () => {
			entered()
			await gate
		})

		const capturePromise = captureCalendarPng({} as never, model)
		await nativeEntered

		const wipePromise = clearAllLocalAppData()
		// Native file exists before ownership if pause is before takeOwnership —
		// production now takes ownership before asserting; release after wipe begins.
		release()
		await expect(capturePromise).rejects.toThrow('EXPORT_ABORTED_WIPE')
		const wipe = await wipePromise
		expect(wipe.ok).toBe(true)
		expect(new File(externalUri).exists).toBe(false)
		expect(captureRef).toHaveBeenCalled()
	})

	it('B: wipe cannot succeed while Print PDF from mid-print wipe remains', async () => {
		const source = (await seedExportSource())
		let entered!: () => void
		const nativeEntered = new Promise<void>(resolve => { entered = resolve })
		let release!: () => void
		const gate = new Promise<void>((resolve) => {
			release = resolve
		})
		setExportPauseAfterNativePrintForTests(async () => {
			entered()
			await gate
		})

		const printPromise = createCalendarPdf({
			year: 2026,
			month: 11,
			source
		})
		await nativeEntered

		const wipePromise = clearAllLocalAppData()
		release()
		await expect(printPromise).rejects.toThrow('EXPORT_ABORTED_WIPE')
		const wipe = await wipePromise
		expect(wipe.ok).toBe(true)
		expect(
			[...fsMock.__fsStore.keys()].some((k) =>
				k.includes('Print'),
			),
		).toBe(false)
	})

	it('C: PDF/ICS without provenance reject before generation', async () => {
		await expect(
			createCalendarPdf({
				year: 2026,
				month: 11,
				// @ts-expect-error intentional missing source
				source: undefined
			}),
		).rejects.toThrow('EXPORT_SOURCE_PROVENANCE_REQUIRED')

		await expect(
			createCalendarIcs({
				range: monthDateRange(2026, 11),
				formatSummary: () => 'x',
				// @ts-expect-error intentional missing source
				source: undefined
			}),
		).rejects.toThrow('EXPORT_SOURCE_PROVENANCE_REQUIRED')
	})

	it('D: rebuilt models preserve stale provenance and reject generation', async () => {
		const primary = profile()
		const secondary = profile('������', false)
		const ordinarySource = await seedExportSource(primary)
		const source = await seedExportSource(primary, secondary)
		const ordinary = buildMonthExportModel({ year: 2026, month: 11, source: ordinarySource })
		const comparison = buildMonthExportModel({ year: 2026, month: 11, source })
		expect(comparison.mode).toBe('combined')
		await clearAllLocalAppData()
		for (const model of [ordinary, comparison]) {
			expect(() => buildMonthExportModel({ year: 2026, month: 11, source: model.source })).toThrow('EXPORT_ABORTED_WIPE')
			await expect(captureCalendarPng({} as never, { ...model })).rejects.toThrow('EXPORT_ABORTED_WIPE')
		}
		expect(captureRef).not.toHaveBeenCalled()
	})

	it('E: registry read failure fails wipe, preserves metadata, retry succeeds', async () => {
		const uri = 'external-cache/ReactNative-snapshot-image-restart.png'
		fsMock.__fsStore.set(uri, {
			name: 'ReactNative-snapshot-image-restart.png',
			kind: 'file',
		})
		await takeNativeExportOwnership(uri)

		const getItem = AsyncStorage.getItem as jest.Mock
		const originalImpl = getItem.getMockImplementation()
		getItem.mockImplementation(async (key: string) => {
			if (key === EXPORT_OWNED_URIS_STORAGE_KEY) {
				throw new Error('registry_io_failure')
			}
			if (originalImpl) {
				return originalImpl(key)
			}
			return null
		})

		resetOwnedExportUrisForTests()
		const fail = await clearAllLocalAppData()
		expect(fail.ok).toBe(false)
		expect(fail.error).toMatch(/unreadable|registry/i)
		expect(getLastOwnedUriHydrationStatusForTests()).toBe('unreadable')

		// Restore reader; re-seed registry for retry.
		if (originalImpl) {
			getItem.mockImplementation(originalImpl)
		} else {
			getItem.mockReset()
		}
		await AsyncStorage.setItem(
			EXPORT_OWNED_URIS_STORAGE_KEY,
			JSON.stringify([uri]),
		)
		fsMock.__fsStore.set(uri, {
			name: 'ReactNative-snapshot-image-restart.png',
			kind: 'file',
		})
		resetOwnedExportUrisForTests()

		const retry = await clearAllLocalAppData()
		expect(retry.ok).toBe(true)
		expect(new File(uri).exists).toBe(false)
	})

	it('F: malformed registry fails wipe and preserves failure mode', async () => {
		await AsyncStorage.setItem(EXPORT_OWNED_URIS_STORAGE_KEY, '{not-json')
		resetOwnedExportUrisForTests()
		const fail = await clearAllLocalAppData()
		expect(fail.ok).toBe(false)
		expect(fail.error).toMatch(/malformed|registry/i)
		expect(getLastOwnedUriHydrationStatusForTests()).toBe('malformed')

		// Metadata not treated as empty success — key still present.
		const raw = await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY)
		expect(raw).toBe('{not-json')
	})

	it('G: discovers native artifacts created before JS registration', async () => {
		const orphan =
			'external-cache/ReactNative-snapshot-image-preregister.png'
		fsMock.__fsStore.set(orphan, {
			name: 'ReactNative-snapshot-image-preregister.png',
			kind: 'file',
		})
		const printUri = 'cache/Print/orphan-print.pdf'
		fsMock.__fsStore.set(printUri, {
			name: 'orphan-print.pdf',
			kind: 'file',
		})
		// No registry entry — discovery must find them.
		await AsyncStorage.removeItem(EXPORT_OWNED_URIS_STORAGE_KEY)
		resetOwnedExportUrisForTests()

		const wipe = await clearAppOwnedExportCacheFiles()
		expect(wipe.ok).toBe(true)
		expect(new File(orphan).exists).toBe(false)
		expect(new File(printUri).exists).toBe(false)
	})

	it('H: normal export from newly acquired post-reset source data', async () => {
		await clearAllLocalAppData()
		const source = (await seedExportSource())
		const created = await createCalendarPdf({
			year: 2026,
			month: 11,
			source
		})
		expect(new File(created.uri).exists).toBe(true)
		expect(listOwnedExportUrisForTests().length).toBeGreaterThan(0)
	})
})
