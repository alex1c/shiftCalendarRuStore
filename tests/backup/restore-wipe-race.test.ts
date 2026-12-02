/**
 * P1 — backup restore must not resurrect data after a concurrent wipe.
 *
 * Fail-before (pre-fix behavior): ungated multiSet could finish while wipe
 * drained, leaving restored profiles after "successful" deletion.
 * Pass-after: gated write returns restore_failed; wipe scrub leaves storage empty.
 */

import { applyBackupRestore, setRestorePauseBeforePersistForTests, resetRestoreWipeHooksForTests } from '@/src/backup'
import {
	buildBackupPayload,
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	defaultNotificationSettings,
	defaultSalarySettings,
	requireSchedulePreset,
} from '@/src/domain'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import {
	beginLocalDataWipe,
	endLocalDataWipe,
	resetLocalDataMutationGateForTests,
} from '@/src/privacy/local-data-mutation-gate'
import {
	clearAllStorageForTests,
	getNotificationSettings,
	getProfiles,
	getSalarySettings,
	replaceAppDataFromBackup,
	saveActiveProfileId,
	saveNotificationSettings,
	saveProfiles,
	saveSalarySettings,
} from '@/src/storage'

const STAMP = new Date('2026-09-11T12:00:00.000Z')

jest.mock('@/src/notifications', () => ({
	rescheduleShiftNotifications: jest.fn(async () => []),
}))

jest.mock('@/src/notifications/NotificationService', () => ({
	cancelShiftReminderNotifications: jest.fn(async () => ({ ok: true })),
}))

jest.mock('@/src/widgets', () => ({
	wipeWidgetSnapshotForDeletion: jest.fn(async () => ({ ok: true })),
}))

jest.mock('@/src/export/export-wipe-coordination', () => {
	const actual = jest.requireActual('@/src/export/export-wipe-coordination')
	return {
		...actual,
		clearAppOwnedExportCacheFiles: jest.fn(async () => ({
			ok: true,
			removed: 0,
		})),
	}
})

async function seedBackupPayload () {
	const me = buildScheduleProfile({
		name: 'Я',
		schedule: createWorkScheduleFromPreset({
			preset: requireSchedulePreset('2-2'),
			startDate: '2026-09-01',
			now: STAMP,
		}),
		accent: 'blue',
		isPrimary: true,
		now: STAMP,
	})
	await saveProfiles([me])
	await saveActiveProfileId(me.id)
	await saveSalarySettings({
		...defaultSalarySettings(STAMP),
		enabled: true,
		hourlyRateMinor: 50_000,
		profileId: me.id,
	})
	await saveNotificationSettings({
		...defaultNotificationSettings(STAMP),
		enabled: true,
		offsetsMinutes: [60],
	})
	return buildBackupPayload({
		profiles: await getProfiles(),
		activeProfileId: me.id,
		salarySettings: await getSalarySettings(),
		notificationSettings: await getNotificationSettings(),
		now: STAMP,
	})
}

describe('P1 backup restore wipe race', () => {
	beforeEach(async () => {
		resetLocalDataMutationGateForTests()
		resetRestoreWipeHooksForTests()
		await clearAllStorageForTests()
	})

	afterEach(() => {
		resetRestoreWipeHooksForTests()
	})

	it('fails restore and leaves no profiles when wipe starts during paused multiSet', async () => {
		const payload = await seedBackupPayload()
		await clearAllStorageForTests()
		expect(await getProfiles()).toEqual([])

		const wipeBox: {
			result: Awaited<ReturnType<typeof clearAllLocalAppData>> | null
		} = { result: null }

		setRestorePauseBeforePersistForTests(async () => {
			void clearAllLocalAppData().then((result) => {
				wipeBox.result = result
			})
			await new Promise<void>((resolve) => {
				setTimeout(resolve, 30)
			})
		})

		const restore = await applyBackupRestore(payload, {
			replaceAppData: replaceAppDataFromBackup,
		})
		expect(restore.ok).toBe(false)

		await new Promise<void>((resolve) => {
			setTimeout(resolve, 80)
		})
		expect(wipeBox.result?.ok).toBe(true)
		expect(await getProfiles()).toEqual([])
		expect(await getSalarySettings()).toBeNull()
		expect(await getNotificationSettings()).toBeNull()
	})

	it('rejects restore while a wipe epoch is already active', async () => {
		const payload = await seedBackupPayload()
		await beginLocalDataWipe()
		try {
			const restore = await applyBackupRestore(payload)
			expect(restore.ok).toBe(false)
		} finally {
			endLocalDataWipe()
		}
	})
})
