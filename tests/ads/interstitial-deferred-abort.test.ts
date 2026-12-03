/**
 * P1-4 — Deferred interstitial must re-check live lifecycle before show().
 */

import { tryShowInterstitial } from '@/src/ads/interstitialController'
import {
	createAdsSessionState,
	enterProtectedFlow,
	setAppActive,
	setKeyboardVisible,
	setShareSheetActive,
} from '@/src/ads/adsSessionPolicy'
import { setActiveStoreIdForTests } from '@/src/config/active-store'
import { setAppVariantForTests } from '@/src/config/app-identity'
import {
	applyOptionalSdkPermissionsSync,
	resetOptionalSdkSyncForTests,
} from '@/src/privacy/optional-sdk-sync'

describe('P1-4 deferred interstitial abort', () => {
	beforeEach(() => {
		resetOptionalSdkSyncForTests()
		setAppVariantForTests('qa')
		setActiveStoreIdForTests('rustore')
		applyOptionalSdkPermissionsSync({
			adsAllowed: true,
			analyticsAllowed: false,
			yandexUserConsent: false,
		})
		process.env.EXPO_PUBLIC_QA_DEMO_ADS = '1'
	})

	afterEach(() => {
		setAppVariantForTests(null)
		setActiveStoreIdForTests(null)
		resetOptionalSdkSyncForTests()
		delete process.env.EXPO_PUBLIC_QA_DEMO_ADS
	})

	async function runWithLive (
		mutate: (live: ReturnType<typeof createAdsSessionState>) => ReturnType<typeof createAdsSessionState>,
	) {
		let live = createAdsSessionState({ isFirstLaunchSession: false })
		live = { ...live, interactionCount: 5 }
		const shown: string[] = []
		const result = await tryShowInterstitial(
			live,
			'schedule_share_return',
			{
				isDev: false,
				getCurrentState: () => live,
				onAfterLoad: () => {
					live = mutate(live)
				},
				showNative: async (unitId) => {
					shown.push(unitId)
				},
			},
		)
		return { result, shown, live }
	}

	it('A. aborts when protected editor opens during load', async () => {
		const { result, shown } = await runWithLive((s) => enterProtectedFlow(s))
		expect(result.result.shown).toBe(false)
		expect(String((result.result as { reason?: string }).reason)).toMatch(
			/protected|stale/,
		)
		expect(shown).toHaveLength(0)
	})

	it('B. aborts when app backgrounds during load', async () => {
		const { result, shown } = await runWithLive((s) => setAppActive(s, false))
		expect(result.result.shown).toBe(false)
		expect(shown).toHaveLength(0)
	})

	it('C. aborts when keyboard opens during load', async () => {
		const { result, shown } = await runWithLive((s) =>
			setKeyboardVisible(s, true),
		)
		expect(result.result.shown).toBe(false)
		expect(shown).toHaveLength(0)
	})

	it('D. aborts when Share flow becomes active', async () => {
		const { result, shown } = await runWithLive((s) =>
			setShareSheetActive(s, true),
		)
		expect(result.result.shown).toBe(false)
		expect(shown).toHaveLength(0)
	})

	it('E. aborts when consent is revoked via shouldAbort', async () => {
		let live = createAdsSessionState({ isFirstLaunchSession: false })
		live = { ...live, interactionCount: 5 }
		const result = await tryShowInterstitial(live, 'schedule_share_return', {
			isDev: false,
			getCurrentState: () => live,
			shouldAbort: () => true,
			showNative: async () => {
				throw new Error('should not show')
			},
		})
		expect(result.result.shown).toBe(false)
	})

	it('G. valid opportunity still shows normally', async () => {
		let live = createAdsSessionState({ isFirstLaunchSession: false })
		live = { ...live, interactionCount: 5 }
		const shown: string[] = []
		const result = await tryShowInterstitial(live, 'schedule_share_return', {
			isDev: false,
			getCurrentState: () => live,
			showNative: async (id) => {
				shown.push(id)
			},
		})
		expect(result.result.shown).toBe(true)
		expect(shown).toHaveLength(1)
		expect(result.state.interstitialCountThisSession).toBe(1)
	})

	it('H. new lifecycle flags survive async completion merge', async () => {
		let live = createAdsSessionState({ isFirstLaunchSession: false })
		live = { ...live, interactionCount: 5 }
		const result = await tryShowInterstitial(live, 'schedule_share_return', {
			isDev: false,
			getCurrentState: () => live,
			onAfterLoad: () => {
				live = enterProtectedFlow(live)
				live = setKeyboardVisible(live, true)
			},
			showNative: async () => {
				throw new Error('should not show')
			},
		})
		expect(result.result.shown).toBe(false)
		expect(result.state.protectedDepth).toBeGreaterThan(0)
		expect(result.state.isKeyboardVisible).toBe(true)
	})
})
