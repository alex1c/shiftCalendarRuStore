/**
 * Sticky banner slot pinned via Screen `footer` (outside ScrollView).
 * Safe-area padding keeps ads above the tab bar / system navigation.
 *
 * Load policy lives in `bannerFocusSession` (one load per focus / timed retry).
 * Bounded auto-retry after onAdFailedToLoad follows Yandex sticky-banner docs:
 * limited retries only — schedule 30s / 60s / 120s (adsMonetizationParams).
 * Successful banners keep SDK-managed refresh; we do not remount on success.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import {
	AppState,
	Dimensions,
	Keyboard,
	StyleSheet,
	View,
	type AppStateStatus,
	type StyleProp,
	type ViewStyle,
} from 'react-native'
import {
	useFocusEffect,
	useIsFocused,
} from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { trackEvent } from '@/src/analytics/analytics'
import { ANALYTICS_EVENTS } from '@/src/analytics/events'
import { getActiveStoreId } from '@/src/config/active-store'
import { spacing } from '@/src/theme'

import { getOptionalSdkPermissions } from '@/src/privacy/optional-sdk-sync'

import {
	areOptionalAdsEnabledForActiveStore,
	resolveBannerUnitId,
	type BannerPlacement,
} from './adsConfig'
import { createBannerFocusSession } from './bannerFocusSession'
import { createBannerImpressionGate } from './bannerImpressionGate'
import { createBannerRetryScheduler } from './bannerRetryScheduler'
import { useAds } from './AdsProvider'
import { loadYandexAds } from './yandexAdsNative'

type BannerAdSlotProps = {
	placement: BannerPlacement
	style?: StyleProp<ViewStyle>
	/**
	 * When true (default for tab screens), add only a small gap above the
	 * tab bar — the tab navigator already owns the bottom system inset.
	 * When false, add full bottom safe-area padding (non-tab surfaces).
	 */
	aboveTabBar?: boolean
}

function normalizeBannerErrorCategory (error: unknown): string {
	const text =
		typeof error === 'string'
			? error
			: error && typeof error === 'object' && 'description' in error
				? String((error as { description?: unknown }).description ?? '')
				: error instanceof Error
					? error.message
					: ''
	const msg = text.toLowerCase()
	if (msg.includes('no fill') || msg.includes('nofill') || msg.includes('no_fill')) {
		return 'no_fill'
	}
	if (msg.includes('network')) {
		return 'network'
	}
	if (msg.includes('timeout')) {
		return 'timeout'
	}
	if (msg) {
		return 'sdk_error'
	}
	return 'unknown'
}

export function BannerAdSlot ({
	placement,
	style,
	aboveTabBar = true,
}: BannerAdSlotProps) {
	const insets = useSafeAreaInsets()
	const isFocused = useIsFocused()
	const { ready, sdkAvailable } = useAds()
	const sessionRef = useRef(createBannerFocusSession())
	const retryRef = useRef(createBannerRetryScheduler())
	const impressionGateRef = useRef(createBannerImpressionGate())
	const [adSize, setAdSize] = useState<unknown>(null)
	const [failed, setFailed] = useState(false)
	const [loaded, setLoaded] = useState(false)
	const [requestKey, setRequestKey] = useState(0)
	// Bumped on focus entries and bounded timed retries that may start a load.
	const [focusEpoch, setFocusEpoch] = useState(0)
	const adsStillAllowed = areOptionalAdsEnabledForActiveStore()
	const unitId = adsStillAllowed ? resolveBannerUnitId(placement) : null
	const [keyboardOpen, setKeyboardOpen] = useState(false)
	const requestedKeyRef = useRef<number | null>(null)

	const cancelRetry = useCallback(() => {
		retryRef.current.cancel()
	}, [])

	const canServeAdsNow = useCallback((): boolean => {
		return (
			Boolean(unitId) &&
			areOptionalAdsEnabledForActiveStore() &&
			getOptionalSdkPermissions().adsAllowed &&
			ready &&
			sdkAvailable &&
			!sessionRef.current.isDisposed() &&
			sessionRef.current.isFocused() &&
			AppState.currentState === 'active'
		)
	}, [ready, sdkAvailable, unitId])

	const scheduleBoundedRetry = useCallback(() => {
		const store = getActiveStoreId()
		const result = retryRef.current.scheduleAfterFailure((attempt) => {
			if (!canServeAdsNow()) {
				return
			}
			const plan = sessionRef.current.prepareTimedRetry()
			if (!plan) {
				return
			}
			// Single banner_retry event at fire time (not when arming the timer).
			trackEvent(ANALYTICS_EVENTS.bannerRetry, {
				store,
				format: 'banner',
				placement,
				retry_attempt: attempt,
				outcome: 'retry',
			})
			impressionGateRef.current.reset()
			requestedKeyRef.current = null
			setFailed(false)
			setLoaded(false)
			setAdSize(null)
			setRequestKey(plan.requestKey)
			setFocusEpoch((value) => value + 1)
		})
		if (result.kind !== 'scheduled' && __DEV__) {
			console.log(
				`[AdsBanner] retry not scheduled kind=${result.kind} placement=${placement}`,
			)
		}
	}, [canServeAdsNow, placement])

	useEffect(() => {
		const show = Keyboard.addListener('keyboardDidShow', () => {
			setKeyboardOpen(true)
		})
		const hide = Keyboard.addListener('keyboardDidHide', () => {
			setKeyboardOpen(false)
		})
		return () => {
			show.remove()
			hide.remove()
		}
	}, [])

	// Cancel pending retries when the app leaves the foreground.
	useEffect(() => {
		const onAppState = (next: AppStateStatus) => {
			if (next !== 'active') {
				cancelRetry()
			}
		}
		const sub = AppState.addEventListener('change', onAppState)
		return () => {
			sub.remove()
		}
	}, [cancelRetry])

	// Empty deps: only real navigation focus / blur may drive focus-session retry.
	useFocusEffect(
		useCallback(() => {
			cancelRetry()
			retryRef.current.resetAttempts()
			const plan = sessionRef.current.onFocus()
			if (plan.retriedAfterBlur) {
				impressionGateRef.current.reset()
				requestedKeyRef.current = null
				setFailed(false)
				setLoaded(false)
				setAdSize(null)
				setRequestKey(plan.requestKey)
			}
			if (plan.shouldStartLoad) {
				// Synchronize with session.onFocus before the load effect runs.
				setFocusEpoch((value) => value + 1)
			}
			return () => {
				cancelRetry()
				sessionRef.current.onBlur()
			}
		}, [cancelRetry]),
	)

	// Dispose session + retry scheduler on unmount so late callbacks are ignored.
	useEffect(() => {
		const session = sessionRef.current
		const retry = retryRef.current
		return () => {
			retry.dispose()
			session.dispose()
		}
	}, [])

	// Lose eligibility → cancel timers and hide without layout thrash later.
	useEffect(() => {
		if (
			!unitId ||
			!getOptionalSdkPermissions().adsAllowed ||
			!areOptionalAdsEnabledForActiveStore()
		) {
			cancelRetry()
		}
	}, [cancelRetry, unitId, ready, sdkAvailable])

	useEffect(() => {
		let cancelled = false
		// Null unitId = store ads disabled / unconfigured / consent withdrawn.
		if (
			!ready ||
			!sdkAvailable ||
			focusEpoch === 0 ||
			!unitId ||
			!getOptionalSdkPermissions().adsAllowed
		) {
			return
		}
		const session = sessionRef.current
		if (!session.canStartLoad()) {
			return
		}
		const sdk = loadYandexAds()
		if (!sdk) {
			return
		}
		if (!session.markLoadStarted()) {
			return
		}

		const store = getActiveStoreId()
		const activeRequestKey = session.getRequestKey()
		if (requestedKeyRef.current !== activeRequestKey) {
			requestedKeyRef.current = activeRequestKey
			trackEvent(ANALYTICS_EVENTS.bannerRequested, {
				store,
				format: 'banner',
				placement,
				outcome: 'requested',
			})
		}

		// Sticky banners are full-bleed in Screen.footer (no horizontal pad).
		const width = Math.floor(Dimensions.get('window').width)
		void (async () => {
			try {
				const size = await sdk.BannerAdSize.stickySize(width)
				if (
					cancelled ||
					session.isDisposed() ||
					session.getRequestKey() !== activeRequestKey ||
					!getOptionalSdkPermissions().adsAllowed
				) {
					return
				}
				setAdSize(size)
			} catch (error) {
				if (__DEV__) {
					console.warn(
						`[AdsBanner] stickySize failed placement=${placement} unit=${unitId}`,
						error,
					)
				}
				if (
					cancelled ||
					session.isDisposed() ||
					session.getRequestKey() !== activeRequestKey
				) {
					return
				}
				session.markLoadFailed()
				setFailed(true)
				trackEvent(ANALYTICS_EVENTS.bannerLoadFailed, {
					store,
					format: 'banner',
					placement,
					error_category: normalizeBannerErrorCategory(error),
					outcome: 'sticky_size_failed',
				})
				scheduleBoundedRetry()
			}
		})()
		return () => {
			cancelled = true
		}
	}, [
		focusEpoch,
		placement,
		ready,
		requestKey,
		scheduleBoundedRetry,
		sdkAvailable,
		unitId,
	])

	// Ads must never block layout — render nothing until focused + sized.
	// Blurred tabs return null so one shared unit ID has one live BannerView.
	// Missing unitId keeps Google Play builds ad-free until units + consent land.
	// No empty reserved space when keyboard is open or ad unavailable.
	if (
		keyboardOpen ||
		!isFocused ||
		!ready ||
		!sdkAvailable ||
		failed ||
		!adSize ||
		!unitId ||
		!getOptionalSdkPermissions().adsAllowed
	) {
		return null
	}

	const sdk = loadYandexAds()
	if (!sdk) {
		return null
	}

	const BannerView = sdk.BannerView
	const bottomPad = aboveTabBar
		? spacing.sm
		: Math.max(insets.bottom, spacing.md) + spacing.sm
	const activeRequestKey = requestKey
	const store = getActiveStoreId()

	return (
		<View
			pointerEvents="box-none"
			style={[
				styles.wrap,
				{
					paddingBottom: bottomPad,
					paddingTop: spacing.xs,
				},
				style,
			]}
			accessibilityElementsHidden={!loaded}
			importantForAccessibility={
				loaded ? 'yes' : 'no-hide-descendants'
			}
		>
			{/*
			 * key forces a fresh native request after blur→focus or timed retry
			 * without leaving a dead failed instance. Successful loads keep the
			 * same key so SDK-managed refresh continues undisturbed.
			 */}
			<BannerView
				key={`${placement}-${unitId}-${requestKey}`}
				size={adSize}
				adRequest={{ adUnitId: unitId }}
				onAdLoaded={() => {
					const session = sessionRef.current
					if (
						session.isDisposed() ||
						session.getRequestKey() !== activeRequestKey
					) {
						return
					}
					if (__DEV__) {
						console.log(
							`[AdsBanner] loaded placement=${placement} unit=${unitId}`,
						)
					}
					cancelRetry()
					retryRef.current.resetAttempts()
					session.markLoadSucceeded()
					setLoaded(true)
					impressionGateRef.current.onLoaded(activeRequestKey)
					trackEvent(ANALYTICS_EVENTS.bannerLoaded, {
						store,
						format: 'banner',
						placement,
						outcome: 'loaded',
					})
				}}
				onAdFailedToLoad={(event) => {
					const session = sessionRef.current
					if (
						session.isDisposed() ||
						session.getRequestKey() !== activeRequestKey
					) {
						return
					}
					if (__DEV__) {
						console.warn(
							`[AdsBanner] failed placement=${placement} unit=${unitId}`,
							event,
						)
					}
					session.markLoadFailed()
					setFailed(true)
					setLoaded(false)
					const nativeError =
						event &&
						typeof event === 'object' &&
						'nativeEvent' in event
							? (event as { nativeEvent?: unknown }).nativeEvent
							: event
					trackEvent(ANALYTICS_EVENTS.bannerLoadFailed, {
						store,
						format: 'banner',
						placement,
						error_category: normalizeBannerErrorCategory(nativeError),
						outcome: 'failed',
					})
					scheduleBoundedRetry()
				}}
				onAdImpression={() => {
					const session = sessionRef.current
					if (
						session.isDisposed() ||
						session.getRequestKey() !== activeRequestKey
					) {
						return
					}
					if (!impressionGateRef.current.onImpression(activeRequestKey)) {
						return
					}
					trackEvent(ANALYTICS_EVENTS.bannerImpression, {
						store,
						format: 'banner',
						placement,
						outcome: 'impressed',
					})
				}}
				style={styles.banner}
			/>
		</View>
	)
}

const styles = StyleSheet.create({
	wrap: {
		width: '100%',
		alignItems: 'center',
		justifyContent: 'center',
		// Reserve a reasonable sticky-banner strip so layout does not collapse
		// to zero height while the native view mounts.
		minHeight: 50,
	},
	banner: {
		width: '100%',
		alignSelf: 'center',
	},
})
