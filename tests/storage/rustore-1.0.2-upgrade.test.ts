/**
 * Isolated upgrade compatibility: synthetic RuStore 1.0.2-shaped documents
 * must load cleanly on the shared 1.1.0 storage layer (schema v3).
 *
 * Does not touch the owner's OPPO production install.
 */

import AsyncStorage from '@react-native-async-storage/async-storage'

import {
	DEFAULT_SHIFT_TYPES,
	buildDayOverride,
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	defaultNotificationSettings,
	defaultSalarySettings,
	requireSchedulePreset,
	upsertOverride,
	validateDayOverride,
} from '@/src/domain'
import {
	STORAGE_KEYS,
	STORAGE_SCHEMA_VERSION,
	clearAllStorageForTests,
	getActiveProfileId,
	getDayOverrides,
	getNotificationSettings,
	getProfiles,
	getSalarySettings,
	getWorkSchedule,
	saveNotificationSettings,
} from '@/src/storage'

const STAMP = new Date('2026-10-24T12:00:00.000Z')

describe('RuStore 1.0.2 → 1.1.0 storage upgrade (synthetic)', () => {
	beforeEach(async () => {
		await clearAllStorageForTests()
	})

	it('preserves profiles, schedule, overrides, salary and notifications', async () => {
		const schedule = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('2-2'),
			startDate: '2026-09-01',
			shiftTypes: DEFAULT_SHIFT_TYPES,
			now: STAMP,
		})
		const checked = validateDayOverride({
			date: '2026-09-05',
			type: 'vacation',
		})
		if (!checked.ok) {
			throw new Error(checked.message)
		}
		const override = buildDayOverride(checked.value, null, STAMP)
		const profile = buildScheduleProfile({
			name: 'Я',
			schedule,
			overrides: upsertOverride({}, override),
			accent: 'blue',
			isPrimary: true,
			now: STAMP,
		})
		const salary = {
			...defaultSalarySettings(STAMP),
			enabled: true,
			mode: 'hourly' as const,
			hourlyRateMinor: 50_000,
			defaultUnpaidBreakMinutes: 30,
			profileId: profile.id,
		}
		const notifications = {
			...defaultNotificationSettings(STAMP),
			enabled: true,
			offsetsMinutes: [60],
		}

		// Seed documents the way a published 1.0.2 install would leave them.
		await AsyncStorage.setItem(
			STORAGE_KEYS.meta,
			JSON.stringify({ schemaVersion: STORAGE_SCHEMA_VERSION }),
		)
		await AsyncStorage.setItem(
			STORAGE_KEYS.profiles,
			JSON.stringify({
				schemaVersion: 3,
				profiles: [profile],
			}),
		)
		await AsyncStorage.setItem(
			STORAGE_KEYS.activeProfile,
			JSON.stringify({ id: profile.id }),
		)
		await AsyncStorage.setItem(
			STORAGE_KEYS.salary,
			JSON.stringify({ schemaVersion: 1, settings: salary }),
		)
		await AsyncStorage.setItem(
			STORAGE_KEYS.notifications,
			JSON.stringify({ schemaVersion: 1, settings: notifications }),
		)

		expect(await getActiveProfileId()).toBe(profile.id)
		const profiles = await getProfiles()
		expect(profiles).toHaveLength(1)
		expect(profiles[0]?.name).toBe('Я')
		expect(await getWorkSchedule()).toEqual(schedule)
		expect(await getDayOverrides()).toEqual(upsertOverride({}, override))

		const loadedSalary = await getSalarySettings()
		expect(loadedSalary?.enabled).toBe(true)
		expect(loadedSalary?.hourlyRateMinor).toBe(50_000)
		expect(loadedSalary?.defaultUnpaidBreakMinutes).toBe(30)
		expect(loadedSalary?.currencyCode).toBe('RUB')

		const loadedNotifications = await getNotificationSettings()
		expect(loadedNotifications?.enabled).toBe(true)
		expect(loadedNotifications?.offsetsMinutes).toEqual([60])

		// Round-trip notification save must not wipe schedule documents.
		await saveNotificationSettings({
			...loadedNotifications!,
			offsetsMinutes: [90],
		})
		expect(await getWorkSchedule()).toEqual(schedule)
		expect((await getNotificationSettings())?.offsetsMinutes).toEqual([90])
	})
})
