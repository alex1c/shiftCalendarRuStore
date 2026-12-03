#!/usr/bin/env node
/**
 * Store-aware native module preparation (Phase 9.8 / 9.8.1).
 *
 * Tracked package.json defaults to RuStore-safe excludes
 * (google-ump-consent + play-billing-country).
 *
 * Google Play builds temporarily include play-billing-country for prebuild,
 * then callers should restore the exact original package.json bytes so git
 * stays clean and unrelated edits are not invented.
 *
 * Phase 9.8.1: transactional prepare — exact backup is written BEFORE
 * package.json mutation; marker failure rolls package.json back from the
 * in-memory original (does not depend solely on the marker existing).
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
/** Exact original package.json bytes — written before mutation. */
const BACKUP_PATH = path.join(ROOT, '.store-native-pkg-backup')

const DEFAULT_EXCLUDE = ['google-ump-consent', 'play-billing-country']

/** Test hooks — failure injection only; never set in production CLI. */
let testHooks = {
	/** Called after package.json write, before marker write. */
	afterPackageWrite: null,
	/** Replace marker writer; throw to simulate marker failure. */
	writeStateFile: null,
}

function __setPrepareHooksForTests (hooks) {
	testHooks = {
		afterPackageWrite: hooks?.afterPackageWrite ?? null,
		writeStateFile: hooks?.writeStateFile ?? null,
	}
}

function __resetPrepareHooksForTests () {
	testHooks = {
		afterPackageWrite: null,
		writeStateFile: null,
	}
}

function readPkg () {
	return JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'))
}

function writePkgRaw (raw) {
	fs.writeFileSync(PKG_PATH, raw, 'utf8')
}

function writePkgObject (pkg) {
	writePkgRaw(`${JSON.stringify(pkg, null, 2)}\n`)
}

function writeState (payload) {
	const body = `${JSON.stringify(payload, null, 2)}\n`
	if (typeof testHooks.writeStateFile === 'function') {
		testHooks.writeStateFile(STATE_PATH, body)
		return
	}
	fs.writeFileSync(STATE_PATH, body, 'utf8')
}

function clearPrepareArtifacts () {
	if (fs.existsSync(STATE_PATH)) {
		fs.unlinkSync(STATE_PATH)
	}
	if (fs.existsSync(BACKUP_PATH)) {
		fs.unlinkSync(BACKUP_PATH)
	}
}

/**
 * Apply store excludes transactionally.
 * On any failure after package.json mutation, restores exact original bytes.
 */
function setExclude (store) {
	const originalRaw = fs.readFileSync(PKG_PATH, 'utf8')
	let packageMutated = false
	try {
		// Exact backup first — restore does not depend solely on the marker.
		fs.writeFileSync(BACKUP_PATH, originalRaw, 'utf8')

		const pkg = JSON.parse(originalRaw)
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
		writePkgObject(pkg)
		packageMutated = true

		if (typeof testHooks.afterPackageWrite === 'function') {
			testHooks.afterPackageWrite()
		}

		writeState({
			store,
			exclude: pkg.expo.autolinking.exclude,
			at: new Date().toISOString(),
			hasExactBackup: true,
		})
		console.log(
			`prepare-store-native: store=${store} exclude=${JSON.stringify(pkg.expo.autolinking.exclude)}`,
		)
	} catch (err) {
		// Roll back package.json from in-memory original (always available).
		if (packageMutated) {
			try {
				writePkgRaw(originalRaw)
			} catch (restoreErr) {
				console.error(
					'prepare-store-native CRITICAL — failed to restore package.json after prepare error:',
					restoreErr,
				)
			}
		}
		try {
			clearPrepareArtifacts()
		} catch (cleanupErr) {
			console.error(
				'prepare-store-native cleanup after failure also failed:',
				cleanupErr,
			)
		}
		const message = err && err.message ? err.message : String(err)
		console.error(`prepare-store-native FAIL — ${message}`)
		throw err
	}
}

/**
 * Restore exact original package.json when a backup exists; otherwise apply
 * the tracked RuStore-safe DEFAULT_EXCLUDE (truthful if backup missing).
 */
function restoreDefault () {
	try {
		if (fs.existsSync(BACKUP_PATH)) {
			const originalRaw = fs.readFileSync(BACKUP_PATH, 'utf8')
			writePkgRaw(originalRaw)
			clearPrepareArtifacts()
			console.log(
				'prepare-store-native: restored exact package.json from backup',
			)
			return { ok: true, mode: 'exact-backup' }
		}

		const pkg = readPkg()
		if (!pkg.expo) {
			pkg.expo = {}
		}
		if (!pkg.expo.autolinking) {
			pkg.expo.autolinking = {}
		}
		pkg.expo.autolinking.exclude = [...DEFAULT_EXCLUDE].sort()
		writePkgObject(pkg)
		clearPrepareArtifacts()
		console.log(
			`prepare-store-native: restored default exclude=${JSON.stringify(pkg.expo.autolinking.exclude)} (no exact backup)`,
		)
		return { ok: true, mode: 'default-exclude' }
	} catch (err) {
		const message = err && err.message ? err.message : String(err)
		console.error(`prepare-store-native restore FAILED — ${message}`)
		throw err
	}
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

function runCli () {
	const restore = process.argv.includes('--restore-default')
	const assertArg = process.argv.find((a) => a.startsWith('--assert-store='))
	const storeArg = process.argv.find((a) => a.startsWith('--store='))

	try {
		if (restore) {
			restoreDefault()
		} else if (assertArg) {
			assertMatchesStore(
				assertArg.slice('--assert-store='.length).trim().toLowerCase(),
			)
		} else {
			const store = (storeArg ? storeArg.slice('--store='.length) : 'rustore')
				.trim()
				.toLowerCase()
			if (store !== 'rustore' && store !== 'googleplay') {
				console.error(
					'prepare-store-native: --store=rustore|googleplay required',
				)
				process.exit(1)
			}
			setExclude(store)
		}
	} catch {
		process.exit(1)
	}
}

if (require.main === module) {
	runCli()
}

module.exports = {
	DEFAULT_EXCLUDE,
	expectedExclude,
	setExclude,
	restoreDefault,
	assertMatchesStore,
	PKG_PATH,
	STATE_PATH,
	BACKUP_PATH,
	__setPrepareHooksForTests,
	__resetPrepareHooksForTests,
}
