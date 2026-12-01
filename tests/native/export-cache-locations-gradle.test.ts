/**
 * Regression: local Expo module must declare android.defaultConfig.versionName
 * so Gradle autolinking can configure the Android library (Phase 5.13 QA build).
 */
import fs from 'node:fs'
import path from 'node:path'

describe('export-cache-locations android gradle', () => {
	it('declares defaultConfig versionName and versionCode', () => {
		const gradlePath = path.join(
			process.cwd(),
			'modules',
			'export-cache-locations',
			'android',
			'build.gradle',
		)
		const text = fs.readFileSync(gradlePath, 'utf8')
		expect(text).toMatch(/defaultConfig\s*\{[\s\S]*versionCode\s+1/)
		expect(text).toMatch(/defaultConfig\s*\{[\s\S]*versionName\s+"1\.0\.0"/)
	})
})
