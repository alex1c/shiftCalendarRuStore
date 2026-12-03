/**
 * Phase 9.8 P1 — AdsProvider must apply authoritative yandexUserConsent,
 * never equate adsAllowed with MobileAds.setUserConsent.
 *
 * Mounts real PrivacyConsentProvider + AdsProvider; mocks only the Yandex
 * native SDK boundary (and AsyncStorage / expo-constants as elsewhere).
 *
 * Fail-before (SHA 5914bcf): AdsProvider called setUserConsent(true) whenever
 * adsAllowed was true, overwriting personalization refusal while ads stayed
 * eligible under serve-after-refuse.
 */

import React, { useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { act, create, type ReactTestRenderer } from 'react-test-renderer'

import { AdsProvider, useAds } from '@/src/ads/AdsProvider'
import { setActiveStoreIdForTests } from '@/src/config/active-store'
import { setAppVariantForTests } from '@/src/config/app-identity'
import {
	PrivacyConsentProvider,
	usePrivacyConsent,
} from '@/src/privacy/consent-context'
import {
	clearPersistedPrivacyConsent,
	resetConsentWriteQueueForTests,
	writePersistedPrivacyConsent,
} from '@/src/privacy/consent-persistence'
import {
	getOptionalSdkPermissions,
	resetOptionalSdkSyncForTests,
} from '@/src/privacy/optional-sdk-sync'
import {
	getQaLastYandexUserConsentForTests,
	resetQaConsentDiagForTests,
	resetSdkConsentBridgeForTests,
} from '@/src/privacy/sdk-consent-bridge'
import { resetPlayCountrySessionForTests } from '@/src/privacy/play-country'
import { __resetYandexAdsCacheForTests } from '@/src/ads/yandexAdsNative'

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

/** Mutable probe slot — mirrors phase43 / wipe-readiness test pattern. */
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

async function flushMicrotasks (times: number = 5): Promise<void> {
	for (let i = 0; i < times; i += 1) {
		await act(async () => {
			await Promise.resolve()
		})
	}
}

function lastUserConsentArg (): boolean | undefined {
	const calls = yandexAds.MobileAds.setUserConsent.mock.calls
	if (calls.length === 0) {
		return undefined
	}
	return calls[calls.length - 1][0] as boolean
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

describe('Phase 9.8 AdsProvider authoritative Yandex consent', () => {
	let renderer: ReactTestRenderer | null = null
	const previousRegion = process.env.EXPO_PUBLIC_PRIVACY_REGION
	const previousDiag = process.env.EXPO_PUBLIC_QA_CONSENT_DIAG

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
		process.env.EXPO_PUBLIC_QA_CONSENT_DIAG = '1'
		process.env.EXPO_PUBLIC_PRIVACY_REGION = 'UNKNOWN'
		yandexAds.MobileAds.initialize.mockReset()
		yandexAds.MobileAds.initialize.mockImplementation(async () => undefined)
		yandexAds.MobileAds.setUserConsent.mockClear()
		yandexAds.MobileAds.setLocationConsent.mockClear()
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
		if (previousDiag === undefined) {
			delete process.env.EXPO_PUBLIC_QA_CONSENT_DIAG
		} else {
			process.env.EXPO_PUBLIC_QA_CONSENT_DIAG = previousDiag
		}
	})

	it('1 cold start with persisted denied → setUserConsent(false), ads eligible', async () => {
		await writePersistedPrivacyConsent({
			analytics: 'denied',
			ads: 'denied',
		})
		renderer = mountTree()
		await flushMicrotasks(12)

		expect(probeApis.consent!.ready).toBe(true)
		expect(getOptionalSdkPermissions().adsAllowed).toBe(true)
		expect(getOptionalSdkPermissions().yandexUserConsent).toBe(false)
		expect(lastUserConsentArg()).toBe(false)
		expect(yandexAds.MobileAds.setUserConsent).toHaveBeenCalledWith(false)
		// Advertising init remains eligible after personalization refuse.
		expect(probeApis.ads!.sdkAvailable).toBe(true)
		expect(yandexAds.MobileAds.initialize).toHaveBeenCalled()
	})

	it('2 first-run refusal → setUserConsent(false) before initialize', async () => {
		const callOrder: string[] = []
		yandexAds.MobileAds.setUserConsent.mockImplementation((v: boolean) => {
			callOrder.push(`setUserConsent:${v}`)
		})
		yandexAds.MobileAds.initialize.mockImplementation(async () => {
			callOrder.push('initialize')
		})

		renderer = mountTree()
		await flushMicrotasks(10)
		expect(probeApis.consent!.pending).toBe(true)

		await act(async () => {
			await probeApis.consent!.declineOptional()
		})
		await flushMicrotasks(12)

		expect(getOptionalSdkPermissions().yandexUserConsent).toBe(false)
		expect(getOptionalSdkPermissions().adsAllowed).toBe(true)
		expect(lastUserConsentArg()).toBe(false)

		const firstConsent = callOrder.findIndex((e) =>
			e.startsWith('setUserConsent:'),
		)
		const firstInit = callOrder.indexOf('initialize')
		expect(firstConsent).toBeGreaterThanOrEqual(0)
		expect(firstInit).toBeGreaterThan(firstConsent)
		expect(callOrder[firstConsent]).toBe('setUserConsent:false')
	})

	it('3 explicit grant → setUserConsent(true)', async () => {
		renderer = mountTree()
		await flushMicrotasks(10)

		await act(async () => {
			await probeApis.consent!.acceptAll()
		})
		await flushMicrotasks(12)

		expect(getOptionalSdkPermissions().yandexUserConsent).toBe(true)
		expect(getOptionalSdkPermissions().adsAllowed).toBe(true)
		expect(lastUserConsentArg()).toBe(true)
		expect(yandexAds.MobileAds.setUserConsent).toHaveBeenCalledWith(true)
	})

	it('4 withdrawal → setUserConsent(false) without stale true overwrite', async () => {
		renderer = mountTree()
		await flushMicrotasks(10)

		await act(async () => {
			await probeApis.consent!.acceptAll()
		})
		await flushMicrotasks(8)
		expect(lastUserConsentArg()).toBe(true)

		await act(async () => {
			await probeApis.consent!.withdrawOptional()
		})
		await flushMicrotasks(12)

		expect(getOptionalSdkPermissions().yandexUserConsent).toBe(false)
		expect(getOptionalSdkPermissions().adsAllowed).toBe(true)
		expect(lastUserConsentArg()).toBe(false)
		// No trailing true after the final false (stale overwrite regression).
		const calls = yandexAds.MobileAds.setUserConsent.mock.calls.map(
			(c) => c[0] as boolean,
		)
		const lastTrue = calls.lastIndexOf(true)
		const lastFalse = calls.lastIndexOf(false)
		expect(lastFalse).toBeGreaterThan(lastTrue)
	})

	it('5 analytics disabled keeps advertising independent', async () => {
		renderer = mountTree()
		await flushMicrotasks(10)

		await act(async () => {
			await probeApis.consent!.savePurposes({
				analytics: 'denied',
				ads: 'granted',
			})
		})
		await flushMicrotasks(12)

		expect(getOptionalSdkPermissions().analyticsAllowed).toBe(false)
		expect(getOptionalSdkPermissions().adsAllowed).toBe(true)
		expect(probeApis.ads!.sdkAvailable).toBe(true)
	})

	it('6 rapid consent changes during async initialize', async () => {
		let releaseInit: (() => void) | null = null
		yandexAds.MobileAds.initialize.mockImplementation(
			() =>
				new Promise<void>((resolve) => {
					releaseInit = resolve
				}),
		)

		renderer = mountTree()
		await flushMicrotasks(10)

		await act(async () => {
			await probeApis.consent!.acceptAll()
		})
		await flushMicrotasks(6)
		expect(releaseInit).not.toBeNull()

		await act(async () => {
			await probeApis.consent!.withdrawOptional()
		})
		await flushMicrotasks(4)

		await act(async () => {
			releaseInit!()
			await Promise.resolve()
		})
		await flushMicrotasks(12)

		expect(getOptionalSdkPermissions().yandexUserConsent).toBe(false)
		expect(lastUserConsentArg()).toBe(false)
		expect(getQaLastYandexUserConsentForTests()).toBe(false)
	})

	it('7 app restart with persisted refusal', async () => {
		await writePersistedPrivacyConsent({
			analytics: 'denied',
			ads: 'denied',
		})
		renderer = mountTree()
		await flushMicrotasks(12)
		expect(lastUserConsentArg()).toBe(false)
		await act(async () => {
			renderer!.unmount()
		})
		renderer = null

		resetSdkConsentBridgeForTests()
		yandexAds.MobileAds.setUserConsent.mockClear()
		__resetYandexAdsCacheForTests()

		renderer = mountTree()
		await flushMicrotasks(12)
		expect(getOptionalSdkPermissions().yandexUserConsent).toBe(false)
		expect(getOptionalSdkPermissions().adsAllowed).toBe(true)
		expect(lastUserConsentArg()).toBe(false)
	})

	it('8a STANDARD regional policy: notice ack → setUserConsent(true)', async () => {
		process.env.EXPO_PUBLIC_PRIVACY_REGION = 'RU'
		setActiveStoreIdForTests('rustore')
		renderer = mountTree()
		await flushMicrotasks(10)

		await act(async () => {
			await probeApis.consent!.acceptAll()
		})
		await flushMicrotasks(12)

		expect(probeApis.consent!.requirement.regional.effectiveMode).toBe(
			'STANDARD_AD_SUPPORTED',
		)
		expect(getOptionalSdkPermissions().yandexUserConsent).toBe(true)
		expect(lastUserConsentArg()).toBe(true)
	})

	it('8b UNKNOWN regional policy: refusal ≠ personalization consent', async () => {
		process.env.EXPO_PUBLIC_PRIVACY_REGION = 'UNKNOWN'
		setActiveStoreIdForTests('googleplay')
		renderer = mountTree()
		await flushMicrotasks(10)

		await act(async () => {
			await probeApis.consent!.declineOptional()
		})
		await flushMicrotasks(12)

		expect(probeApis.consent!.requirement.regional.effectiveMode).toBe(
			'AVAILABILITY_FIRST',
		)
		expect(getOptionalSdkPermissions().adsAllowed).toBe(true)
		expect(getOptionalSdkPermissions().yandexUserConsent).toBe(false)
		expect(lastUserConsentArg()).toBe(false)
		// P1 fail-before: adsAllowed alone must never imply granted.
		expect(getOptionalSdkPermissions().adsAllowed).not.toBe(
			getOptionalSdkPermissions().yandexUserConsent,
		)
	})
})
