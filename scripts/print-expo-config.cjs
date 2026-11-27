#!/usr/bin/env node
/**
 * Print Expo public config with APP_STORE / APP_VARIANT applied.
 * Usage: node scripts/print-expo-config.cjs --store=rustore [--production]
 */
const { spawnSync } = require('node:child_process')
const path = require('node:path')

const storeArg = process.argv.find((a) => a.startsWith('--store='))
const store = storeArg ? storeArg.slice('--store='.length) : ''
if (store !== 'rustore' && store !== 'googleplay') {
	console.error('Usage: node scripts/print-expo-config.cjs --store=rustore|googleplay [--production]')
	process.exit(1)
}

const env = {
	...process.env,
	APP_STORE: store,
}
if (process.argv.includes('--production')) {
	env.APP_VARIANT = 'production'
}

const result = spawnSync(
	'npx',
	['expo', 'config', '--type', 'public'],
	{
		cwd: path.resolve(__dirname, '..'),
		env,
		encoding: 'utf8',
		shell: true,
	},
)

if (result.stdout) {
	process.stdout.write(result.stdout)
}
if (result.stderr) {
	process.stderr.write(result.stderr)
}
process.exit(result.status ?? 1)
