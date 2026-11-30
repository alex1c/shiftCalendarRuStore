/**
 * Jest setup — AsyncStorage mock for the Node test environment.
 */

import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock'

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage)

jest.mock('expo-notifications', () => ({
	setNotificationHandler: jest.fn(),
	getPermissionsAsync: jest.fn(async () => ({ status: 'undetermined' })),
	requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
	setNotificationChannelAsync: jest.fn(async () => null),
	scheduleNotificationAsync: jest.fn(async () => 'id'),
	cancelScheduledNotificationAsync: jest.fn(async () => undefined),
	cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined),
	getAllScheduledNotificationsAsync: jest.fn(async () => []),
	AndroidImportance: { DEFAULT: 3, HIGH: 4 },
	AndroidNotificationVisibility: { PRIVATE: 0, PUBLIC: 1, SECRET: -1 },
	SchedulableTriggerInputTypes: { DATE: 'date' },
}))

jest.mock('expo-file-system', () => {
	class MockFile {
		uri: string
		name: string
		exists = false
		constructor (...parts: unknown[]) {
			this.uri = parts.map(String).join('/')
			const last = parts[parts.length - 1]
			this.name = typeof last === 'string' ? last : String(last)
		}
		create () {
			this.exists = true
			return undefined
		}
		write () {
			return undefined
		}
		delete () {
			this.exists = false
		}
		async text () {
			return ''
		}
		async move (_destination: { uri: string }) {
			return undefined
		}
	}
	class MockDirectory {
		uri: string
		exists = true
		constructor (...parts: unknown[]) {
			this.uri = parts.map(String).join('/')
		}
		list () {
			return [] as MockFile[]
		}
	}
	return {
		File: MockFile,
		Directory: MockDirectory,
		Paths: { cache: 'cache', document: 'document' },
	}
})

jest.mock('expo-file-system/legacy', () => ({
	EncodingType: { UTF8: 'utf8', Base64: 'base64' },
	readAsStringAsync: jest.fn(async () => ''),
	writeAsStringAsync: jest.fn(async () => undefined),
}))

jest.mock('expo-sharing', () => ({
	isAvailableAsync: jest.fn(async () => false),
	shareAsync: jest.fn(async () => undefined),
}))

jest.mock('expo-document-picker', () => ({
	getDocumentAsync: jest.fn(async () => ({ canceled: true, assets: null })),
}))

jest.mock('expo-print', () => ({
	printToFileAsync: jest.fn(async () => ({
		uri: 'file:///cache/Print.pdf',
		numberOfPages: 1,
	})),
	Orientation: { landscape: 'landscape', portrait: 'portrait' },
}))

jest.mock('yandex-mobile-ads', () => ({
	MobileAds: {
		pluginVersion: '8.4.0',
		initialize: jest.fn(async () => undefined),
		enableLogging: jest.fn(),
		enableDebugErrorIndicator: jest.fn(),
		setUserConsent: jest.fn(),
		setLocationConsent: jest.fn(),
		setAgeRestrictedUser: jest.fn(),
	},
	BannerView: () => null,
	BannerAdSize: {
		stickySize: jest.fn(async () => ({ width: 320, height: 50 })),
	},
	InterstitialAdLoader: {
		create: jest.fn(async () => ({
			loadAd: jest.fn(async () => ({
				show: jest.fn(async () => undefined),
			})),
		})),
	},
}))

jest.mock('@appmetrica/react-native-analytics', () => ({
	__esModule: true,
	default: {
		activate: jest.fn(),
		reportEvent: jest.fn(),
		setLocationTracking: jest.fn(),
		setDataSendingEnabled: jest.fn(),
	},
}))

jest.mock('expo-constants', () => ({
	expoConfig: {
		extra: {
			appMetricaApiKey: '',
			// Dev/test default store — production requires explicit APP_STORE.
			storeId: 'rustore',
			appVariant: 'development',
		},
	},
}))

// Local Android widget bridge — no native binary in Jest.
jest.mock('@/modules/shift-calendar-widget', () => {
	const state = {
		snapshot: null as string | null,
		profiles: new Map<number, string | null>(),
		/** null = succeed; 'throw' | 'fail' control clear behavior. */
		clearMode: null as null | 'throw' | 'fail',
	}
	return {
		isAndroidWidgetSupported: true,
		writeWidgetSnapshot: jest.fn(async (json: string) => {
			state.snapshot = json
		}),
		clearWidgetSnapshot: jest.fn(async () => {
			if (state.clearMode === 'throw') {
				throw new Error('native_clear_threw')
			}
			if (state.clearMode === 'fail') {
				throw new Error('native_clear_failed')
			}
			state.snapshot = null
			state.profiles.clear()
		}),
		requestWidgetUpdateAll: jest.fn(async () => undefined),
		setWidgetProfile: jest.fn(async (id: number, profileId: string | null) => {
			state.profiles.set(id, profileId)
		}),
		getWidgetProfile: jest.fn(async (id: number) =>
			state.profiles.has(id) ? state.profiles.get(id)! : null,
		),
		__widgetTestState: state,
	}
})

// Existing ads/analytics unit tests expect optional SDKs available unless a
// case explicitly withdraws consent via applyOptionalSdkPermissionsSync.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const optionalSdkSync = require('@/src/privacy/optional-sdk-sync') as {
	applyOptionalSdkPermissionsSync: (next: {
		adsAllowed: boolean
		analyticsAllowed: boolean
	}) => number
	resetOptionalSdkSyncForTests: () => void
}
optionalSdkSync.resetOptionalSdkSyncForTests()
optionalSdkSync.applyOptionalSdkPermissionsSync({
	adsAllowed: true,
	analyticsAllowed: true,
})

