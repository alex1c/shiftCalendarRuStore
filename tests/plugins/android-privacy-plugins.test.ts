/**
 * Config-plugin privacy controls — permissions, Yandex manual init, backup.
 * Runs without a full prebuild; asserts the same transforms Expo applies.
 */

import { AndroidConfig } from '@expo/config-plugins'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

function emptyManifest () {
	return {
		manifest: {
			$: {
				'xmlns:android': 'http://schemas.android.com/apk/res/android',
			},
			'uses-permission': [
				{ $: { 'android:name': 'android.permission.INTERNET' } },
				{ $: { 'android:name': 'android.permission.ACCESS_FINE_LOCATION' } },
				{ $: { 'android:name': 'android.permission.ACCESS_COARSE_LOCATION' } },
				{
					$: {
						'android:name': 'android.permission.ACCESS_BACKGROUND_LOCATION',
					},
				},
				{ $: { 'android:name': 'android.permission.SYSTEM_ALERT_WINDOW' } },
				{
					$: {
						'android:name': 'android.permission.READ_EXTERNAL_STORAGE',
					},
				},
				{
					$: {
						'android:name': 'android.permission.WRITE_EXTERNAL_STORAGE',
					},
				},
				{ $: { 'android:name': 'android.permission.POST_NOTIFICATIONS' } },
			],
			application: [
				{
					$: {
						'android:name': '.MainApplication',
						'android:allowBackup': 'true',
					},
				},
			],
		},
	}
}

async function applyManifestPlugin (
	plugin: (config: Record<string, unknown>) => Record<string, unknown>,
	base: Record<string, unknown>,
) {
	const modded = plugin(base) as {
		mods?: {
			android?: {
				manifest?: (cfg: Record<string, unknown>) => Promise<Record<string, unknown>> | Record<string, unknown>
			}
		}
	}
	const mods = modded.mods?.android?.manifest
	if (!mods) {
		throw new Error('manifest mod missing')
	}
	const cfg = {
		...modded,
		modResults: emptyManifest(),
		modRequest: { platform: 'android', projectRoot: process.cwd() },
	}
	return mods(cfg) as Promise<{ modResults: ReturnType<typeof emptyManifest> }>
}

describe('android privacy config plugins', () => {
	it('withBlockedPermissions source always lists location and overlay strips', () => {
		const source = readFileSync(
			join(process.cwd(), 'plugins/withBlockedPermissions.js'),
			'utf8',
		)
		expect(source).toContain('ACCESS_FINE_LOCATION')
		expect(source).toContain('ACCESS_COARSE_LOCATION')
		expect(source).toContain('ACCESS_BACKGROUND_LOCATION')
		expect(source).toContain('SYSTEM_ALERT_WINDOW')
		expect(source).toContain('READ_EXTERNAL_STORAGE')
		expect(source).toContain('WRITE_EXTERNAL_STORAGE')
		// Must not be production-only anymore (Phase 2.2).
		expect(source).not.toMatch(/APP_VARIANT === 'production'[\s\S]*SYSTEM_ALERT_WINDOW/)
	})

	it('withYandexAdsManualInit sets AUTOMATIC_SDK_INITIALIZATION false', async () => {
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const withYandexAdsManualInit = require('../../plugins/withYandexAdsManualInit')
		const { modResults } = await applyManifestPlugin(withYandexAdsManualInit, {
			name: 'test',
			slug: 'test',
			android: { package: 'com.calculatorplatform.shiftcalendar' },
		})
		const app = AndroidConfig.Manifest.getMainApplicationOrThrow(
			modResults as never,
		)
		const metas = (app['meta-data'] || []) as {
			$?: { 'android:name'?: string; 'android:value'?: string }
		}[]
		const auto = metas.find(
			(item) =>
				item.$?.['android:name'] ===
				'com.yandex.mobile.ads.AUTOMATIC_SDK_INITIALIZATION',
		)
		const easy = metas.find(
			(item) =>
				item.$?.['android:name'] ===
				'com.yandex.mobile.ads.APPMETRICA_EASY_INTEGRATION_ENABLED',
		)
		expect(auto?.$?.['android:value']).toBe('false')
		expect(easy?.$?.['android:value']).toBe('false')
	})

	it('withAndroidBackupControls disables allowBackup for googleplay', async () => {
		const previous = process.env.APP_STORE
		process.env.APP_STORE = 'googleplay'
		try {
			// eslint-disable-next-line @typescript-eslint/no-require-imports
			const withAndroidBackupControls = require('../../plugins/withAndroidBackupControls')
			const { modResults } = await applyManifestPlugin(
				withAndroidBackupControls,
				{
					name: 'test',
					slug: 'test',
					android: { package: 'com.calculatorplatform.shiftcalendar' },
				},
			)
			const app = AndroidConfig.Manifest.getMainApplicationOrThrow(
				modResults as never,
			)
			expect(app.$?.['android:allowBackup']).toBe('false')
		} finally {
			if (previous === undefined) {
				delete process.env.APP_STORE
			} else {
				process.env.APP_STORE = previous
			}
		}
	})

	it('withAndroidBackupControls leaves RuStore allowBackup untouched', async () => {
		const previous = process.env.APP_STORE
		process.env.APP_STORE = 'rustore'
		try {
			// eslint-disable-next-line @typescript-eslint/no-require-imports
			const withAndroidBackupControls = require('../../plugins/withAndroidBackupControls')
			const { modResults } = await applyManifestPlugin(
				withAndroidBackupControls,
				{
					name: 'test',
					slug: 'test',
					android: { package: 'com.calculatorplatform.shiftcalendar' },
				},
			)
			const app = AndroidConfig.Manifest.getMainApplicationOrThrow(
				modResults as never,
			)
			expect(app.$?.['android:allowBackup']).toBe('true')
		} finally {
			if (previous === undefined) {
				delete process.env.APP_STORE
			} else {
				process.env.APP_STORE = previous
			}
		}
	})
})
