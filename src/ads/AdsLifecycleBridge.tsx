/**
 * Sync ads session flags with bootstrap / navigation lifecycle.
 * Arms launch-threshold interstitial at a safe post-main transition.
 */

import { useEffect, useRef } from 'react'

import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import { usePrivacyConsentOptional } from '@/src/privacy'

import { useAds } from './AdsProvider'

/**
 * Keeps onboarding + first-main flags aligned with persisted schedule state.
 * Must render under AdsProvider and AppBootstrapProvider.
 */
export function AdsLifecycleBridge () {
	const { schedule, ready } = useAppBootstrap()
	const {
		setOnboarding,
		markMainReached,
		requestInterstitial,
		session,
	} = useAds()
	const consent = usePrivacyConsentOptional()
	const launchAttempted = useRef(false)

	useEffect(() => {
		if (!ready) {
			return
		}
		const onboarding = schedule == null
		setOnboarding(onboarding)
		if (!onboarding) {
			void markMainReached()
		}
	}, [markMainReached, ready, schedule, setOnboarding])

	// One safe attempt per session when cold-launch threshold armed.
	useEffect(() => {
		if (!ready || schedule == null) {
			return
		}
		if (!session.pendingLaunchOpportunity || launchAttempted.current) {
			return
		}
		if (session.isFirstLaunchSession || session.isOnboardingActive) {
			return
		}
		if (consent && (!consent.ready || !consent.adsAllowed)) {
			return
		}
		if (session.protectedDepth > 0 || !session.isAppActive) {
			return
		}
		launchAttempted.current = true
		const timer = setTimeout(() => {
			void requestInterstitial('launch_threshold')
		}, 800)
		return () => {
			clearTimeout(timer)
		}
	}, [
		consent,
		ready,
		requestInterstitial,
		schedule,
		session.isAppActive,
		session.isFirstLaunchSession,
		session.isOnboardingActive,
		session.pendingLaunchOpportunity,
		session.protectedDepth,
	])

	return null
}
