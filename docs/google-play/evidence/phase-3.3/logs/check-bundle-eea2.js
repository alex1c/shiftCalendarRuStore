const fs = require('fs')
const b = fs.readFileSync(process.argv[2], 'utf8')

// After Metro inlining, process.env.EXPO_PUBLIC_PRIVACY_REGION becomes a literal.
const needles = [
	'parsePrivacyRegionCode(',
	'readExplicitPrivacyRegionFromEnv',
	'EEA_UK_CH',
	'UNKNOWN_REGION_RESTRICTED',
	'explicit EXPO_PUBLIC',
]
for (const n of needles) {
	let from = 0
	let count = 0
	while (count < 3) {
		const i = b.indexOf(n, from)
		if (i < 0) break
		console.log('---', n, 'at', i)
		console.log(JSON.stringify(b.slice(Math.max(0, i - 60), i + 120)))
		from = i + n.length
		count++
	}
	if (count === 0) console.log('MISS', n)
}

// Look for string "EEA" as standalone token near privacy
const re = /[^A-Za-z0-9_]EEA[^A-Za-z0-9_]/g
let m
let c = 0
while ((m = re.exec(b)) && c < 15) {
	console.log('EEAtok', m.index, JSON.stringify(b.slice(m.index - 20, m.index + 40)))
	c++
}
