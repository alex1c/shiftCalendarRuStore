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
	/** Stateful in-memory FS for export wipe ownership tests. */
	const store = new Map<string, { name: string; kind: 'file' | 'dir' }>()

	function joinUri (...parts: unknown[]): string {
		return parts
			.map((part) => {
				if (
					part &&
					typeof part === 'object' &&
					'uri' in (part as { uri?: string })
				) {
					return String((part as { uri: string }).uri)
				}
				return String(part)
			})
			.join('/')
			.replace(/\/+/g, '/')
	}

	function parentUri (uri: string): string {
		const idx = uri.lastIndexOf('/')
		return idx <= 0 ? '' : uri.slice(0, idx)
	}

	class MockFile {
		uri: string
		name: string
		constructor (...parts: unknown[]) {
			this.uri = joinUri(...parts)
			this.name = this.uri.slice(this.uri.lastIndexOf('/') + 1)
		}
		get exists (): boolean {
			const entry = store.get(this.uri)
			return entry?.kind === 'file'
		}
		create (_opts?: { overwrite?: boolean }) {
			store.set(this.uri, { name: this.name, kind: 'file' })
			return undefined
		}
		write () {
			store.set(this.uri, { name: this.name, kind: 'file' })
			return undefined
		}
		delete () {
			store.delete(this.uri)
		}
		async text () {
			return ''
		}
		async move (destination: { uri: string; name?: string }) {
			const failMove = (globalThis as { __fsFailNextMove?: boolean })
				.__fsFailNextMove
			if (failMove) {
				;(globalThis as { __fsFailNextMove?: boolean }).__fsFailNextMove =
					false
				throw new Error('fs_move_failed')
			}
			store.delete(this.uri)
			const name =
				destination.name ??
				destination.uri.slice(destination.uri.lastIndexOf('/') + 1)
			store.set(destination.uri, { name, kind: 'file' })
		}
	}
	class MockDirectory {
		uri: string
		name: string
		constructor (...parts: unknown[]) {
			this.uri = joinUri(...parts)
			this.name = this.uri.slice(this.uri.lastIndexOf('/') + 1)
		}
		get exists (): boolean {
			if (store.get(this.uri)?.kind === 'dir') {
				return true
			}
			// Implicit existence when children are present.
			for (const key of store.keys()) {
				if (key.startsWith(`${this.uri}/`)) {
					return true
				}
			}
			return false
		}
		create () {
			store.set(this.uri, { name: this.name, kind: 'dir' })
		}
		list () {
			const out: Array<MockFile | MockDirectory> = []
			const seen = new Set<string>()
			for (const [uri, meta] of store.entries()) {
				if (parentUri(uri) !== this.uri) {
					continue
				}
				if (seen.has(uri)) {
					continue
				}
				seen.add(uri)
				if (meta.kind === 'file') {
					out.push(new MockFile(uri))
				} else {
					out.push(new MockDirectory(uri))
				}
			}
			return out
		}
	}
	return {
		File: MockFile,
		Directory: MockDirectory,
		Paths: { cache: 'cache', document: 'document' },
		__fsStore: store,
		__resetFsStore: () => {
			store.clear()
		},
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
	printToFileAsync: jest.fn(async () => {
		const uri = 'cache/Print/print-temp.pdf'
		const store = (jest.requireMock('expo-file-system') as {
			__fsStore: Map<string, { name: string; kind: string }>
		}).__fsStore
		store.set(uri, { name: 'print-temp.pdf', kind: 'file' })
		return { uri, numberOfPages: 1 }
	}),
	Orientation: { landscape: 'landscape', portrait: 'portrait' },
}))

jest.mock('react-native-view-shot', () => ({
	captureRef: jest.fn(async () => {
		const uri =
			(globalThis as { __viewShotUri?: string }).__viewShotUri ??
			'cache/ReactNative-snapshot-image-test.png'
		const store = (jest.requireMock('expo-file-system') as {
			__fsStore: Map<string, { name: string; kind: string }>
		}).__fsStore
		const name = uri.slice(uri.lastIndexOf('/') + 1)
		store.set(uri, { name, kind: 'file' })
		return uri
	}),
	releaseCapture: jest.fn((uri: string) => {
		const store = (jest.requireMock('expo-file-system') as {
			__fsStore: Map<string, { name: string; kind: string }>
		}).__fsStore
		store.delete(uri)
	}),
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
		yandexUserConsent: boolean
	}) => number
	resetOptionalSdkSyncForTests: () => void
}
optionalSdkSync.resetOptionalSdkSyncForTests()
optionalSdkSync.applyOptionalSdkPermissionsSync({
	adsAllowed: true,
	analyticsAllowed: true,
	yandexUserConsent: false,
})

// Native Android boundary only; the real local bridge/discovery coordinator runs.
;(globalThis as unknown as { expo: { modules: Record<string, unknown> } }).expo.modules.ExportCacheLocations = {
	getCacheLocations: async () => ({ internalCacheUri: 'cache', externalCacheUri: 'external-cache' }),
}
