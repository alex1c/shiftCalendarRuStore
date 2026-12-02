/**
 * Play-only AdMob APPLICATION_ID meta helpers for Google UMP.
 */

// Config plugins are CommonJS; mirror other plugin unit tests.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const plugin = require('../../plugins/withGoogleUmpPlayOnly') as {
	resolveAdmobApplicationId: (config: {
		extra?: { admobApplicationId?: string }
	}) => string | null
	resolveStoreId: (config: {
		extra?: { storeId?: string }
	}) => string | null
	META_ADMOB_APP_ID: string
}

describe('withGoogleUmpPlayOnly helpers', () => {
	const previousAdmob = process.env.EXPO_PUBLIC_ADMOB_APPLICATION_ID
	const previousStore = process.env.APP_STORE

	afterEach(() => {
		if (previousAdmob === undefined) {
			delete process.env.EXPO_PUBLIC_ADMOB_APPLICATION_ID
		} else {
			process.env.EXPO_PUBLIC_ADMOB_APPLICATION_ID = previousAdmob
		}
		if (previousStore === undefined) {
			delete process.env.APP_STORE
		} else {
			process.env.APP_STORE = previousStore
		}
	})

	it('does not invent an AdMob APPLICATION_ID', () => {
		delete process.env.EXPO_PUBLIC_ADMOB_APPLICATION_ID
		expect(plugin.resolveAdmobApplicationId({ extra: {} })).toBeNull()
		expect(
			plugin.resolveAdmobApplicationId({
				extra: { admobApplicationId: '   ' },
			}),
		).toBeNull()
	})

	it('reads owner-supplied APPLICATION_ID from env', () => {
		process.env.EXPO_PUBLIC_ADMOB_APPLICATION_ID = 'ca-app-pub-123~456'
		expect(plugin.resolveAdmobApplicationId({ extra: {} })).toBe(
			'ca-app-pub-123~456',
		)
	})

	it('resolves Play vs RuStore channel', () => {
		delete process.env.APP_STORE
		expect(
			plugin.resolveStoreId({ extra: { storeId: 'googleplay' } }),
		).toBe('googleplay')
		expect(plugin.resolveStoreId({ extra: { storeId: 'rustore' } })).toBe(
			'rustore',
		)
		process.env.APP_STORE = 'googleplay'
		expect(plugin.resolveStoreId({ extra: { storeId: 'rustore' } })).toBe(
			'googleplay',
		)
	})

	it('exports the AdMob meta-data name used by UMP', () => {
		expect(plugin.META_ADMOB_APP_ID).toBe(
			'com.google.android.gms.ads.APPLICATION_ID',
		)
	})
})
