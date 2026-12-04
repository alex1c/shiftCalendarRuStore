/**
 * Release metadata sanity — display name, package, icon paths,
 * and hard consistency between Expo config and native Android versions.
 *
 * Expo CNG projects may not have android/ checked in before prebuild.
 * Source-level checks always run; generated-native checks must FAIL
 * (not silently skip) when required artifacts are absent after prebuild.
 */

import fs from 'fs'
import path from 'path'

import appJson from '../../app.json'

const REPO_ROOT = path.join(__dirname, '..', '..')
const GRADLE_PATH = path.join(REPO_ROOT, 'android', 'app', 'build.gradle')

/**
 * Parse versionCode / versionName from android/app/build.gradle defaultConfig.
 * Fails loudly if either field is missing so drift cannot slip through silently.
 */
export function readNativeAndroidVersion (gradleSource: string): {
	versionCode: number
	versionName: string
} {
	const versionCodeMatch = gradleSource.match(/versionCode\s+(\d+)/)
	const versionNameMatch = gradleSource.match(
		/versionName\s+"([^"]+)"/,
	)

	if (!versionCodeMatch) {
		throw new Error(
			'android/app/build.gradle is missing versionCode',
		)
	}
	if (!versionNameMatch) {
		throw new Error(
			'android/app/build.gradle is missing versionName',
		)
	}

	return {
		versionCode: Number(versionCodeMatch[1]),
		versionName: versionNameMatch[1],
	}
}

/** Source-level Expo metadata — valid before prebuild. */
export function assertExpoReleaseMetadata (expo: typeof appJson.expo): void {
	expect(expo.name).toBe('Мой график смен')
	expect(expo.android.package).toBe(
		'com.calculatorplatform.shiftcalendar',
	)
	expect(expo.version).toBe('1.1.0')
	expect(expo.android.versionCode).toBe(4)
	expect(expo.icon).toBe('./assets/icon_gpt.png')
	expect(expo.android.icon).toBe('./assets/icon_gpt.png')
	expect(expo.android.adaptiveIcon.foregroundImage).toBe(
		'./assets/icon-adaptive-foreground.png',
	)
	expect(expo.android.adaptiveIcon.backgroundColor).toBe('#1D98FE')
	expect(expo.extra.developerName).toBe('ForestMusic')
	expect(expo.extra.developerSite).toBe('https://forest-music.ru')
	expect(expo.extra.developerContact).toBe('rustore-alex1c@yandex.ru')
	expect(expo.extra.appMetricaApplicationId).toBe('6355141')
	expect(expo.extra.privacyPolicyUrl).toBe(
		'https://forest-music.ru/privacy/shiftcalendar/ru.html',
	)
}

/**
 * Generated native metadata — mandatory after prebuild / for release builds.
 * Throws when the gradle file is missing so CI cannot greenwash a CNG tree.
 */
export function assertGeneratedNativeReleaseMetadata (
	expo: typeof appJson.expo,
	gradlePath: string = GRADLE_PATH,
): void {
	if (!fs.existsSync(gradlePath)) {
		throw new Error(
			`Generated native release metadata missing: ${gradlePath}. ` +
				'Run Expo prebuild before release validation; do not skip.',
		)
	}
	const gradleSource = fs.readFileSync(gradlePath, 'utf8')
	const native = readNativeAndroidVersion(gradleSource)
	expect(native.versionName).toBe(expo.version)
	expect(native.versionCode).toBe(expo.android.versionCode)
}

describe('release metadata (source-level, pre-prebuild)', () => {
	const expo = appJson.expo

	it('keeps the RuStore display name, package, icons, and ForestMusic extras', () => {
		assertExpoReleaseMetadata(expo)
	})
})

describe('release metadata (generated native, post-prebuild)', () => {
	const expo = appJson.expo

	it('requires android/app/build.gradle and keeps Expo ↔ native versions in sync', () => {
		// Must fail loudly when android/ is absent — never soft-skip.
		assertGeneratedNativeReleaseMetadata(expo, GRADLE_PATH)
	})

	it('regression: missing generated gradle fails validation', () => {
		const missing = path.join(
			REPO_ROOT,
			'android-missing-for-test',
			'app',
			'build.gradle',
		)
		expect(() => assertGeneratedNativeReleaseMetadata(expo, missing)).toThrow(
			/Generated native release metadata missing/,
		)
	})

	it('regression: gradle without version fields fails validation', () => {
		expect(() =>
			readNativeAndroidVersion('android { defaultConfig { } }'),
		).toThrow(/missing versionCode/)
	})
})
