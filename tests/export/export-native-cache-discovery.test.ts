import AsyncStorage from '@react-native-async-storage/async-storage'
import { File } from 'expo-file-system'
import { Platform } from 'react-native'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import { isLocalDataWipeInProgress, resetLocalDataMutationGateForTests } from '@/src/privacy/local-data-mutation-gate'
import { EXPORT_OWNED_URIS_STORAGE_KEY, listOwnedExportUrisForTests, resetOwnedExportUrisForTests, takeNativeExportOwnership } from '@/src/export'

const native = { getCacheLocations: jest.fn(async (): Promise<{ internalCacheUri: string; externalCacheUri: string | null }> => ({ internalCacheUri: 'cache', externalCacheUri: 'external-cache' })) }
const fsState = jest.requireMock('expo-file-system') as { __resetFsStore: () => void }
function seed (uri: string) { const file = new File(uri); file.create(); return file }

beforeEach(async () => {
	jest.replaceProperty(Platform, 'OS', 'android')
	resetLocalDataMutationGateForTests()
	resetOwnedExportUrisForTests()
	await AsyncStorage.clear()
	fsState.__resetFsStore()
	jest.clearAllMocks()
	;(globalThis as unknown as { expo: { modules: Record<string, unknown> } }).expo.modules.ExportCacheLocations = native
	native.getCacheLocations.mockResolvedValue({ internalCacheUri: 'cache', externalCacheUri: 'external-cache' })
})

afterEach(() => { jest.restoreAllMocks() })

it('A/B/C: production deletion discovers preregistration external PNG and Print PDF without configured roots', async () => {
	const png = seed('external-cache/ReactNative-snapshot-image-preregistration.png')
	const pdf = seed('cache/Print/preregistration.pdf')
	const internal = seed('cache/ReactNative-snapshot-image-internal.png')
	const unrelatedInternal = seed('cache/unrelated.txt')
	const unrelatedExternal = seed('external-cache/unrelated.txt')
	const unrelatedPrefix = seed('external-cache/ReactNative-snapshot-image-not-an-image.txt')
	expect(png.exists && pdf.exists && internal.exists).toBe(true)
	resetOwnedExportUrisForTests() // Restart: no JS ownership and no registry.
	const result = await clearAllLocalAppData()
	expect(result.ok).toBe(true)
	expect(png.exists).toBe(false)
	expect(pdf.exists).toBe(false)
	expect(internal.exists).toBe(false)
	expect(unrelatedInternal.exists && unrelatedExternal.exists).toBe(true)
	expect(unrelatedPrefix.exists).toBe(true)
	expect(native.getCacheLocations).toHaveBeenCalled()
})

it('D: explicitly unavailable external cache still clears the internal cache', async () => {
	native.getCacheLocations.mockResolvedValue({ internalCacheUri: 'cache', externalCacheUri: null })
	const pdf = seed('cache/Print/internal.pdf')
	const unrelated = seed('cache/Print/unrelated.txt')
	expect((await clearAllLocalAppData()).ok).toBe(true)
	expect(pdf.exists).toBe(false)
	expect(unrelated.exists).toBe(true)
})

it('E: native discovery failure preserves ownership, releases the gate and retries', async () => {
	const file = seed('external-cache/ReactNative-snapshot-image-registered.png')
	await takeNativeExportOwnership(file.uri)
	const metadata = await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY)
	native.getCacheLocations.mockRejectedValueOnce(new Error('native_cache_lookup_failed'))
	const failed = await clearAllLocalAppData()
	expect(failed.ok).toBe(false)
	expect(failed.error).toBe('native_cache_lookup_failed')
	expect(file.exists).toBe(true)
	expect(await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY)).toBe(metadata)
	expect(isLocalDataWipeInProgress()).toBe(false)
	expect((await clearAllLocalAppData()).ok).toBe(true)
	expect(file.exists).toBe(false)
})

it('F: failed deletion of an unregistered external file remains recoverable after restart', async () => {
	const file = seed('external-cache/ReactNative-snapshot-image-failed.png')
	const originalDelete = File.prototype.delete
	const deletion = jest.spyOn(File.prototype, 'delete').mockImplementation(function (this: File) {
		if (this.uri === file.uri) throw new Error('cache_delete_denied')
		return originalDelete.call(this)
	})
	const failed = await clearAllLocalAppData()
	expect(failed.ok).toBe(false)
	expect(failed.error).toBe('cache_delete_denied')
	expect(file.exists).toBe(true)
	expect(listOwnedExportUrisForTests()).toContain(file.uri)
	expect(isLocalDataWipeInProgress()).toBe(false)
	deletion.mockRestore()
	resetOwnedExportUrisForTests() // Native Context discovery recovers without JS registry.
	expect((await clearAllLocalAppData()).ok).toBe(true)
	expect(file.exists).toBe(false)
})

it('access failure while inspecting a relevant root is not silently ignored', async () => {
	const { Directory } = jest.requireMock('expo-file-system') as typeof import('expo-file-system')
	const file = seed('external-cache/ReactNative-snapshot-image-inaccessible.png')
	const originalList = Directory.prototype.list
	const listing = jest.spyOn(Directory.prototype, 'list').mockImplementation(function (this: InstanceType<typeof Directory>) {
		if (this.uri === 'external-cache') throw new Error('cache_inspection_denied')
		return originalList.call(this)
	})
	const failed = await clearAllLocalAppData()
	expect(failed.ok).toBe(false)
	expect(failed.error).toBe('cache_inspection_denied')
	expect(file.exists).toBe(true)
	expect(isLocalDataWipeInProgress()).toBe(false)
	listing.mockRestore()
	expect((await clearAllLocalAppData()).ok).toBe(true)
	expect(file.exists).toBe(false)
})

it('an incomplete native result is an error rather than an unavailable external cache', async () => {
	native.getCacheLocations.mockResolvedValueOnce({ internalCacheUri: 'cache' } as never)
	const result = await clearAllLocalAppData()
	expect(result.ok).toBe(false)
	expect(result.error).toBe('EXPORT_CACHE_LOCATIONS_INVALID')
	expect(isLocalDataWipeInProgress()).toBe(false)
})

it('a binary missing the native module fails closed rather than accepting empty roots', async () => {
	const modules = (globalThis as unknown as { expo: { modules: Record<string, unknown> } }).expo.modules
	delete modules.ExportCacheLocations
	try {
		const result = await clearAllLocalAppData()
		expect(result.ok).toBe(false)
		expect(result.error).toMatch(/native module|ExportCacheLocations/i)
		expect(isLocalDataWipeInProgress()).toBe(false)
	} finally { modules.ExportCacheLocations = native }
})

it.each(['unreadable', 'malformed'])('H: %s registry metadata survives native discovery and supports retry', async mode => {
	const file = seed('external-cache/ReactNative-snapshot-image-restart.png')
	await takeNativeExportOwnership(file.uri)
	const validMetadata = (await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY))!
	if (mode === 'malformed') await AsyncStorage.setItem(EXPORT_OWNED_URIS_STORAGE_KEY, '{broken')
	resetOwnedExportUrisForTests()
	const originalGet = jest.mocked(AsyncStorage.getItem).getMockImplementation()!
	const reader = jest.spyOn(AsyncStorage, 'getItem').mockImplementation(async key => {
		if (mode === 'unreadable' && key === EXPORT_OWNED_URIS_STORAGE_KEY) throw new Error('registry_read_failed')
		return originalGet(key)
	})
	const failed = await clearAllLocalAppData()
	expect(failed.ok).toBe(false)
	expect(failed.error).toBe(`owned_uri_registry_${mode}`)
	expect(await originalGet(EXPORT_OWNED_URIS_STORAGE_KEY)).toBe(mode === 'malformed' ? '{broken' : validMetadata)
	expect(isLocalDataWipeInProgress()).toBe(false)
	reader.mockImplementation(originalGet)
	// Resolve the underlying corruption; retry must then succeed.
	if (mode === 'malformed') await AsyncStorage.setItem(EXPORT_OWNED_URIS_STORAGE_KEY, validMetadata)
	expect((await clearAllLocalAppData()).ok).toBe(true)
	expect(file.exists).toBe(false)
})
