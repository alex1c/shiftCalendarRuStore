const {
	AndroidConfig,
	createRunOncePlugin,
	withAndroidManifest,
} = require('@expo/config-plugins')

/**
 * Store-aware Android backup controls.
 *
 * Google Play: disable automatic Auto Backup / cloud backup of app data so
 * schedules, salary settings and consent are not silently uploaded. Explicit
 * in-app JSON backup/restore is unaffected.
 *
 * RuStore: leave platform defaults unless a future store requirement changes
 * this — evaluated separately from Play.
 *
 * allowBackup=false does NOT by itself guarantee every OEM device-to-device
 * transfer path is disabled; document residual risk in privacy drafts.
 */

function withAndroidBackupControls (config) {
	const storeId = (process.env.APP_STORE || '').trim().toLowerCase()
	const disableBackup = storeId === 'googleplay'

	return withAndroidManifest(config, (cfg) => {
		const app = AndroidConfig.Manifest.getMainApplicationOrThrow(
			cfg.modResults,
		)
		if (!app.$) {
			app.$ = {}
		}
		if (disableBackup) {
			app.$['android:allowBackup'] = 'false'
			// Clear any fullBackupContent / dataExtractionRules that would
			// re-enable selective backup while allowBackup is false.
			delete app.$['android:fullBackupContent']
			delete app.$['android:dataExtractionRules']
		}
		return cfg
	})
}

module.exports = createRunOncePlugin(
	withAndroidBackupControls,
	'shiftcalendar-android-backup-controls',
	'1.0.0',
)
