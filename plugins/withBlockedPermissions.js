const { createRunOncePlugin, withAndroidManifest } = require('@expo/config-plugins')

/**
 * Removes sensitive Android permissions that must not reappear after prebuild.
 *
 * ZERO LOCATION: always strip fine/coarse/background location if any transitive
 * SDK injects them.
 *
 * Also always strip SYSTEM_ALERT_WINDOW and legacy external storage — the app
 * does not need overlays or legacy file perms for notifications / PDF share
 * (Storage Access Framework / share sheet).
 *
 * Implementation: emit tools:node="remove" entries so the Android manifest
 * merger removes permissions re-injected by library manifests (filtering the
 * app manifest alone is not enough).
 *
 * Does not remove INTERNET / POST_NOTIFICATIONS / AD_ID (documented separately).
 */

const BLOCKED_PERMISSIONS = [
	'android.permission.ACCESS_FINE_LOCATION',
	'android.permission.ACCESS_COARSE_LOCATION',
	'android.permission.ACCESS_BACKGROUND_LOCATION',
	'android.permission.SYSTEM_ALERT_WINDOW',
	'android.permission.READ_EXTERNAL_STORAGE',
	'android.permission.WRITE_EXTERNAL_STORAGE',
]

function ensureToolsNamespace (manifest) {
	if (!manifest.$) {
		manifest.$ = {}
	}
	if (!manifest.$['xmlns:tools']) {
		manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools'
	}
}

function removeUsesPermissions (manifest, names) {
	const blocked = new Set(names)
	if (!Array.isArray(manifest['uses-permission'])) {
		manifest['uses-permission'] = []
	}
	manifest['uses-permission'] = manifest['uses-permission'].filter((entry) => {
		const name = entry?.$?.['android:name']
		return !blocked.has(name)
	})
}

function addRemoveNodes (manifest, names) {
	ensureToolsNamespace(manifest)
	if (!Array.isArray(manifest['uses-permission'])) {
		manifest['uses-permission'] = []
	}
	const existing = new Set(
		manifest['uses-permission']
			.map((entry) => entry?.$?.['android:name'])
			.filter(Boolean),
	)
	for (const name of names) {
		if (existing.has(name)) {
			// Upgrade any leftover grant entry to an explicit remove.
			manifest['uses-permission'] = manifest['uses-permission'].filter(
				(entry) => entry?.$?.['android:name'] !== name,
			)
		}
		manifest['uses-permission'].push({
			$: {
				'android:name': name,
				'tools:node': 'remove',
			},
		})
	}
}

function withBlockedPermissions (config) {
	return withAndroidManifest(config, (cfg) => {
		const manifest = cfg.modResults.manifest
		removeUsesPermissions(manifest, BLOCKED_PERMISSIONS)
		addRemoveNodes(manifest, BLOCKED_PERMISSIONS)
		return cfg
	})
}

module.exports = createRunOncePlugin(
	withBlockedPermissions,
	'shiftcalendar-blocked-permissions',
	'1.2.0',
)
