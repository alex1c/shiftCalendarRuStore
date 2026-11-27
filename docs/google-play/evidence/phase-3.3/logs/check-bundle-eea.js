const fs = require('fs')
const path = process.argv[2]
const b = fs.readFileSync(path, 'utf8')
const markers = [
	'EXPO_PUBLIC_PRIVACY_REGION',
	'process.env.EXPO_PUBLIC_PRIVACY_REGION',
	'"EEA"',
	"'EEA'",
	'CONSENT_REQUIRED',
	'STANDARD_AD_SUPPORTED',
]
for (const m of markers) {
	const i = b.indexOf(m)
	console.log(m, 'idx=', i)
	if (i >= 0) {
		console.log('  ctx=', JSON.stringify(b.slice(Math.max(0, i - 40), i + m.length + 60)))
	}
}
// Metro often inlines as a string literal assigned once
const re = /EXPO_PUBLIC_PRIVACY_REGION["']?\s*[:=]\s*["']([^"']*)["']/g
let hit
while ((hit = re.exec(b))) {
	console.log('ASSIGN', hit[0])
}
