/**
 * Phase 9.8.1 P1 — stale AdsProvider initialize must not mutate sdkAvailable.
 *
 * Fail-before (292491c AdsProvider ~237): when grant starts init A and
 * withdrawal starts init B (ads still allowed), B sets sdkAvailable=true then
 * stale A completed with stillAllowed=false and incorrectly set
 * sdkAvailable=false.
 *
 * Mounts real PrivacyConsentProvider + AdsProvider; mocks only Yandex SDK.
 */

import React, { useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { act, create, type ReactTestRenderer } from 'react-test-renderer'

import { AdsProvider, useAds } from '@/src/ads/AdsProvider'
import { __resetYandexAdsCacheForTests } from '@/src/ads/yandexAdsNative'
import { setActiveStoreIdForTests } from '@/src/config/active-store'
import { setAppVariantForTests } from '@/src/config/app-identity'
import {
	PrivacyConsentProvider,
	usePrivacyConsent,
} from '@/src/privacy/consent-context'
import {
	clearPersistedPrivacyConsent,
	resetConsentWriteQueueForTests,
} from '@/src/privacy/consent-persistence'
import {
	getOptionalSdkPermissions,
	resetOptionalSdkSyncForTests,
} from '@/src/privacy/optional-sdk-sync'
import { resetPlayCountrySessionForTests } from '@/src/privacy/play-country'
import {
	resetQaConsentDiagForTests,
	resetSdkConsentBridgeForTests,
} from '@/src/privacy/sdk-consent-bridge'

// eslint-disable-next-line @typescript-eslint/no-require-imports
const yandexAds = require('yandex-mobile-ads') as {
	MobileAds: {
		initialize: jest.Mock
		setUserConsent: jest.Mock
		setLocationConsent: jest.Mock
		enableLogging: jest.Mock
		enableDebugErrorIndicator: jest.Mock
	}
}

jest.mock('expo-constants', () => ({
	expoConfig: {
		extra: {
			storeId: 'googleplay',
			appVariant: 'production',
			appMetricaApiKey: '',
		},
	},
}))

type ProbeApis = {
	consent: ReturnType<typeof usePrivacyConsent> | null
	ads: ReturnType<typeof useAds> | null
}

let probeApis: ProbeApis = { consent: null, ads: null }

function Probe () {
	const consent = usePrivacyConsent()
	const ads = useAds()
	useEffect(() => {
		probeApis.consent = consent
		probeApis.ads = ads
	})
	return null
}

async function flushMicrotasks (times: number = 8): Promise<void> {
	for (let i = 0; i < times; i += 1) {
		await act(async () => {
			await Promise.resolve()
		})
	}
}

function mountTree (): ReactTestRenderer {
	probeApis = { consent: null, ads: null }
	let renderer!: ReactTestRenderer
	act(() => {
		renderer = create(
			React.createElement(
				PrivacyConsentProvider,
				null,
				React.createElement(
					AdsProvider,
					null,
					React.createElement(Probe),
				),
			),
		)
	})
	return renderer
}

type Deferred = {
	promise: Promise<void>
	resolve: () => void
	reject: (err?: Error) => void
}

function createDeferred (): Deferred {
	let resolve!: () => void
	let reject!: (err?: Error) => void
	const promise = new Promise<void>((res, rej) => {
		resolve = res
		reject = rej
	})
	return { promise, resolve, reject }
}

describe('Phase 9.8.1 AdsProvider init generation races', () => {
	let renderer: ReactTestRenderer | null = null
	const previousRegion = process.env.EXPO_PUBLIC_PRIVACY_REGION

	beforeEach(async () => {
		resetConsentWriteQueueForTests()
		resetOptionalSdkSyncForTests()
		resetSdkConsentBridgeForTests()
		resetQaConsentDiagForTests()
		resetPlayCountrySessionForTests()
		__resetYandexAdsCacheForTests()
		await clearPersistedPrivacyConsent()
		await AsyncStorage.clear()
		setActiveStoreIdForTests('googleplay')
		setAppVariantForTests('qa')
		process.env.EXPO_PUBLIC_PRIVACY_REGION = 'UNKNOWN'
		yandexAds.MobileAds.initialize.mockReset()
		yandexAds.MobileAds.setUserConsent.mockClear()
	})

	afterEach(async () => {
		if (renderer) {
			await act(async () => {
				renderer!.unmount()
			})
			renderer = null
		}
		setActiveStoreIdForTests(null)
		setAppVariantForTests(null)
		resetOptionalSdkSyncForTests()
		resetSdkConsentBridgeForTests()
		resetPlayCountrySessionForTests()
		__resetYandexAdsCacheForTests()
		if (previousRegion === undefined) {
			delete process.env.EXPO_PUBLIC_PRIVACY_REGION
		} else {
			process.env.EXPO_PUBLIC_PRIVACY_REGION = previousRegion
		}
	})

	async function grantThenHoldInits (): Promise<{
		deferreds: Deferred[]
	}> {
		const deferreds: Deferred[] = []
		yandexAds.MobileAds.initialize.mockImplementation(() => {
			const d = createDeferred()
			deferreds.push(d)
			return d.promise
		})
		renderer = mountTree()
		await flushMicrotasks(10)
		await act(async () => {
			await probeApis.consent!.acceptAll()
		})
		await flushMicrotasks(8)
		expect(deferreds.length).toBeGreaterThanOrEqual(1)
		return { deferreds }
	}

	it('Codex reproduction: B completes before stale A — sdkAvailable stays true', async () => {
		const { deferreds } = await grantThenHoldInits()
		const initA = deferreds[deferreds.length - 1]

		await act(async () => {
			await probeApis.consent!.withdrawOptional()
		})
		await flushMicrotasks(8)
		expect(deferreds.length).toBeGreaterThanOrEqual(2)
		const initB = deferreds[deferreds.length - 1]
		expect(initB).not.toBe(initA)

		// B wins first.
		await act(async () => {
			initB.resolve()
			await Promise.resolve()
		})
		await flushMicrotasks(10)
		expect(getOptionalSdkPermissions().adsAllowed).toBe(true)
		expect(getOptionalSdkPermissions().yandexUserConsent).toBe(false)
		expect(probeApis.ads!.sdkAvailable).toBe(true)

		// Stale A must not flip availability back to false.
		await act(async () => {
			initA.resolve()
			await Promise.resolve()
		})
		await flushMicrotasks(10)
		expect(getOptionalSdkPermissions().adsAllowed).toBe(true)
		expect(getOptionalSdkPermissions().yandexUserConsent).toBe(false)
		expect(probeApis.ads!.sdkAvailable).toBe(true)
	})

	it('A completes before B — final state follows B', async () => {
		const { deferreds } = await grantThenHoldInits()
		const initA = deferreds[deferreds.length - 1]

		await act(async () => {
			await probeApis.consent!.withdrawOptional()
		})
		await flushMicrotasks(8)
		const initB = deferreds[deferreds.length - 1]

		await act(async () => {
			initA.resolve()
			await Promise.resolve()
		})
		await flushMicrotasks(8)
		// A is stale relative to withdrawal generation — must not commit.
		// B still pending; availability may be false until B completes.
		await act(async () => {
			initB.resolve()
			await Promise.resolve()
		})
		await flushMicrotasks(10)
		expect(getOptionalSdkPermissions().adsAllowed).toBe(true)
		expect(getOptionalSdkPermissions().yandexUserConsent).toBe(false)
		expect(probeApis.ads!.sdkAvailable).toBe(true)
	})

	it('stale A rejects after successful B — availability unchanged', async () => {
		const { deferreds } = await grantThenHoldInits()
		const initA = deferreds[deferreds.length - 1]

		await act(async () => {
			await probeApis.consent!.withdrawOptional()
		})
		await flushMicrotasks(8)
		const initB = deferreds[deferreds.length - 1]

		await act(async () => {
			initB.resolve()
			await Promise.resolve()
		})
		await flushMicrotasks(10)
		expect(probeApis.ads!.sdkAvailable).toBe(true)

		await act(async () => {
			initA.reject(new Error('stale init A failed'))
			await Promise.resolve()
		})
		await flushMicrotasks(10)
		expect(probeApis.ads!.sdkAvailable).toBe(true)
		expect(getOptionalSdkPermissions().yandexUserConsent).toBe(false)
	})

	it('current initialization genuinely fails → sdkAvailable false', async () => {
		yandexAds.MobileAds.initialize.mockImplementation(async () => {
			throw new Error('initialize failed')
		})
		renderer = mountTree()
		await flushMicrotasks(10)
		await act(async () => {
			await probeApis.consent!.acceptAll()
		})
		await flushMicrotasks(12)
		expect(probeApis.ads!.sdkAvailable).toBe(false)
		expect(getOptionalSdkPermissions().adsAllowed).toBe(true)
	})

	it('withdrawal during initialization keeps ads eligible after B', async () => {
		const { deferreds } = await grantThenHoldInits()
		await act(async () => {
			await probeApis.consent!.withdrawOptional()
		})
		await flushMicrotasks(8)
		const initB = deferreds[deferreds.length - 1]
		await act(async () => {
			initB.resolve()
			await Promise.resolve()
		})
		await flushMicrotasks(10)
		expect(getOptionalSdkPermissions().adsAllowed).toBe(true)
		expect(getOptionalSdkPermissions().yandexUserConsent).toBe(false)
		expect(probeApis.ads!.sdkAvailable).toBe(true)
	})

	it('provider unmount during initialization does not throw or commit', async () => {
		const deferred = createDeferred()
		yandexAds.MobileAds.initialize.mockImplementation(() => deferred.promise)
		renderer = mountTree()
		await flushMicrotasks(10)
		await act(async () => {
			await probeApis.consent!.acceptAll()
		})
		await flushMicrotasks(6)

		await act(async () => {
			renderer!.unmount()
			renderer = null
		})
		await act(async () => {
			deferred.resolve()
			await Promise.resolve()
		})
		await flushMicrotasks(6)
		// No throw; probe unmounted — nothing further to assert on probeApis.
		expect(true).toBe(true)
	})
})
