/**
 * Toggle play-billing-country Expo autolinking exclude.
 *
 * RuStore / default: exclude (no BillingClient in RuStore APK).
 * Google Play: include so getBillingConfigAsync is available.
 *
 * Usage:
 *   node scripts/set-play-billing-autolink.cjs --store=googleplay
 *   node scripts/set-play-billing-autolink.cjs --store=rustore
 */
const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, '..')
const pkgPath = path.join(root, 'package.json')
const storeArg = process.argv.find((a) => a.startsWith('--store='))
const store = (storeArg ? storeArg.slice('--store='.length) : 'rustore')
	.trim()
	.toLowerCase()

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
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
fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8')
console.log(
	`autolinking.exclude = ${JSON.stringify(pkg.expo.autolinking.exclude)} (store=${store})`,
)
