const fs = require('fs')
const path = require('path')
const dir = path.join(__dirname, '..', 'src', 'i18n', 'dictionaries')
const keys = {
	ru: {
		'custom.editStepA11y': 'Изменить смену {index}, {name}',
		'custom.colorA11y': 'Цвет {token}',
	},
	en: {
		'custom.editStepA11y': 'Edit shift {index}, {name}',
		'custom.colorA11y': 'Color {token}',
	},
}
for (const loc of ['de', 'es', 'fr', 'pt-BR', 'it', 'pl', 'tr', 'id']) {
	keys[loc] = { ...keys.en }
}
const files = {
	ru: 'ru.ts',
	en: 'en.ts',
	de: 'de.ts',
	es: 'es.ts',
	fr: 'fr.ts',
	'pt-BR': 'pt-BR.ts',
	it: 'it.ts',
	pl: 'pl.ts',
	tr: 'tr.ts',
	id: 'id.ts',
}
function esc (v) {
	return v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
}
for (const [loc, file] of Object.entries(files)) {
	const p = path.join(dir, file)
	let t = fs.readFileSync(p, 'utf8')
	if (t.includes("'custom.editStepA11y'")) {
		console.log('skip', file)
		continue
	}
	const block =
		`\t'custom.editStepA11y': '${esc(keys[loc]['custom.editStepA11y'])}',\n` +
		`\t'custom.colorA11y': '${esc(keys[loc]['custom.colorA11y'])}',\n`
	const marker = "'custom.noHours'"
	const at = t.indexOf(marker)
	if (at >= 0) {
		const lineEnd = t.indexOf('\n', at)
		t = t.slice(0, lineEnd + 1) + block + t.slice(lineEnd + 1)
	} else {
		const at2 = t.lastIndexOf('\n}')
		t = t.slice(0, at2) + '\n' + block + t.slice(at2)
	}
	fs.writeFileSync(p, t)
	console.log('patched', file)
}
