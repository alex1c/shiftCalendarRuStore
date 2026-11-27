/**
 * Inventory Cyrillic string literals under src/ for Phase 4 localization.
 */
const fs = require('fs')
const path = require('path')

function walk (dir, acc = []) {
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name)
		if (entry.isDirectory()) walk(full, acc)
		else if (/\.(tsx?)$/.test(entry.name)) acc.push(full)
	}
	return acc
}

const files = walk(path.join(__dirname, '..', 'src'))
const re = /(['"`])([^'"`]*[А-Яа-яЁё][^'"`]*)\1/g
const byFile = {}
let total = 0
for (const file of files) {
	const text = fs.readFileSync(file, 'utf8')
	const hits = new Set()
	let match
	while ((match = re.exec(text))) {
		if (match[2].length < 160) hits.add(match[2])
	}
	if (hits.size > 0) {
		byFile[file] = [...hits]
		total += hits.size
	}
}

const ranked = Object.entries(byFile).sort((a, b) => b[1].length - a[1].length)
console.log(`files=${ranked.length} approx_strings=${total}`)
for (const [file, hits] of ranked.slice(0, 40)) {
	console.log(`${hits.length}\t${path.relative(process.cwd(), file)}`)
}

const out = path.join(__dirname, '..', 'docs', 'google-play', 'evidence', 'phase-4', 'cyrillic-inventory.json')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify(Object.fromEntries(ranked.map(([f, h]) => [path.relative(process.cwd(), f).replace(/\\/g, '/'), h])), null, 2))
console.log(`wrote ${out}`)
