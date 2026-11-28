/**
 * Phase 4.3 — coordinated reset behavioral regressions.
 * Production providers + real rescheduler; platform boundaries delayed.
 */

import React from 'react'
import { act, create, type ReactTestRenderer } from 'react-test-renderer'
import AsyncStorage from '@react-native-async-storage/async-storage'

import {
	AppBootstrapProvider,
	useAppBootstrap,
} from '@/src/features/bootstrap/AppBootstrap'
import {
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	defaultNotificationSettings,
	defaultSalarySettings,
	DEFAULT_SHIFT_TYPES,
	requireSchedulePreset,
	withSalaryCurrency,
	type NotificationSettings,
	type SalarySettings,
} from '@/src/domain'
import { I18nProvider, useI18n } from '@/src/i18n'
import {
	readUiPreferences,
	setUiPreferencesWriteBarrierForTests,
	UI_PREFERENCES_STORAGE_KEY,
} from '@/src/i18n/preferences'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import {
	getLocalDataClearGeneration,
	resetLocalDataMutationGateForTests,
} from '@/src/privacy/local-data-mutation-gate'
import {
	PrivacyConsentProvider,
	usePrivacyConsent,
} from '@/src/privacy/consent-context'
import {
	setConsentReadBarrierForTests,
	setConsentWriteBarrierForTests,
	writePersistedPrivacyConsent,
} from '@/src/privacy/consent-persistence'
import {
	getOptionalSdkPermissions,
	resetOptionalSdkSyncForTests,
} from '@/src/privacy/optional-sdk-sync'
import {
	rescheduleShiftNotifications,
	resetRescheduleChainForTests,
} from '@/src/notifications/reschedule'
import * as NotificationService from '@/src/notifications/NotificationService'
import * as ExpoNotifications from 'expo-notifications'
import {
	getNotificationSettings,
	getProfiles,
	getSalarySettings,
	saveNotificationSettings,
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

async function waitFor (
	predicate: () => boolean,
	attempts = 40,
): Promise<void> {
	for (let i = 0; i < attempts; i += 1) {
		if (predicate()) {
			return
		}
		await act(async () => {
			await Promise.resolve()
		})
	}
}

/** Wipe while React providers may update — always await act. */
async function wipeLocalData () {
	let result: Awaited<ReturnType<typeof clearAllLocalAppData>> | null = null
	await act(async () => {
		result = await clearAllLocalAppData()
	})
	return result!
}

describe('Phase 4.3 reset coordination', () => {
	const renderers: ReactTestRenderer[] = []

	beforeEach(async () => {
		resetLocalDataMutationGateForTests()
		resetRescheduleChainForTests()
		resetOptionalSdkSyncForTests()
		setUiPreferencesWriteBarrierForTests(null)
		setConsentReadBarrierForTests(null)
		setConsentWriteBarrierForTests(null)
		await AsyncStorage.clear()
		jest.mocked(getProfiles).mockResolvedValue([])
		jest.mocked(getSalarySettings).mockResolvedValue(null)
		jest.mocked(getNotificationSettings).mockResolvedValue(null)
		jest.clearAllMocks()
	})

	afterEach(async () => {
		setUiPreferencesWriteBarrierForTests(null)
		setConsentReadBarrierForTests(null)
		setConsentWriteBarrierForTests(null)
		while (renderers.length > 0) {
			const renderer = renderers.pop()!
			await act(async () => {
				renderer.unmount()
			})
		}
		resetLocalDataMutationGateForTests()
		resetRescheduleChainForTests()
		jest.restoreAllMocks()
	})

	it('A: delayed preference write cannot survive deletion', async () => {
		let release: (() => void) | null = null
		setUiPreferencesWriteBarrierForTests(
			() =>
				new Promise<void>((resolve) => {
					release = resolve
				}),
		)

		let api: ReturnType<typeof useI18n> | null = null
		function Probe () {
			api = useI18n()
			return null
		}
		await act(async () => {
			renderers.push(
				create(
					React.createElement(
						I18nProvider,
						null,
						React.createElement(Probe),
					),
				),
			)
			await flush()
		})

		let prefDone: Promise<void> | null = null
		await act(async () => {
			prefDone = api!.setLocalePreference('id')
		})
		await Promise.resolve()
		expect(release).not.toBeNull()

		const wipePromise = wipeLocalData()
		release!()
		await prefDone!
		const wipe = await wipePromise

		expect(wipe.ok).toBe(true)
		expect(await AsyncStorage.getItem(UI_PREFERENCES_STORAGE_KEY)).toBeNull()
		expect((await readUiPreferences()).locale).toBe('system')
	})

	it('B: delayed consent restore cannot re-enable SDK permissions', async () => {
		await writePersistedPrivacyConsent({
			analytics: 'granted',
			ads: 'granted',
		})
		let release: (() => void) | null = null
		setConsentReadBarrierForTests(
			() =>
				new Promise<void>((resolve) => {
					release = resolve
				}),
		)

		let api: ReturnType<typeof usePrivacyConsent> | null = null
		function Probe () {
			api = usePrivacyConsent()
			return null
		}
		await act(async () => {
			renderers.push(
				create(
					React.createElement(
						PrivacyConsentProvider,
						null,
						React.createElement(Probe),
					),
				),
			)
		})
		await act(async () => {
			await Promise.resolve()
		})
		expect(release).not.toBeNull()

		// Wipe while restore is blocked; release inside the same awaited act.
		let wipe: Awaited<ReturnType<typeof clearAllLocalAppData>> | null = null
		await act(async () => {
			const wipePromise = clearAllLocalAppData()
			release!()
			wipe = await wipePromise
		})
		await flush()

		expect(wipe!.ok).toBe(true)
		const gates = getOptionalSdkPermissions()
		expect(gates.adsAllowed).toBe(false)
		expect(gates.analyticsAllowed).toBe(false)
		expect(api!.ads).toBeNull()
		expect(api!.analytics).toBeNull()
		// P2: wipe during restore must leave consent ready without restart.
		expect(api!.ready).toBe(true)
		if (api!.requirement.requiresExplicitConsent) {
			expect(api!.pending).toBe(true)
		}
	})

	it('C: delayed consent persistence cannot restore deleted consent', async () => {
		let release: (() => void) | null = null
		setConsentWriteBarrierForTests(
			() =>
				new Promise<void>((resolve) => {
					release = resolve
				}),
		)

		let api: ReturnType<typeof usePrivacyConsent> | null = null
		function Probe () {
			api = usePrivacyConsent()
			return null
		}
		await act(async () => {
			renderers.push(
				create(
					React.createElement(
						PrivacyConsentProvider,
						null,
						React.createElement(Probe),
					),
				),
			)
			await flush()
		})
		await waitFor(() => api != null && api.ready)

		let saveDone: Promise<void> | null = null
		await act(async () => {
			saveDone = api!.savePurposes({
				analytics: 'granted',
				ads: 'granted',
			})
		})
		await waitFor(() => release != null)

		const wipePromise = wipeLocalData()
		release!()
		await saveDone!
		const wipe = await wipePromise
		expect(wipe.ok).toBe(true)
		expect(api!.ready).toBe(true)

		const keys = await AsyncStorage.getAllKeys()
		const consentKeys = keys.filter(
			(key) =>
				key.includes('privacy-consent') || key.includes('consent'),
		)
		for (const key of consentKeys) {
			const body = await AsyncStorage.getItem(key)
			if (body) {
				expect(body).not.toMatch(/"analytics":"granted"/)
			}
		}
	})

	it('D: paused production reschedule must not schedule after deletion', async () => {
		let release: ((status: 'granted') => void) | null = null
		jest
			.spyOn(NotificationService, 'getNotificationPermissionStatus')
			.mockImplementation(
				() =>
					new Promise((resolve) => {
						release = resolve
					}),
			)
		const scheduleSpy = jest
			.spyOn(NotificationService, 'scheduleShiftReminderPlan')
			.mockResolvedValue(undefined)
		jest
			.spyOn(NotificationService, 'cancelShiftReminderNotifications')
			.mockResolvedValue({ ok: true })

		const schedule = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('2-2'),
			startDate: '2026-11-01',
			shiftTypes: DEFAULT_SHIFT_TYPES,
		})
		const profile = buildScheduleProfile({
			name: 'Alex',
			schedule,
			accent: 'blue',
			isPrimary: true,
		})
		const settings = {
			...defaultNotificationSettings(),
			enabled: true,
			offsetsMinutes: [60],
		}

		const reschedulePromise = rescheduleShiftNotifications({
			profiles: [profile],
			settings,
			now: new Date('2026-11-02T08:00:00'),
		})
		await waitFor(() => release != null)

		// Start wipe without awaiting — it drains the paused reschedule.
		const wipePromise = wipeLocalData()
		release!('granted')
		const wipe = await wipePromise
		await reschedulePromise

		expect(wipe.ok).toBe(true)
		expect(scheduleSpy).not.toHaveBeenCalled()
	})

	it('E: mid-loop native scheduling is aborted and cancelled', async () => {
		const scheduled: string[] = []
		let releaseSecond: (() => void) | null = null
		let scheduleCalls = 0
		jest
			.spyOn(NotificationService, 'getNotificationPermissionStatus')
			.mockResolvedValue('granted')
		jest
			.spyOn(NotificationService, 'cancelShiftReminderNotifications')
			.mockResolvedValue({ ok: true })
		jest
			.spyOn(NotificationService, 'ensureShiftReminderChannel')
			.mockResolvedValue(undefined)
		const scheduleNative = jest
			.spyOn(ExpoNotifications, 'scheduleNotificationAsync')
			.mockImplementation(async (request: { identifier?: string }) => {
				scheduleCalls += 1
				scheduled.push(String(request.identifier ?? scheduleCalls))
				if (scheduleCalls === 1) {
					await new Promise<void>((resolve) => {
						releaseSecond = resolve
					})
				}
				return String(request.identifier ?? scheduleCalls)
			})

		const schedule = createWorkScheduleFromPreset({
			preset: requireSchedulePreset('2-2'),
			startDate: '2026-11-01',
			shiftTypes: DEFAULT_SHIFT_TYPES,
		})
		const profile = buildScheduleProfile({
			name: 'Alex',
			schedule,
			accent: 'blue',
			isPrimary: true,
		})
		const settings = {
			...defaultNotificationSettings(),
			enabled: true,
			offsetsMinutes: [60],
		}

		const reschedulePromise = rescheduleShiftNotifications({
			profiles: [profile],
			settings,
			now: new Date('2026-11-02T08:00:00'),
		})

		// Wait until first native schedule is paused.
		for (let i = 0; i < 20 && !releaseSecond; i += 1) {
			await Promise.resolve()
		}
		expect(releaseSecond).not.toBeNull()

		const wipePromise = wipeLocalData()
		releaseSecond!()
		await reschedulePromise
		const wipe = await wipePromise

		expect(wipe.ok).toBe(true)
		expect(
			jest.mocked(NotificationService.cancelShiftReminderNotifications),
		).toHaveBeenCalled()
		expect(scheduleNative.mock.calls.length).toBeLessThan(30)
	})

	it('F: delayed notification settings save still cannot restore (retained)', async () => {
		let resolveSave: (() => void) | null = null
		jest.mocked(saveNotificationSettings).mockImplementation(
			() =>
				new Promise<void>((resolve) => {
					resolveSave = resolve
				}),
		)
		jest
			.spyOn(NotificationService, 'cancelShiftReminderNotifications')
			.mockResolvedValue({ ok: true })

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
		await waitFor(() => bootstrap?.ready === true)

		const nextSettings: NotificationSettings = {
			...defaultNotificationSettings(),
			enabled: true,
			offsetsMinutes: [60],
		}
		let persistDone: Promise<void> | null = null
		await act(async () => {
			persistDone = bootstrap!.persistNotificationSettings(nextSettings)
		})
		await waitFor(() => resolveSave != null)

		const wipePromise = wipeLocalData()
		resolveSave!()
		await persistDone!
		const wipe = await wipePromise

		expect(wipe.ok).toBe(true)
		expect(bootstrap!.notificationSettings).toBeNull()
	})

	it('G: wipe failure releases the gate', async () => {
		jest
			.spyOn(NotificationService, 'cancelShiftReminderNotifications')
			.mockResolvedValue({ ok: false, error: 'cancel_failed' })

		const wipe = await wipeLocalData()
		expect(wipe.ok).toBe(false)
		expect(wipe.cancelledNotifications).toBe(false)

		setUiPreferencesWriteBarrierForTests(null)
		let api: ReturnType<typeof useI18n> | null = null
		function Probe () {
			api = useI18n()
			return null
		}
		await act(async () => {
			renderers.push(
				create(
					React.createElement(
						I18nProvider,
						null,
						React.createElement(Probe),
					),
				),
			)
		})
		await waitFor(() => api != null)
		await act(async () => {
			await api!.setLocalePreference('en')
		})
		expect(api!.preference).toBe('en')
	})

	it('H: providers are empty after deletion', async () => {
		jest
			.spyOn(NotificationService, 'cancelShiftReminderNotifications')
			.mockResolvedValue({ ok: true })

		let bootstrap: ReturnType<typeof useAppBootstrap> | null = null
		let i18n: ReturnType<typeof useI18n> | null = null
		let consent: ReturnType<typeof usePrivacyConsent> | null = null
		function Probe () {
			bootstrap = useAppBootstrap()
			i18n = useI18n()
			consent = usePrivacyConsent()
			return null
		}
		await act(async () => {
			renderers.push(
				create(
					React.createElement(
						PrivacyConsentProvider,
						null,
						React.createElement(
							I18nProvider,
							null,
							React.createElement(
								AppBootstrapProvider,
								null,
								React.createElement(Probe),
							),
						),
					),
				),
			)
		})
		await waitFor(() => bootstrap?.ready === true && i18n != null)

		await wipeLocalData()
		await flush()

		expect(bootstrap!.profiles).toEqual([])
		expect(bootstrap!.salarySettings).toBeNull()
		expect(bootstrap!.notificationSettings).toBeNull()
		expect(i18n!.preference).toBe('system')
		expect(consent!.ads).toBeNull()
		expect(consent!.ready).toBe(true)
		if (consent!.requirement.requiresExplicitConsent) {
			expect(consent!.pending).toBe(true)
		}
		expect(getOptionalSdkPermissions().adsAllowed).toBe(false)

		await act(async () => {
			await i18n!.setLocalePreference('id')
		})
		expect(bootstrap!.profiles).toEqual([])
	})

	it('I: normal persist works after successful wipe', async () => {
		jest
			.spyOn(NotificationService, 'cancelShiftReminderNotifications')
			.mockResolvedValue({ ok: true })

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
		await waitFor(() => bootstrap?.ready === true)

		await wipeLocalData()

		jest.mocked(saveNotificationSettings).mockResolvedValue(undefined)
		const salary: SalarySettings = withSalaryCurrency(
			{ ...defaultSalarySettings(), enabled: true, hourlyRateMinor: 100 },
			'RUB',
		)
		await act(async () => {
			await bootstrap!.persistSalarySettings(salary)
		})
		expect(bootstrap!.salarySettings?.hourlyRateMinor).toBe(100)
		expect(getLocalDataClearGeneration()).toBeGreaterThan(0)
	})
})
