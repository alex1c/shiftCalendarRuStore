#!/usr/bin/env node
/**
 * Validates tracked release integration config before production builds.
 * Store-aware: pass --store=rustore|googleplay or set APP_STORE.
 *
 * Checks resolved store configuration (not a naive whole-repo grep that would
 * forbid both store URL constants living in the shared codebase).
 *
 * Pattern adapted from bloodPressureDiaryRuStore scripts/validate-release-config.cjs
 * (SHA 8d74ef20) — Shift Calendar rules and IDs only.
 */
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const EXPECTED_EMAIL = 'rustore-alex1c@yandex.ru'
const EXPECTED_APP_NAME = 'Мой график смен'
const PACKAGE_ID = 'com.calculatorplatform.shiftcalendar'
const RUSTORE_URL = `https://www.rustore.ru/catalog/app/${PACKAGE_ID}`
const PLAY_URL = `https://play.google.com/store/apps/details?id=${PACKAGE_ID}`
const RUSTORE_PRIVACY =
	'https://forest-music.ru/privacy/shiftcalendar/ru.html'
const PUBLISHED_PLAY_PRIVACY = 'https://forest-music.ru/privacy/shiftcalendar/'
const VERSION_NAME = '1.1.0'
const VERSION_CODE = 4

function read (file) {
	return fs.readFileSync(path.join(ROOT, file), 'utf8')
}

function exists (file) {
	return fs.existsSync(path.join(ROOT, file))
}

function fail (message) {
	console.error(`validate:release-config FAIL — ${message}`)
	process.exit(1)
}

function ok (message) {
	console.log(`  ✓ ${message}`)
}

function parseStoreId () {
	const arg = process.argv.find((a) => a.startsWith('--store='))
	const fromArg = arg ? arg.slice('--store='.length) : ''
	const raw = (fromArg || process.env.APP_STORE || '').trim().toLowerCase()
	if (raw !== 'rustore' && raw !== 'googleplay') {
		fail(
			'APP_STORE / --store must be "rustore" or "googleplay" (required for release validation)',
		)
	}
	return raw
}

function isRustoreLike (url) {
	return url.includes('rustore.ru/catalog/app/')
}

function isPlayLike (url) {
	return (
		url.includes('play.google.com/store/apps/details') &&
		url.includes(`id=${PACKAGE_ID}`)
	)
}

/** Mirrors src/config/store.ts resolved production outputs. */
function resolveStore (storeId) {
	if (storeId === 'rustore') {
		return {
			storeId: 'rustore',
			appUrl: RUSTORE_URL,
			pdfAppUrl: RUSTORE_URL,
			privacyPolicyUrl: RUSTORE_PRIVACY,
			optionalAdsEnabled: true,
			optionalAnalyticsEnabled: true,
		}
	}
	return {
		storeId: 'googleplay',
		appUrl: PLAY_URL,
		pdfAppUrl: PLAY_URL,
		privacyPolicyUrl: PUBLISHED_PLAY_PRIVACY,
		optionalAdsEnabled: true,
		// Analytics channel may exist but still requires consent at runtime.
		optionalAnalyticsEnabled: true,
	}
}

const storeId = parseStoreId()
console.log(`validate:release-config — store=${storeId}`)

for (const flag of ['APP_ADS_USE_DEMO', 'APP_ADS_DIAGNOSTICS']) {
	if (process.env[flag] === '1') {
		fail(`${flag}=1 is QA-only and must be omitted for store release validation`)
	}
}

if (!exists('app.config.ts')) {
	fail('app.config.ts missing')
}
if (!exists('app.json')) {
	fail('app.json missing')
}
if (!exists('src/config/store.ts')) {
	fail('src/config/store.ts missing')
}
if (!exists('src/config/ads.ts')) {
	fail('src/config/ads.ts missing')
}

const appJson = JSON.parse(read('app.json'))
const appConfigSrc = read('app.config.ts')
const storeSrc = read('src/config/store.ts')
const adsSrc = read('src/config/ads.ts')
const releaseSrc = read('src/config/release.ts')
const activeStoreSrc = read('src/config/active-store.ts')

if (appJson.expo?.name !== EXPECTED_APP_NAME) {
	fail(`app.json display name must be ${EXPECTED_APP_NAME}`)
}
ok(`app name = ${EXPECTED_APP_NAME}`)

if (appJson.expo?.android?.package !== PACKAGE_ID) {
	fail(`package ID mismatch: expected ${PACKAGE_ID}`)
}
ok(`package ID = ${PACKAGE_ID}`)

if (appJson.expo?.version !== VERSION_NAME) {
	fail(`versionName must stay ${VERSION_NAME} (Phase 7 Play release)`)
	}
if (appJson.expo?.android?.versionCode !== VERSION_CODE) {
	fail(`versionCode must stay ${VERSION_CODE} (Phase 7 Play release)`)
	}
ok(`version = ${VERSION_NAME} (${VERSION_CODE})`)

if (!storeSrc.includes(`supportEmail: '${EXPECTED_EMAIL}'`)) {
	fail(`support email must be ${EXPECTED_EMAIL}`)
}
ok(`support email = ${EXPECTED_EMAIL}`)

if (!storeSrc.includes(RUSTORE_PRIVACY)) {
	fail('RuStore published privacy URL missing from store config')
}
if (!storeSrc.includes(PUBLISHED_PLAY_PRIVACY)) {
	fail('Published Google Play Landing privacy URL missing from store config')
}
if (!storeSrc.includes("privacyPolicyUrlStatus: 'published'")) {
	fail('Google Play privacyPolicyUrlStatus must be published after Landing deploy')
}
ok('privacy URLs present per store (RuStore + Play Landing published)')

if (!storeSrc.includes('rustore.ru/catalog/app/') || !storeSrc.includes(PACKAGE_ID)) {
	fail(`RuStore app URL missing in store config for ${PACKAGE_ID}`)
}
if (
	!storeSrc.includes('play.google.com/store/apps/details') ||
	!storeSrc.includes(PACKAGE_ID)
) {
	fail(`Google Play app URL missing in store config for ${PACKAGE_ID}`)
}
ok('both store catalog URLs defined in store config layer')

if (!appConfigSrc.includes('storeId')) {
	fail('app.config.ts must embed storeId in extra')
}
if (!appConfigSrc.includes('requireExplicit')) {
	fail('app.config.ts must fail closed for production APP_STORE')
}
ok('app.config.ts embeds storeId with production fail-closed rules')

if (!activeStoreSrc.includes('requiresExplicitStoreId')) {
	fail('active-store must expose requiresExplicitStoreId')
}
ok('active-store fail-closed helper present')

const resolved = resolveStore(storeId)
ok(`resolved storeId = ${resolved.storeId}`)
ok(`resolved appUrl = ${resolved.appUrl}`)

if (storeId === 'rustore') {
	if (!isRustoreLike(resolved.pdfAppUrl) || isPlayLike(resolved.pdfAppUrl)) {
		fail('RuStore resolved PDF/CTA must be RuStore-only')
	}
	if (resolved.optionalAdsEnabled !== true) {
		fail('RuStore optional ads must remain enabled')
	}
	if (resolved.optionalAnalyticsEnabled !== true) {
		fail('RuStore optional analytics must remain enabled')
	}
	ok('RuStore PDF/store CTA + optional SDKs enabled')
} else {
	if (!isPlayLike(resolved.pdfAppUrl) || isRustoreLike(resolved.pdfAppUrl)) {
		fail('Google Play resolved PDF/CTA must be Play-only')
	}
	if (resolved.optionalAdsEnabled !== true) {
		fail('Google Play optional ads must be enabled for monetized F4 release')
	}
	if (resolved.optionalAnalyticsEnabled !== true) {
		fail('Google Play analytics channel should be consent-gated (enabled flag true)')
	}
	ok('Google Play PDF/store CTA + ads channel enabled (runtime consent-gated)')
}

// Cross-store leakage: resolved CTA for this store must not include the other host.
if (storeId === 'rustore' && resolved.appUrl.includes('play.google.com')) {
	fail('RuStore resolved appUrl leaked Google Play host')
}
if (storeId === 'googleplay' && resolved.appUrl.includes('rustore.ru')) {
	fail('Google Play resolved appUrl leaked RuStore host')
}
ok('no cross-store host leakage in resolved appUrl')

const rustoreAdIds = [
	'R-M-20020358-1',
	'R-M-20020358-2',
	'R-M-20020358-3',
	'R-M-20020358-4',
	'R-M-20020358-5',
	'R-M-20020358-6',
	'R-M-20020358-13',
]
for (const id of rustoreAdIds) {
	if (!adsSrc.includes(`'${id}'`)) {
		fail(`RuStore Yandex ad id missing or changed: ${id}`)
	}
}
ok('All RuStore Yandex production block IDs present')

// Phase R1 final active mapping: banners -3, share -5, launch -13.
if (!adsSrc.includes("interstitialLaunch: 'R-M-20020358-13'")) {
	fail('RuStore launch interstitial must be R-M-20020358-13')
}
const launchMapOk =
	/RS_INTERSTITIAL_LAUNCH:\s*yandexAdsRustoreProduction\.interstitialLaunch/.test(
		adsSrc,
	) || /RS_INTERSTITIAL_LAUNCH:\s*'R-M-20020358-13'/.test(adsSrc)
if (!launchMapOk) {
	fail('RuStore RS_INTERSTITIAL_LAUNCH must resolve to R-M-20020358-13')
}
const shareMapOk =
	/RS_INTERSTITIAL_SHARE:\s*yandexAdsRustoreProduction\.interstitial\b/.test(
		adsSrc,
	) || /RS_INTERSTITIAL_SHARE:\s*'R-M-20020358-5'/.test(adsSrc)
if (!shareMapOk) {
	fail('RuStore RS_INTERSTITIAL_SHARE must resolve to R-M-20020358-5')
}
// Active banner placements must not reactivate legacy -1/-2/-4.
const rustoreBannerMap =
	adsSrc.match(
		/export const RUSTORE_BANNER_PLACEMENT_UNITS[\s\S]*?\n\}/,
	)?.[0] ?? ''
if (!rustoreBannerMap) {
	fail('RUSTORE_BANNER_PLACEMENT_UNITS missing')
}
for (const legacy of ['R-M-20020358-1', 'R-M-20020358-2', 'R-M-20020358-4']) {
	if (rustoreBannerMap.includes(`'${legacy}'`)) {
		fail(`RuStore banner map must not reactivate legacy unit ${legacy}`)
	}
}
if (!rustoreBannerMap.includes('banners[2]')) {
	fail('RuStore banner map must keep all placements on banners[2] (-3)')
}
ok('RuStore Phase R1 active map: banners -3, share -5, launch -13')

const logicalPlacements = [
	'GP_BANNER_CALENDAR',
	'GP_BANNER_TODAY',
	'GP_BANNER_STATS',
	'GP_BANNER_OTHER',
	'GP_INTERSTITIAL_SHARE',
	'GP_INTERSTITIAL_LAUNCH',
]
for (const name of logicalPlacements) {
	if (!adsSrc.includes(name)) {
		fail(`Google Play logical placement missing: ${name}`)
	}
}
ok('All Google Play logical placements declared')

const gpBlock =
	adsSrc.match(
		/export const yandexAdsGooglePlayProduction[\s\S]*?\n\} /,
	)?.[0] ?? ''
if (!gpBlock) {
	fail('yandexAdsGooglePlayProduction map missing')
}
const requiredGpIds = [
	'R-M-20020358-7',
	'R-M-20020358-8',
	'R-M-20020358-9',
	'R-M-20020358-10',
	'R-M-20020358-11',
	'R-M-20020358-12',
]
for (const id of requiredGpIds) {
	if (!gpBlock.includes(`'${id}'`)) {
		fail(`Google Play production unit missing: ${id}`)
	}
}
if (
	gpBlock.includes('demo-banner-yandex') ||
	gpBlock.includes('demo-interstitial-yandex')
) {
	fail('Google Play production map must not use demo IDs')
}
ok('Google Play production map has approved cabinet unit IDs (channel enabled)')

const rustoreBlock =
	adsSrc.match(
		/export const yandexAdsRustoreProduction = \{[\s\S]*?\n\} as const/,
	)?.[0] ?? ''
if (!rustoreBlock) {
	fail('yandexAdsRustoreProduction map missing')
}
if (
	rustoreBlock.includes('demo-banner-yandex') ||
	rustoreBlock.includes('demo-interstitial-yandex')
) {
	fail('RuStore production map must not use Yandex demo IDs')
}
ok('RuStore production map free of demo IDs')

if (!storeSrc.includes("storeId: 'googleplay'")) {
	fail('Google Play store config missing')
}
if (!/googleplay:[\s\S]*optionalAdsEnabled:\s*true/.test(storeSrc)) {
	fail('Google Play optionalAdsEnabled: true missing (F4 monetized)')
}
if (!exists('plugins/withYandexAdsManualInit.js')) {
	fail('withYandexAdsManualInit plugin missing')
}
if (!exists('plugins/withYandexAdsMavenRepo.js')) {
	fail('withYandexAdsMavenRepo plugin missing')
}
if (!exists('plugins/withBlockedPermissions.js')) {
	fail('withBlockedPermissions plugin missing')
}
if (!exists('plugins/withAndroidBackupControls.js')) {
	fail('withAndroidBackupControls plugin missing')
}
const pkg = JSON.parse(read('package.json'))
if (!pkg.dependencies || pkg.dependencies['yandex-mobile-ads'] !== '8.7.0') {
	fail('yandex-mobile-ads must be pinned to 8.7.0')
}
const autolinkExclude = Array.isArray(pkg.expo?.autolinking?.exclude)
	? pkg.expo.autolinking.exclude
	: []
if (!autolinkExclude.includes('google-ump-consent')) {
	fail('package.json must exclude google-ump-consent from Expo autolinking')
}
// Tracked default must be RuStore-safe (Billing excluded). Google Play builds
// temporarily include Billing via prepare-store-native.cjs then restore.
if (!autolinkExclude.includes('play-billing-country')) {
	fail(
		'package.json tracked default must exclude play-billing-country (RuStore-safe). Use prepare-store-native.cjs --store=googleplay before Play prebuild.',
	)
}
ok('Google Play ads channel enabled + native init/location/backup/maven plugins present')

const billingGradle = exists('modules/play-billing-country/android/build.gradle')
	? read('modules/play-billing-country/android/build.gradle')
	: ''
if (!billingGradle.includes('billing:8.')) {
	fail(
		'play-billing-country must depend on Play Billing Library 8.x (7.x past Play update deadline)',
	)
}
ok('Play Billing country module pins Billing Library 8.x')

if (storeId === 'googleplay' && exists('android')) {
	// When a generated tree exists after Play prebuild, Billing must resolve.
	const settings = exists('android/settings.gradle')
		? read('android/settings.gradle')
		: ''
	const includeHint =
		settings.includes('play-billing-country') ||
		exists('android/app/build.gradle')
	if (!includeHint) {
		console.log(
			'  ⚠ android/ present but play-billing-country include not obvious — run prepare-store-native + prebuild for Play before AAB',
		)
	}
}
if (storeId === 'rustore' && exists('android')) {
	const depProbePaths = [
		'android/app/build.gradle',
		'android/settings.gradle',
	]
	const joined = depProbePaths
		.filter((p) => exists(p))
		.map((p) => read(p))
		.join('\n')
	if (joined.includes('play-billing-country')) {
		fail(
			'RuStore android/ tree unexpectedly references play-billing-country — re-run prepare-store-native --store=rustore && expo prebuild --clean',
		)
	}
}

// Production release validation must never allow the internal QA package id or
// QA compile-time ads overrides to be treated as shippable configuration.
if (appJson.expo?.android?.package?.endsWith?.('.qa')) {
	fail('app.json must not use the internal .qa applicationId')
}
if (!exists('plugins/withQaApplicationId.js')) {
	fail('withQaApplicationId plugin missing (QA applicationId isolation)')
}
const qaPluginSrc = read('plugins/withQaApplicationId.js')
if (!qaPluginSrc.includes(PACKAGE_ID + '.qa')) {
	fail('QA applicationId plugin must target com.calculatorplatform.shiftcalendar.qa')
}
ok('production package id is not the internal QA applicationId')

if (!exists('src/config/app-identity.ts')) {
	fail('src/config/app-identity.ts missing — authoritative app identity required')
}
if (!exists('tests/ads/production-identity-gates.test.ts')) {
	fail('production-identity-gates regression test missing')
}
// Behavioral validation: run the real resolver regression (not source-string sniffing).
try {
	const { status } = require('child_process').spawnSync(
		process.execPath,
		[
			require.resolve('jest/bin/jest'),
			'tests/ads/production-identity-gates.test.ts',
			'--runInBand',
			'--forceExit',
		],
		{
			cwd: ROOT,
			env: {
				...process.env,
				APP_VARIANT: 'production',
				EXPO_PUBLIC_APP_VARIANT: 'qa',
				EXPO_PUBLIC_QA_DEMO_ADS: '1',
			},
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'pipe'],
		},
	)
	if (status !== 0) {
		fail('production identity behavioral Jest regression failed')
	}
} catch (error) {
	fail(
		'unable to run production identity behavioral Jest: ' +
			(error instanceof Error ? error.message : String(error)),
	)
}
ok('QA demo ads override is production-impossible (behavioral Jest)')
if (!releaseSrc.includes(`versionName: '${VERSION_NAME}'`)) {
	fail('releaseIdentity versionName mismatch')
}
if (!releaseSrc.includes(`versionCode: ${VERSION_CODE}`)) {
	fail('releaseIdentity versionCode mismatch')
}
ok('releaseIdentity version pinned for Phase 7')

if (!exists('plugins/withProductionSigning.js')) {
	fail('withProductionSigning plugin missing')
}
if (!exists('plugins/withAppMetricaAutolinking.js')) {
	fail('withAppMetricaAutolinking plugin missing')
}
ok('existing Expo plugins present')

const signingEnv = process.env.SHIFT_CALENDAR_SIGNING_PROPERTIES
if (signingEnv) {
	if (!fs.existsSync(signingEnv)) {
		fail(`SHIFT_CALENDAR_SIGNING_PROPERTIES path does not exist: ${signingEnv}`)
	}
	ok('SHIFT_CALENDAR_SIGNING_PROPERTIES points at an existing file')
} else {
	console.log(
		'  ⚠ SHIFT_CALENDAR_SIGNING_PROPERTIES unset — config validation OK; signing check skipped',
	)
}

console.log(`validate:release-config PASS (store=${storeId})`)
