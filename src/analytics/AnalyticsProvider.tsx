/**
 * Analytics provider — activates AppMetrica only when store + consent allow it.
 * Location tracking is always disabled (ZERO LOCATION).
 */

import { useEffect, type ReactNode } from 'react'

import { getActiveStoreConfig } from '@/src/config/active-store'
import {
	getOptionalSdkPermissions,
	subscribeOptionalSdkPermissions,
} from '@/src/privacy/optional-sdk-sync'

import {
	activateAnalytics,
	setAnalyticsDataSendingEnabled,
	setAnalyticsLocationTracking,
	trackEvent,
} from './analytics'
import { ANALYTICS_EVENTS } from './events'

type AnalyticsProviderProps = {
	children: ReactNode
}

export function AnalyticsProvider ({ children }: AnalyticsProviderProps) {
	useEffect(() => {
		// Hard deny location tracking regardless of consent.
		setAnalyticsLocationTracking(false)

		const apply = (analyticsAllowed: boolean) => {
			const storeAllows =
				getActiveStoreConfig().optionalAnalyticsEnabled
			const allowed = storeAllows && analyticsAllowed
			if (!allowed) {
				setAnalyticsDataSendingEnabled(false)
				setAnalyticsLocationTracking(false)
				return
			}
			const activated = activateAnalytics({ locationTracking: false })
			// Recheck after activate — withdrawal may have raced the call.
			if (
				!getOptionalSdkPermissions().analyticsAllowed ||
				!activated.ok
			) {
				setAnalyticsDataSendingEnabled(false)
				return
			}
			setAnalyticsLocationTracking(false)
			setAnalyticsDataSendingEnabled(true)
			trackEvent(ANALYTICS_EVENTS.appOpen)
		}

		apply(getOptionalSdkPermissions().analyticsAllowed)
		return subscribeOptionalSdkPermissions((next) => {
			apply(next.analyticsAllowed)
		})
	}, [])

	return children
}
