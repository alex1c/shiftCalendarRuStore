/**
 * Analytics provider — activate AppMetrica (if key present) and track app_open.
 * Google Play keeps optional analytics disabled until the consent phase.
 */

import { useEffect, type ReactNode } from 'react'

import { getActiveStoreConfig } from '@/src/config/active-store'

import { activateAnalytics, trackEvent } from './analytics'
import { ANALYTICS_EVENTS } from './events'

type AnalyticsProviderProps = {
	children: ReactNode
}

export function AnalyticsProvider ({ children }: AnalyticsProviderProps) {
	useEffect(() => {
		// Phase 1 store gate — not a CMP. RuStore keeps current activation.
		if (!getActiveStoreConfig().optionalAnalyticsEnabled) {
			return
		}
		activateAnalytics()
		trackEvent(ANALYTICS_EVENTS.appOpen)
	}, [])

	return children
}
