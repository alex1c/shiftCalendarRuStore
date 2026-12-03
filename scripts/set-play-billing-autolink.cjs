/**
 * Compatibility wrapper — prefer scripts/prepare-store-native.cjs.
 * Forwards argv to the prepare CLI (same --store= / --restore-default flags).
 */
const { spawnSync } = require('node:child_process')
const path = require('node:path')

const result = spawnSync(
	process.execPath,
	[path.join(__dirname, 'prepare-store-native.cjs'), ...process.argv.slice(2)],
	{ stdio: 'inherit' },
)
process.exit(result.status == null ? 1 : result.status)
