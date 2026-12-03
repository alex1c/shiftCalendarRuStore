#!/usr/bin/env node
/**
 * Store-aware native module preparation (Phase 9.8).
 *
 * Tracked package.json defaults to RuStore-safe excludes
 * (google-ump-consent + play-billing-country).
 *
 * Google Play builds temporarily include play-billing-country for prebuild,
 * then callers should restore the tracked default so git stays clean.
 *
 * Usage:
 *   node scripts/prepare-store-native.cjs --store=googleplay
 *   node scripts/prepare-store-native.cjs --store=rustore
 *   node scripts/prepare-store-native.cjs --restore-default
 */
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const PKG_PATH = path.join(ROOT, 'package.json')
const STATE_PATH = path.join(ROOT, '.store-native-prepared')

const DEFAULT_EXCLUDE = ['google-ump-consent', 'play-billing-country']

function readPkg () {
	return JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'))
}

function writePkg (pkg) {
	fs.writeFileSync(PKG_PATH, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8')
}

function setExclude (store) {
	const pkg = readPkg()
	if (!pkg.expo) {
		pkg.expo = {}
	}
	if (!pkg.expo.autolinking) {
		pkg.expo.autolinking = {}
	}
	const exclude = new Set(
		Array.isArray(pkg.expo.autolinking.exclude)
			? pkg.expo.autolinking.exclude
			: [],
	)
	exclude.add('google-ump-consent')
	if (store === 'googleplay') {
		exclude.delete('play-billing-country')
	} else {
		exclude.add('play-billing-country')
	}
	pkg.expo.autolinking.exclude = Array.from(exclude).sort()
	writePkg(pkg)
	fs.writeFileSync(
		STATE_PATH,
		`${JSON.stringify({ store, exclude: pkg.expo.autolinking.exclude, at: new Date().toISOString() }, null, 2)}\n`,
		'utf8',
	)
	console.log(
		`prepare-store-native: store=${store} exclude=${JSON.stringify(pkg.expo.autolinking.exclude)}`,
	)
}

function restoreDefault () {
	const pkg = readPkg()
	if (!pkg.expo) {
		pkg.expo = {}
	}
	if (!pkg.expo.autolinking) {
		pkg.expo.autolinking = {}
	}
	pkg.expo.autolinking.exclude = [...DEFAULT_EXCLUDE].sort()
	writePkg(pkg)
	if (fs.existsSync(STATE_PATH)) {
		fs.unlinkSync(STATE_PATH)
	}
	console.log(
		`prepare-store-native: restored default exclude=${JSON.stringify(pkg.expo.autolinking.exclude)}`,
	)
}

function expectedExclude (store) {
	const exclude = new Set(['google-ump-consent'])
	if (store !== 'googleplay') {
		exclude.add('play-billing-country')
	}
	return Array.from(exclude).sort()
}

function assertMatchesStore (store) {
	const pkg = readPkg()
	const actual = Array.isArray(pkg.expo?.autolinking?.exclude)
		? [...pkg.expo.autolinking.exclude].sort()
		: []
	const expected = expectedExclude(store)
	const same =
		actual.length === expected.length &&
		actual.every((value, index) => value === expected[index])
	if (!same) {
		console.error(
			`prepare-store-native FAIL — store=${store} expected exclude=${JSON.stringify(expected)} got=${JSON.stringify(actual)}`,
		)
		process.exit(1)
	}
	console.log(`prepare-store-native OK — store=${store} exclude matches`)
}

const restore = process.argv.includes('--restore-default')
const assertArg = process.argv.find((a) => a.startsWith('--assert-store='))
const storeArg = process.argv.find((a) => a.startsWith('--store='))

if (restore) {
	restoreDefault()
} else if (assertArg) {
	assertMatchesStore(assertArg.slice('--assert-store='.length).trim().toLowerCase())
} else {
	const store = (storeArg ? storeArg.slice('--store='.length) : 'rustore')
		.trim()
		.toLowerCase()
	if (store !== 'rustore' && store !== 'googleplay') {
		console.error('prepare-store-native: --store=rustore|googleplay required')
		process.exit(1)
	}
	setExclude(store)
}

module.exports = {
	DEFAULT_EXCLUDE,
	expectedExclude,
}
