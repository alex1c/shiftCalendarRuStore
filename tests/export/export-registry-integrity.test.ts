import AsyncStorage from '@react-native-async-storage/async-storage'
import { File } from 'expo-file-system'
import { captureRef } from 'react-native-view-shot'
import * as Sharing from 'expo-sharing'
import * as Print from 'expo-print'
import { Platform } from 'react-native'
import {
	captureCalendarPng,
	shareCalendarPng,
	runShareExportWithInterstitial,
	takeNativeExportOwnership,
	resetOwnedExportUrisForTests,
	EXPORT_OWNED_URIS_STORAGE_KEY,
	listOwnedExportUrisForTests,
	getLastOwnedUriHydrationStatusForTests,
	hydrateOwnedExportUrisFromStorage,
	resetShareExportControllerForTests,
} from '@/src/export'
import { unregisterOwnedExportUriIfAbsent, deleteOwnedExportUri } from '@/src/export/export-wipe-coordination'
import { buildMonthExportModel } from '@/src/domain'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import { isLocalDataWipeInProgress, resetLocalDataMutationGateForTests } from '@/src/privacy/local-data-mutation-gate'
import { seedExportSource } from './source-fixture'

const fsState = jest.requireMock('expo-file-system') as { __resetFsStore: () => void }

beforeEach(async () => {
	jest.replaceProperty(Platform, 'OS', 'android')
	resetLocalDataMutationGateForTests()
	resetOwnedExportUrisForTests()
	resetShareExportControllerForTests()
	await AsyncStorage.clear()
	fsState.__resetFsStore()
	jest.clearAllMocks()
	jest.mocked(Sharing.isAvailableAsync).mockResolvedValue(true)
})

afterEach(() => { resetShareExportControllerForTests(); jest.restoreAllMocks() })

it('A: unreadable registry plus a new PNG cannot lose previous registered ownership', async () => {
	const previous = new File('external-cache/previously-registered-export.png')
	previous.create()
	await takeNativeExportOwnership(previous.uri)
	const originalMetadata = await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY)
	resetOwnedExportUrisForTests()
	const source = await seedExportSource()
	const originalGet = jest.mocked(AsyncStorage.getItem).getMockImplementation()!
	const reader = jest.spyOn(AsyncStorage, 'getItem').mockImplementation(async key => {
		if (key === EXPORT_OWNED_URIS_STORAGE_KEY) throw new Error('registry_read_failed')
		return originalGet(key)
	})
	const requestInterstitial = jest.fn(() => true)
	jest.mocked(AsyncStorage.setItem).mockClear()
	let epoch: number | null = null
	const result = await runShareExportWithInterstitial({ setShareSheet: jest.fn(), requestInterstitial }, async () => {
		const created = await captureCalendarPng({} as never, buildMonthExportModel({ year: 2026, month: 11, source }))
		epoch = created.exportEpoch
		await shareCalendarPng(created.uri, 'Share', created.exportEpoch)
	}, () => epoch)
	const metadataAfterExport = await originalGet(EXPORT_OWNED_URIS_STORAGE_KEY)
	expect(jest.mocked(AsyncStorage.setItem).mock.calls.filter(([key]) => key === EXPORT_OWNED_URIS_STORAGE_KEY)).toHaveLength(0)
	reader.mockImplementation(originalGet)
	const deletion = await clearAllLocalAppData()
	// Exact old failure: deletion reports success while this registered file survives.
	expect(deletion.ok).toBe(true)
	expect(previous.exists).toBe(false)
	expect(metadataAfterExport).toBe(originalMetadata)
	expect(result.shared).toBe(false)
	expect(captureRef).not.toHaveBeenCalled()
	expect(Sharing.shareAsync).not.toHaveBeenCalled()
	expect(requestInterstitial).not.toHaveBeenCalled()
})

it('B/C: malformed metadata cannot authorize generation, unregister or cleanup writes', async () => {
	const previous = new File('external-cache/previously-registered-export.png')
	previous.create()
	await takeNativeExportOwnership(previous.uri)
	const validMetadata = (await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY))!
	await AsyncStorage.setItem(EXPORT_OWNED_URIS_STORAGE_KEY, '{broken')
	resetOwnedExportUrisForTests()
	const source = await seedExportSource()
	jest.mocked(AsyncStorage.setItem).mockClear()
	await expect(captureCalendarPng({} as never, buildMonthExportModel({ year: 2026, month: 11, source }))).rejects.toThrow('owned_uri_registry_malformed')
	expect(getLastOwnedUriHydrationStatusForTests()).toBe('malformed')
	expect(await unregisterOwnedExportUriIfAbsent('external-cache/absent.png')).toBe(false)
	expect((await deleteOwnedExportUri('external-cache/absent.png')).ok).toBe(false)
	expect(await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY)).toBe('{broken')
	expect(jest.mocked(AsyncStorage.setItem).mock.calls.filter(([key]) => key === EXPORT_OWNED_URIS_STORAGE_KEY)).toHaveLength(0)
	expect(previous.exists).toBe(true)
	expect(captureRef).not.toHaveBeenCalled()
	expect(Print.printToFileAsync).not.toHaveBeenCalled()
	expect(Sharing.shareAsync).not.toHaveBeenCalled()
	const failed = await clearAllLocalAppData()
	expect(failed.ok).toBe(false)
	expect(isLocalDataWipeInProgress()).toBe(false)
	expect(await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY)).toBe('{broken')
	await AsyncStorage.setItem(EXPORT_OWNED_URIS_STORAGE_KEY, validMetadata)
	expect((await clearAllLocalAppData()).ok).toBe(true)
	expect(previous.exists).toBe(false)
})

it('D: a failed write after complete hydration preserves old ownership and cleans the new native file', async () => {
	const previous = new File('external-cache/previous-owner.png')
	previous.create()
	await takeNativeExportOwnership(previous.uri)
	const metadata = await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY)
	const source = await seedExportSource()
	const originalSet = jest.mocked(AsyncStorage.setItem).getMockImplementation()!
	let fail = true
	const writer = jest.spyOn(AsyncStorage, 'setItem').mockImplementation(async (key, value) => {
		if (key === EXPORT_OWNED_URIS_STORAGE_KEY && fail) { fail = false; throw new Error('registry_write_failed') }
		return originalSet(key, value)
	})
	await expect(captureCalendarPng({} as never, buildMonthExportModel({ year: 2026, month: 11, source }))).rejects.toThrow('registry_write_failed')
	expect(await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY)).toBe(metadata)
	expect(previous.exists).toBe(true)
	expect(new File('cache/ReactNative-snapshot-image-test.png').exists).toBe(false)
	expect(captureRef).toHaveBeenCalledTimes(1)
	expect(Sharing.shareAsync).not.toHaveBeenCalled()
	writer.mockImplementation(originalSet)
	expect((await clearAllLocalAppData()).ok).toBe(true)
	expect(previous.exists).toBe(false)
})

it('E: overlapping registrations serialize writes and preserve every URI', async () => {
	const a = new File('external-cache/owned-A.png'); a.create()
	const b = new File('external-cache/owned-B.png'); b.create()
	const originalSet = jest.mocked(AsyncStorage.setItem).getMockImplementation()!
	let entered!: () => void; let release!: () => void
	const started = new Promise<void>(resolve => { entered = resolve })
	const hold = new Promise<void>(resolve => { release = resolve })
	let first = true
	const writer = jest.spyOn(AsyncStorage, 'setItem').mockImplementation(async (key, value) => {
		if (key === EXPORT_OWNED_URIS_STORAGE_KEY && first) { first = false; entered(); await hold }
		return originalSet(key, value)
	})
	const registrationA = takeNativeExportOwnership(a.uri)
	await started
	const registrationB = takeNativeExportOwnership(b.uri)
	await Promise.resolve()
	expect(writer.mock.calls.filter(([key]) => key === EXPORT_OWNED_URIS_STORAGE_KEY)).toHaveLength(1)
	release()
	await Promise.all([registrationA, registrationB])
	expect(JSON.parse((await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY))!).sort()).toEqual([a.uri, b.uri].sort())
	a.delete()
	await Promise.all([unregisterOwnedExportUriIfAbsent(a.uri), takeNativeExportOwnership(b.uri)])
	expect(JSON.parse((await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY))!)).toEqual([b.uri])
	expect((await clearAllLocalAppData()).ok).toBe(true)
	expect(b.exists).toBe(false)
})

it('F: an already-running native result is retained when hydration and cleanup fail, then recovered after restart', async () => {
	const previous = new File('external-cache/previous-owner.png'); previous.create()
	await takeNativeExportOwnership(previous.uri)
	const metadata = await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY)
	const source = await seedExportSource()
	const uri = 'external-cache/ReactNative-snapshot-image-late.png'
	let entered!: () => void; let release!: () => void
	const started = new Promise<void>(resolve => { entered = resolve })
	const hold = new Promise<void>(resolve => { release = resolve })
	jest.mocked(captureRef).mockImplementationOnce(async () => { entered(); await hold; new File(uri).create(); return uri })
	const pending = captureCalendarPng({} as never, buildMonthExportModel({ year: 2026, month: 11, source }))
	const outcome = pending.then(() => 'unexpected success', error => error.message)
	await started
	resetOwnedExportUrisForTests() // Invalidate registry knowledge while native work is active.
	const originalGet = jest.mocked(AsyncStorage.getItem).getMockImplementation()!
	const reader = jest.spyOn(AsyncStorage, 'getItem').mockImplementation(async key => {
		if (key === EXPORT_OWNED_URIS_STORAGE_KEY) throw new Error('registry_read_failed')
		return originalGet(key)
	})
	const originalDelete = File.prototype.delete
	const deletion = jest.spyOn(File.prototype, 'delete').mockImplementation(function(this: File) {
		if (this.uri === uri) throw new Error('cleanup_denied')
		return originalDelete.call(this)
	})
	jest.mocked(AsyncStorage.setItem).mockClear()
	release()
	expect(await outcome).toBe('owned_uri_registry_unreadable')
	expect(new File(uri).exists).toBe(true)
	expect(listOwnedExportUrisForTests()).toContain(uri)
	expect(await originalGet(EXPORT_OWNED_URIS_STORAGE_KEY)).toBe(metadata)
	expect(jest.mocked(AsyncStorage.setItem).mock.calls.filter(([key]) => key === EXPORT_OWNED_URIS_STORAGE_KEY)).toHaveLength(0)
	expect((await clearAllLocalAppData()).ok).toBe(false)
	expect(isLocalDataWipeInProgress()).toBe(false)
	reader.mockImplementation(originalGet); deletion.mockRestore()
	resetOwnedExportUrisForTests() // Native Context discovery recovers the pending SDK file.
	expect((await clearAllLocalAppData()).ok).toBe(true)
	expect(new File(uri).exists || previous.exists).toBe(false)
	expect(Sharing.shareAsync).not.toHaveBeenCalled()
})

it('G/H/I: successful hydration retry allows new export/share, deletion removes all owned data and preserves unrelated files', async () => {
	const previous = new File('external-cache/previous-owner.png'); previous.create()
	const unrelated = new File('external-cache/unrelated.png'); unrelated.create()
	await takeNativeExportOwnership(previous.uri)
	resetOwnedExportUrisForTests()
	const source = await seedExportSource()
	const originalGet = jest.mocked(AsyncStorage.getItem).getMockImplementation()!
	let fail = true
	const reader = jest.spyOn(AsyncStorage, 'getItem').mockImplementation(async key => {
		if (key === EXPORT_OWNED_URIS_STORAGE_KEY && fail) throw new Error('registry_read_failed')
		return originalGet(key)
	})
	const model = buildMonthExportModel({ year: 2026, month: 11, source })
	await expect(captureCalendarPng({} as never, model)).rejects.toThrow('owned_uri_registry_unreadable')
	fail = false
	const created = await captureCalendarPng({} as never, model)
	const requestInterstitial = jest.fn(() => true)
	await runShareExportWithInterstitial({ setShareSheet: jest.fn(), requestInterstitial }, () => shareCalendarPng(created.uri, 'Share', created.exportEpoch), created.exportEpoch)
	await new Promise(resolve => setTimeout(resolve, 450))
	expect(captureRef).toHaveBeenCalledTimes(1)
	expect(Sharing.shareAsync).toHaveBeenCalledTimes(1)
	expect(requestInterstitial).toHaveBeenCalledTimes(1)
	reader.mockImplementation(originalGet)
	expect((await clearAllLocalAppData()).ok).toBe(true)
	expect(previous.exists || new File(created.uri).exists).toBe(false)
	expect(unrelated.exists).toBe(true)
})

it('keeps explicit uninitialized, absent, loaded and malformed states distinct without writes', async () => {
	expect(getLastOwnedUriHydrationStatusForTests()).toBe('uninitialized')
	expect((await hydrateOwnedExportUrisFromStorage()).status).toBe('absent')
	await AsyncStorage.setItem(EXPORT_OWNED_URIS_STORAGE_KEY, '[]')
	expect((await hydrateOwnedExportUrisFromStorage()).status).toBe('loaded')
	// The shared AsyncStorage mock normalizes empty strings to null; return native data explicitly.
	jest.spyOn(AsyncStorage, 'getItem').mockResolvedValueOnce('')
	jest.mocked(AsyncStorage.setItem).mockClear()
	expect((await hydrateOwnedExportUrisFromStorage()).status).toBe('malformed')
	expect(AsyncStorage.setItem).not.toHaveBeenCalled()
})

it('a late ownership notification during the final wipe write cannot produce false success', async () => {
	const previous = new File('external-cache/old-owner.png'); previous.create()
	await takeNativeExportOwnership(previous.uri)
	const originalSet = jest.mocked(AsyncStorage.setItem).getMockImplementation()!
	let entered!: () => void; let release!: () => void
	const started = new Promise<void>(resolve => { entered = resolve })
	const hold = new Promise<void>(resolve => { release = resolve })
	let first = true
	jest.spyOn(AsyncStorage, 'setItem').mockImplementation(async (key, value) => {
		if (key === EXPORT_OWNED_URIS_STORAGE_KEY && value === '[]' && first) {
			first = false; entered(); await hold
		}
		return originalSet(key, value)
	})
	const wiping = clearAllLocalAppData()
	await started
	const late = new File('external-cache/late-owner.png'); late.create()
	const registering = takeNativeExportOwnership(late.uri)
	release()
	expect((await wiping).ok).toBe(false)
	await registering
	expect(isLocalDataWipeInProgress()).toBe(false)
	expect(JSON.parse((await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY))!)).toContain(late.uri)
	expect(late.exists).toBe(true)
	expect((await clearAllLocalAppData()).ok).toBe(true)
	expect(late.exists || previous.exists).toBe(false)
})
