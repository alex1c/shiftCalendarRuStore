/**
 * Native widget chrome must exist for every application locale.
 * On-widget schedule text still comes from the JS snapshot; these
 * resources cover the picker, empty fallbacks, and configuration UI.
 * User-defined shift names are not stored here.
 */
import fs from 'node:fs'
import path from 'node:path'

const RES = path.join(
	process.cwd(),
	'modules',
	'shift-calendar-widget',
	'android',
	'src',
	'main',
	'res',
)

const REQUIRED = [
	'widget_small_label',
	'widget_small_description',
	'widget_compact_label',
	'widget_compact_description',
	'widget_monthly_label',
	'widget_monthly_description',
	'widget_setup_fallback',
	'widget_expired_fallback',
	'widget_config_title',
	'widget_config_active',
]

/** Android resource qualifiers for the ten application locales. */
const QUALIFIERS = [
	'values',
	'values-ru',
	'values-de',
	'values-es',
	'values-fr',
	'values-pt-rBR',
	'values-it',
	'values-pl',
	'values-tr',
	'values-id',
]

function readStrings (qualifier: string): string {
	return fs.readFileSync(
		path.join(RES, qualifier, 'strings.xml'),
		'utf8',
	)
}

describe('native widget locale resources', () => {
	it('declares the same chrome keys in every locale', () => {
		for (const qualifier of QUALIFIERS) {
			const text = readStrings(qualifier)
			for (const key of REQUIRED) {
				expect(text).toContain(`name="${key}"`)
			}
		}
	})

	it('does not leave non-English chrome as a copy of English', () => {
		const english = readStrings('values')
		for (const qualifier of QUALIFIERS) {
			if (qualifier === 'values') {
				continue
			}
			expect(readStrings(qualifier)).not.toBe(english)
		}
	})

	it('lists every application locale for Android 13 per-app locales', () => {
		const config = fs.readFileSync(
			path.join(RES, 'xml', 'locales_config.xml'),
			'utf8',
		)
		for (const tag of [
			'en',
			'ru',
			'de',
			'es',
			'fr',
			'pt-BR',
			'it',
			'pl',
			'tr',
			'id',
		]) {
			expect(config).toContain(`android:name="${tag}"`)
		}
	})

	it('applies the snapshot locale without starting ads or analytics', () => {
		const modulePath = path.join(
			process.cwd(),
			'modules',
			'shift-calendar-widget',
			'android',
			'src',
			'main',
			'java',
			'expo',
			'modules',
			'shiftcalendarwidget',
			'ShiftCalendarWidgetModule.kt',
		)
		const text = fs.readFileSync(modulePath, 'utf8')
		expect(text).toContain('LocaleManager')
		expect(text).toContain('applicationLocales')
		expect(text).not.toMatch(/MobileAds|AppMetrica|YandexAds|firebase/i)
	})
})
