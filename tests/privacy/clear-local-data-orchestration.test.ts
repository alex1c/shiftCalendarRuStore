/**
 * P1-5 — deletion must drain in-flight persists and ignore stale completions.
 * Exercises AppBootstrap persist callbacks + clearAllLocalAppData.
 */

import React from 'react'
import { act, create, type ReactTestRenderer } from 'react-test-renderer'

import {
	AppBootstrapProvider,
	useAppBootstrap,
} from '@/src/features/bootstrap/AppBootstrap'
import {
	defaultNotificationSettings,
	defaultSalarySettings,
	withSalaryCurrency,
	type NotificationSettings,
	type SalarySettings,
	type ScheduleProfile,
} from '@/src/domain'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import {
	getLocalDataClearGeneration,
	resetLocalDataMutationGateForTests,
} from '@/src/privacy/local-data-mutation-gate'
import {
	getNotificationSettings,
	getProfiles,
	getSalarySettings,
	saveNotificationSettings,
	saveSalarySettings,
} from '@/src/storage'

jest.mock('@/src/storage', () => ({
	clearAllAppOwnedStorage: jest.fn(async () => undefined),
	clearSalarySettings: jest.fn(async () => undefined),
	clearWorkSchedule: jest.fn(async () => undefined),
	getActiveProfileId: jest.fn(async () => null),
	getNotificationSettings: jest.fn(async () => null),
	getProfiles: jest.fn(async () => []),
	getSalarySettings: jest.fn(async () => null),
	saveActiveProfileId: jest.fn(async () => undefined),
	saveDayOverrides: jest.fn(async () => undefined),
	saveNotificationSettings: jest.fn(async () => undefined),
	saveProfiles: jest.fn(async () => undefined),
	saveSalarySettings: jest.fn(async () => undefined),
}))

jest.mock('@/src/notifications', () => ({
	configureNotificationHandling: jest.fn(),
	rescheduleShiftNotifications: jest.fn(async () => []),
	resetRescheduleChainForTests: jest.fn(),
}))

jest.mock('@/src/notifications/NotificationService', () => ({
	cancelShiftReminderNotifications: jest.fn(async () => ({ ok: true })),
	configureNotificationHandling: jest.fn(),
}))

jest.mock('@/src/analytics', () => ({
	ANALYTICS_EVENTS: {
		backupRestored: 'backup_restored',
		customCycleCreated: 'custom_cycle_created',
		dayOverrideCreated: 'day_override_created',
		extraShiftSet: 'extra_shift_set',
		onboardingCompleted: 'onboarding_completed',
		profileCreated: 'profile_created',
		profileSwitched: 'profile_switched',
		salaryEnabled: 'salary_enabled',
		vacationSet: 'vacation_set',
	},
	bucketProfileCount: (count: number) => count,
	trackEvent: jest.fn(),
}))

const flush = async () => {
	await act(async () => {
		await Promise.resolve()
		await Promise.resolve()
		await Promise.resolve()
	})
}

describe('P1-5 clear-local-data orchestration (AppBootstrap)', () => {
	const renderers: ReactTestRenderer[] = []

	beforeEach(() => {
		resetLocalDataMutationGateForTests()
		jest.clearAllMocks()
		jest.mocked(getProfiles).mockResolvedValue([])
		jest.mocked(getSalarySettings).mockResolvedValue(null)
		jest.mocked(getNotificationSettings).mockResolvedValue(null)
		jest
			.requireMock('@/src/notifications/NotificationService')
			.cancelShiftReminderNotifications.mockResolvedValue({ ok: true })
	})

	afterEach(async () => {
		while (renderers.length > 0) {
			const renderer = renderers.pop()!
			await act(async () => {
				renderer.unmount()
			})
		}
		resetLocalDataMutationGateForTests()
	})

	it('A: delayed notification save cannot restore settings after wipe', async () => {
		let resolveSave: (() => void) | null = null
		jest.mocked(saveNotificationSettings).mockImplementation(
			() =>
				new Promise<void>((resolve) => {
					resolveSave = resolve
				}),
		)

		let bootstrap: ReturnType<typeof useAppBootstrap> | null = null
		function Probe () {
			bootstrap = useAppBootstrap()
			return null
		}

		await act(async () => {
			renderers.push(
				create(
					React.createElement(
						AppBootstrapProvider,
						null,
						React.createElement(Probe),
					),
				),
			)
			await flush()
		})

		const nextSettings: NotificationSettings = {
			...defaultNotificationSettings(),
			enabled: true,
			offsetsMinutes: [60],
		}

		let persistDone: Promise<void> | null = null
		await act(async () => {
			persistDone = bootstrap!.persistNotificationSettings(nextSettings)
		})

		expect(resolveSave).not.toBeNull()

		// Race wipe against in-flight persist inside one awaited act so React
		// state updates from memory reset stay inside act scope.
		let clearResult: Awaited<ReturnType<typeof clearAllLocalAppData>> | null =
			null
		await act(async () => {
			const clearPromise = clearAllLocalAppData()
			resolveSave!()
			await persistDone!
			clearResult = await clearPromise
		})

		expect(clearResult!.ok).toBe(true)
		expect(bootstrap!.notificationSettings).toBeNull()
		expect(bootstrap!.profiles).toEqual([])
	})

	it('B: delayed salary persist cannot restore amounts after wipe', async () => {
		let resolveSave: (() => void) | null = null
		jest.mocked(saveSalarySettings).mockImplementation(
			() =>
				new Promise<void>((resolve) => {
					resolveSave = resolve
				}),
		)

		let bootstrap: ReturnType<typeof useAppBootstrap> | null = null
		function Probe () {
			bootstrap = useAppBootstrap()
			return null
		}
		await act(async () => {
			renderers.push(
				create(
					React.createElement(
						AppBootstrapProvider,
						null,
						React.createElement(Probe),
					),
				),
			)
			await flush()
		})

		const salary: SalarySettings = withSalaryCurrency(
			{ ...defaultSalarySettings(), enabled: true, hourlyRateMinor: 999 },
			'IDR',
		)
		let persistDone: Promise<void> | null = null
		await act(async () => {
			persistDone = bootstrap!.persistSalarySettings(salary)
		})

		await act(async () => {
			const clearPromise = clearAllLocalAppData()
			resolveSave!()
			await persistDone!
			await clearPromise
		})

		expect(bootstrap!.salarySettings).toBeNull()
	})

	it('C: stale async read after wipe cannot repopulate profiles', async () => {
		let resolveProfiles: ((value: ScheduleProfile[]) => void) | null = null
		jest.mocked(getProfiles).mockImplementation(
			() =>
				new Promise<ScheduleProfile[]>((resolve) => {
					resolveProfiles = resolve
				}),
		)

		let bootstrap: ReturnType<typeof useAppBootstrap> | null = null
		function Probe () {
			bootstrap = useAppBootstrap()
			return null
		}
		await act(async () => {
			renderers.push(
				create(
					React.createElement(
						AppBootstrapProvider,
						null,
						React.createElement(Probe),
					),
				),
			)
		})

		await act(async () => {
			await clearAllLocalAppData()
		})

		const staleProfile = {
			id: 'stale',
			name: 'Stale',
			isPrimary: true,
		} as ScheduleProfile
		resolveProfiles!([staleProfile])
		await flush()

		expect(bootstrap!.profiles).toEqual([])
	})

	it('G: repeated deletion stays consistent', async () => {
		let bootstrap: ReturnType<typeof useAppBootstrap> | null = null
		function Probe () {
			bootstrap = useAppBootstrap()
			return null
		}
		await act(async () => {
			renderers.push(
				create(
					React.createElement(
						AppBootstrapProvider,
						null,
						React.createElement(Probe),
					),
				),
			)
			await flush()
		})

		let first: Awaited<ReturnType<typeof clearAllLocalAppData>> | null = null
		await act(async () => {
			first = await clearAllLocalAppData()
		})
		const genAfterFirst = getLocalDataClearGeneration()
		let second: Awaited<ReturnType<typeof clearAllLocalAppData>> | null = null
		await act(async () => {
			second = await clearAllLocalAppData()
		})
		expect(first!.ok).toBe(true)
		expect(second!.ok).toBe(true)
		expect(getLocalDataClearGeneration()).toBeGreaterThan(genAfterFirst)
		expect(bootstrap!.profiles).toEqual([])
		expect(bootstrap!.salarySettings).toBeNull()
		expect(bootstrap!.notificationSettings).toBeNull()
	})
})
