/**
 * Phase 9.8 P2 — store-aware Billing autolinking preparation.
 * Ensures tracked default stays RuStore-safe and Google Play can include Billing.
 */

import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const ROOT = path.resolve(__dirname, '../..')
const PKG = path.join(ROOT, 'package.json')
const SCRIPT = path.join(ROOT, 'scripts/prepare-store-native.cjs')

function readExclude (): string[] {
	const pkg = JSON.parse(fs.readFileSync(PKG, 'utf8')) as {
		expo?: { autolinking?: { exclude?: string[] } }
	}
	return [...(pkg.expo?.autolinking?.exclude ?? [])].sort()
}

function runPrepare (args: string[]): void {
	const result = spawnSync(process.execPath, [SCRIPT, ...args], {
		cwd: ROOT,
		encoding: 'utf8',
	})
	if (result.status !== 0) {
		throw new Error(
			`prepare-store-native failed (${result.status}): ${result.stderr || result.stdout}`,
		)
	}
}

describe('prepare-store-native store-aware Billing exclusion', () => {
	const baseline = readExclude()

	afterEach(() => {
		runPrepare(['--restore-default'])
	})

	it('tracked default excludes UMP and Play Billing', () => {
		runPrepare(['--restore-default'])
		expect(readExclude()).toEqual(
			['google-ump-consent', 'play-billing-country'].sort(),
		)
	})

	it('googleplay temporarily includes Billing; restore clears dirty state', () => {
		runPrepare(['--store=googleplay'])
		expect(readExclude()).toEqual(['google-ump-consent'])
		expect(readExclude()).not.toContain('play-billing-country')

		runPrepare(['--restore-default'])
		expect(readExclude()).toEqual(
			['google-ump-consent', 'play-billing-country'].sort(),
		)
		expect(readExclude()).toEqual(baseline.sort())
	})

	it('rustore keeps Billing excluded', () => {
		runPrepare(['--store=rustore'])
		expect(readExclude()).toContain('play-billing-country')
		expect(readExclude()).toContain('google-ump-consent')
	})

	it('--assert-store matches prepared exclude', () => {
		runPrepare(['--store=googleplay'])
		const ok = spawnSync(
			process.execPath,
			[SCRIPT, '--assert-store=googleplay'],
			{ cwd: ROOT, encoding: 'utf8' },
		)
		expect(ok.status).toBe(0)

		const bad = spawnSync(
			process.execPath,
			[SCRIPT, '--assert-store=rustore'],
			{ cwd: ROOT, encoding: 'utf8' },
		)
		expect(bad.status).not.toBe(0)
	})
})
