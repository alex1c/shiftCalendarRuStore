const { createRunOncePlugin, withAndroidManifest } = require('@expo/config-plugins')

/**
 * Removes sensitive Android permissions that must not reappear after prebuild.
 *
 * ZERO LOCATION: strip fine/coarse/background location if any transitive SDK
 * injects them. Also strip SYSTEM_ALERT_WINDOW and legacy storage for
 * production-oriented builds when APP_VARIANT=production.
 *
 * Does not remove INTERNET / POST_NOTIFICATIONS / AD_ID (documented separately).
 */

const LOCATION_PERMISSIONS = [
	'android.permission.ACCESS_FINE_LOCATION',
	'android.permission.ACCESS_COARSE_LOCATION',
	'android.permission.ACCESS_BACKGROUND_LOCATION',
]

const PRODUCTION_EXTRA_BLOCK = [
	'android.permission.SYSTEM_ALERT_WINDOW',
	'android.permission.READ_EXTERNAL_STORAGE',
	'android.permission.WRITE_EXTERNAL_STORAGE',
]

function removeUsesPermissions (manifest, names) {
	const blocked = new Set(names)
	if (!Array.isArray(manifest['uses-permission'])) {
		return
	}
	manifest['uses-permission'] = manifest['uses-permission'].filter((entry) => {
		const name = entry?.$?.['android:name']
		return !blocked.has(name)
	})
}

function withBlockedPermissions (config) {
	const isProduction = process.env.APP_VARIANT === 'production'
	return withAndroidManifest(config, (cfg) => {
		const toRemove = [
			...LOCATION_PERMISSIONS,
			...(isProduction ? PRODUCTION_EXTRA_BLOCK : []),
		]
		removeUsesPermissions(cfg.modResults.manifest, toRemove)
		return cfg
	})
}

module.exports = createRunOncePlugin(
	withBlockedPermissions,
	'shiftcalendar-blocked-permissions',
	'1.0.0',
)
