// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')

module.exports = defineConfig([
	...expoConfig,
	{
		ignores: [
			'dist/*',
			'node_modules/*',
			'.expo/*',
			'android/*',
			'ios/*',
			'coverage/*',
			// Local scratch / ADB dumps — never part of the app runtime.
			'tmp/*',
			// Node CJS release helpers (use __dirname; not Expo RN runtime).
			'scripts/*',
		],
	},
])
