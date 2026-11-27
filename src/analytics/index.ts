/**
 * Public analytics module surface.
 */

export { AnalyticsProvider } from './AnalyticsProvider'
export {
	activateAnalytics,
	isAnalyticsActivated,
	isAnalyticsDataSendingEnabled,
	resolveAppMetricaModule,
	setAnalyticsDataSendingEnabled,
	setAnalyticsLocationTracking,
	trackEvent,
	__resetAnalyticsForTests,
} from './analytics'
export {
	hasAppMetricaApiKey,
	resolveAppMetricaApiKey,
} from './analyticsConfig'
export {
	ALLOWED_ANALYTICS_PROPERTY_KEYS,
	ANALYTICS_EVENTS,
	SENSITIVE_ANALYTICS_KEYS,
	bucketProfileCount,
	sanitizeAnalyticsProperties,
	type AnalyticsEventName,
	type AnalyticsProperties,
} from './events'
