/**
 * P2 Phase 4.4 — wipe during consent restore leaves ready + pending UI state.
 * Forces production consent requirement so pending is meaningful.
 */

import React from 'react'
import { act, create, type ReactTestRenderer } from 'react-test-renderer'

import {
	PrivacyConsentProvider,
	usePrivacyConsent,
} from '@/src/privacy/consent-context'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import { resetLocalDataMutationGateForTests } from '@/src/privacy/local-data-mutation-gate'
import {
	setConsentReadBarrierForTests,
	writePersistedPrivacyConsent,
} from '@/src/privacy/consent-persistence'
import {
	getOptionalSdkPermissions,
	resetOptionalSdkSyncForTests,
} from '@/src/privacy/optional-sdk-sync'
import { setActiveStoreIdForTests } from '@/src/config/active-store'

jest.mock('@/src/storage', () => ({
	clearAllAppOwnedStorage: jest.fn(async () => undefined),
}))

jest.mock('expo-constants', () => ({
	expoConfig: {
		extra: {
			storeId: 'rustore',
			appVariant: 'production',
			appMetricaApiKey: '',
		},
	},
}))

jest.mock('@/src/notifications/NotificationService', () => ({
	cancelShiftReminderNotifications: jest.fn(async () => ({ ok: true })),
	configureNotificationHandling: jest.fn(),
}))

describe('consent wipe readiness (production requirement)', () => {
	let renderer: ReactTestRenderer | null = null

	beforeEach(() => {
		resetLocalDataMutationGateForTests()
		resetOptionalSdkSyncForTests()
		setConsentReadBarrierForTests(null)
		setActiveStoreIdForTests('rustore')
	})

	afterEach(async () => {
		setConsentReadBarrierForTests(null)
		if (renderer) {
			await act(async () => {
				renderer!.unmount()
			})
			renderer = null
		}
		resetLocalDataMutationGateForTests()
		setActiveStoreIdForTests(null)
	})

	it('wipe during restore → ready, pending, permissions denied', async () => {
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
			renderer = create(
				React.createElement(
					PrivacyConsentProvider,
					null,
					React.createElement(Probe),
				),
			)
		})
		await act(async () => {
			await Promise.resolve()
		})
		expect(release).not.toBeNull()
		expect(api!.requirement.requiresExplicitConsent).toBe(true)

		// Start wipe while restore is blocked, then release the read — all
		// inside one awaited act so ready/pending updates stay in scope.
		let wipe: Awaited<ReturnType<typeof clearAllLocalAppData>> | null = null
		await act(async () => {
			const wipePromise = clearAllLocalAppData()
			release!()
			wipe = await wipePromise
			await Promise.resolve()
		})

		expect(wipe!.ok).toBe(true)
		expect(api!.ready).toBe(true)
		expect(api!.pending).toBe(true)
		expect(api!.ads).toBeNull()
		expect(api!.analytics).toBeNull()
		expect(getOptionalSdkPermissions().adsAllowed).toBe(false)
		expect(getOptionalSdkPermissions().analyticsAllowed).toBe(false)
	})
})
