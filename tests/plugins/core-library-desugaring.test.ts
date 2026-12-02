/**
 * P1 — core library desugaring must be wired through a prebuild-surviving plugin.
 */

import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(__dirname, '../..')

describe('withCoreLibraryDesugaring plugin', () => {
	it('is registered in app.json plugins', () => {
		const appJson = JSON.parse(
			fs.readFileSync(path.join(root, 'app.json'), 'utf8'),
		) as { expo: { plugins: unknown[] } }
		expect(appJson.expo.plugins).toContain(
			'./plugins/withCoreLibraryDesugaring',
		)
	})

	it('declares desugar enablement and dependency in the plugin source', () => {
		const source = fs.readFileSync(
			path.join(root, 'plugins/withCoreLibraryDesugaring.js'),
			'utf8',
		)
		expect(source).toContain('coreLibraryDesugaringEnabled true')
		expect(source).toContain('desugar_jdk_libs')
		expect(source).toContain('createRunOncePlugin')
	})

	it('does not raise widget module minSdk above 24', () => {
		const gradle = fs.readFileSync(
			path.join(
				root,
				'modules/shift-calendar-widget/android/build.gradle',
			),
			'utf8',
		)
		expect(gradle.includes('minSdkVersion 26')).toBe(false)
		expect(gradle.includes('minSdkVersion 27')).toBe(false)
		expect(gradle.includes('minSdk 26')).toBe(false)
	})
})
