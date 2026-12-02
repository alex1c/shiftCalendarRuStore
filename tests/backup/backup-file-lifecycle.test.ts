/**
 * P1 — backup create / share / picker copies join the private-file lifecycle.
 */

import AsyncStorage from '@react-native-async-storage/async-storage'
import * as DocumentPicker from 'expo-document-picker'
import { File, Paths } from 'expo-file-system'
import { readAsStringAsync } from 'expo-file-system/legacy'

import {
	cleanupOwnedBackupUri,
	exportAndShareBackup,
	pickAndParseBackup,
	resetBackupWipeHooksForTests,
	setBackupPauseBeforeShareForTests,
	setBackupPauseBeforeWriteFinalizeForTests,
	writeBackupFile,
} from '@/src/backup'
import {
	buildBackupPayload,
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	requireSchedulePreset,
	serializeBackupPayload,
} from '@/src/domain'
import {
	clearAppOwnedExportCacheFiles,
	listOwnedExportUrisForTests,
	resetExportWipeHooksForTests,
	resetOwnedExportUrisForTests,
	takeNativeExportOwnership,
	EXPORT_ABORTED_WIPE,
	EXPORT_OWNED_URIS_STORAGE_KEY,
} from '@/src/export/export-wipe-coordination'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import {
	beginLocalDataWipe,
	endLocalDataWipe,
	resetLocalDataMutationGateForTests,
} from '@/src/privacy/local-data-mutation-gate'

const STAMP = new Date('2026-09-11T12:00:00.000Z')

jest.mock('@/src/notifications/NotificationService', () => ({
	cancelShiftReminderNotifications: jest.fn(async () => ({ ok: true })),
}))

jest.mock('@/src/widgets', () => ({
	wipeWidgetSnapshotForDeletion: jest.fn(async () => ({ ok: true })),
}))

jest.mock('expo-sharing', () => ({
	isAvailableAsync: jest.fn(async () => true),
	shareAsync: jest.fn(async () => undefined),
}))

function samplePayload () {
	const profile = buildScheduleProfile({
		name: 'Me',
		schedule: createWorkScheduleFromPreset({
			preset: requireSchedulePreset('2-2'),
			startDate: '2026-09-01',
			now: STAMP,
		}),
		accent: 'blue',
		isPrimary: true,
		now: STAMP,
	})
	return buildBackupPayload({
		profiles: [profile],
		activeProfileId: profile.id,
		salarySettings: null,
		notificationSettings: null,
		now: STAMP,
	})
}

const fsMock = jest.requireMock('expo-file-system') as {
	__resetFsStore: () => void
}

describe('P1 backup private-file lifecycle', () => {
	beforeEach(async () => {
		resetLocalDataMutationGateForTests()
		resetBackupWipeHooksForTests()
		resetExportWipeHooksForTests()
		resetOwnedExportUrisForTests()
		fsMock.__resetFsStore()
		await AsyncStorage.clear()
		jest.mocked(DocumentPicker.getDocumentAsync).mockReset()
		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValue({
			canceled: true,
			assets: null,
		} as never)
		jest.mocked(readAsStringAsync).mockReset()
		jest.mocked(readAsStringAsync).mockResolvedValue('')
	})

	afterEach(() => {
		resetBackupWipeHooksForTests()
	})

	it('wipe scrub removes a registered backup artifact after process-death-style ownership', async () => {
		const orphan = new File(Paths.cache, 'orphan-backup.json')
		orphan.create({ overwrite: true })
		await takeNativeExportOwnership(orphan.uri)
		expect(listOwnedExportUrisForTests()).toContain(orphan.uri)
		const persisted = await AsyncStorage.getItem(EXPORT_OWNED_URIS_STORAGE_KEY)
		expect(persisted).toContain('orphan-backup.json')
		// Simulate process death: drop in-memory registry, keep AsyncStorage.
		resetOwnedExportUrisForTests()
		expect(listOwnedExportUrisForTests()).not.toContain(orphan.uri)
		const scrub = await clearAppOwnedExportCacheFiles()
		expect(scrub.ok).toBe(true)
		expect(orphan.exists).toBe(false)
	})

	it('registers ownership and aborts delayed write finalize when wipe starts', async () => {
		const wipeBox: {
			result: Awaited<ReturnType<typeof clearAllLocalAppData>> | null
		} = { result: null }

		setBackupPauseBeforeWriteFinalizeForTests(async () => {
			void clearAllLocalAppData().then((result) => {
				wipeBox.result = result
			})
			await new Promise<void>((resolve) => {
				setTimeout(resolve, 30)
			})
		})

		await expect(writeBackupFile(samplePayload(), STAMP)).rejects.toThrow(
			EXPORT_ABORTED_WIPE,
		)
		await new Promise<void>((resolve) => {
			setTimeout(resolve, 80)
		})
		expect(wipeBox.result?.ok).toBe(true)
	})

	it('rejects share when wipe epoch is already active', async () => {
		const exported = await writeBackupFile(samplePayload(), STAMP)
		expect(listOwnedExportUrisForTests()).toContain(exported.uri)
		await beginLocalDataWipe()
		try {
			await expect(
				exportAndShareBackup(samplePayload(), STAMP),
			).rejects.toThrow(EXPORT_ABORTED_WIPE)
		} finally {
			endLocalDataWipe()
		}
		await cleanupOwnedBackupUri(exported.uri)
	})

	it('aborts stale share after wipe begins during pause', async () => {
		const exported = await writeBackupFile(samplePayload(), STAMP)
		setBackupPauseBeforeShareForTests(async () => {
			await beginLocalDataWipe()
		})
		await expect(
			exportAndShareBackup(samplePayload(), new Date(STAMP.getTime() + 60_000)),
		).rejects.toThrow(EXPORT_ABORTED_WIPE)
		endLocalDataWipe()
		const scrub = await clearAppOwnedExportCacheFiles()
		expect(scrub.ok).toBe(true)
		expect(new File(exported.uri).exists).toBe(false)
	})

	it('cleanupOwnedBackupUri reports ok when the file is already absent', async () => {
		const bogus = `${Paths.cache.uri}/missing-backup-probe.json`
		const result = await cleanupOwnedBackupUri(bogus)
		// Missing file is already absent → ok.
		expect(result.ok).toBe(true)
	})

	it('pickAndParseBackup registers the DocumentPicker cache copy and removes it after success', async () => {
		const payload = samplePayload()
		const raw = serializeBackupPayload(payload)
		const copy = new File(Paths.cache, 'DocumentPicker/import-backup.json')
		copy.create({ overwrite: true })

		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
			canceled: false,
			assets: [
				{
					uri: copy.uri,
					name: 'import-backup.json',
					mimeType: 'application/json',
				},
			],
		} as never)
		jest.mocked(readAsStringAsync).mockResolvedValueOnce(raw)

		const parsed = await pickAndParseBackup()
		expect(parsed?.ok).toBe(true)
		expect(new File(copy.uri).exists).toBe(false)
		expect(listOwnedExportUrisForTests()).not.toContain(copy.uri)
	})

	it('pickAndParseBackup cleans the copy on cancel with no asset and on corrupt parse', async () => {
		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
			canceled: true,
			assets: null,
		} as never)
		expect(await pickAndParseBackup()).toBeNull()

		const junk = new File(Paths.cache, 'DocumentPicker/bad-backup.json')
		junk.create({ overwrite: true })
		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
			canceled: false,
			assets: [
				{
					uri: junk.uri,
					name: 'bad-backup.json',
					mimeType: 'application/json',
				},
			],
		} as never)
		jest.mocked(readAsStringAsync).mockResolvedValueOnce('{not-a-backup')
		const corrupt = await pickAndParseBackup()
		expect(corrupt?.ok).toBe(false)
		expect(new File(junk.uri).exists).toBe(false)
	})

	it('pickAndParseBackup reports registry ownership failure without leaving an untracked copy', async () => {
		const copy = new File(Paths.cache, 'DocumentPicker/registry-fail.json')
		copy.create({ overwrite: true })

		const originalGet = jest.mocked(AsyncStorage.getItem).getMockImplementation()
		const reader = jest.spyOn(AsyncStorage, 'getItem').mockImplementation(async (key) => {
			if (key === EXPORT_OWNED_URIS_STORAGE_KEY) {
				throw new Error('registry_read_failed')
			}
			return originalGet ? originalGet(key) : null
		})

		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
			canceled: false,
			assets: [
				{
					uri: copy.uri,
					name: 'registry-fail.json',
					mimeType: 'application/json',
				},
			],
		} as never)

		try {
			const outcome = await pickAndParseBackup()
			expect(outcome?.ok).toBe(false)
			expect(new File(copy.uri).exists).toBe(false)
		} finally {
			reader.mockRestore()
		}
	})

})
