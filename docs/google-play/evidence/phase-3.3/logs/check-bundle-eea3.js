const fs = require('fs')
const b = fs.readFileSync(process.argv[2], 'utf8')
const keys = [
	'EXPO_PUBLIC_APP_VARIANT',
	'EXPO_PUBLIC_QA_DEMO_ADS',
	'EXPO_PUBLIC_PRIVACY_REGION',
	'EXPO_PUBLIC_QA_LAUNCH_THRESHOLD',
	'compile-time inlining',
	'silently falls back',
]
for (const k of keys) {
	const j = b.indexOf(k)
	console.log(k, j >= 0 ? j : 'MISS')
	if (j >= 0) console.log(' ', JSON.stringify(b.slice(j - 40, j + 80)))
}
// After inlining, APP_VARIANT often becomes the literal "qa"
const patterns = ['"qa"', "'qa'", '"EEA"', "'EEA'", '"1"', 'demo ads']
for (const p of patterns) {
	let i = 0
	let c = 0
	while (c < 5) {
		const j = b.indexOf(p, i)
		if (j < 0) break
		const ctx = b.slice(Math.max(0, j - 50), j + 50)
		if (/variant|APP_|DEMO|PRIVACY|REGION|ads/i.test(ctx) || p.includes('EEA')) {
			console.log('HIT', p, j, JSON.stringify(ctx))
			c++
		}
		i = j + p.length
		if (i > b.length) break
		// avoid infinite on common tokens
		if (p === '"1"' || p === '"qa"') {
			if (c === 0 && i > 500000) break
		}
	}
}

// Extract the body around readExplicit by searching unique comment substring
const marker = 'Region taken from explicit'
const m = b.indexOf(marker)
console.log('marker', m)
if (m >= 0) console.log(JSON.stringify(b.slice(m - 200, m + 200)))
