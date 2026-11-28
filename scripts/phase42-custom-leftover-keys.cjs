/**
 * Remaining custom onboarding control strings for all catalogs.
 */
const fs = require('fs')
const path = require('path')
const dir = path.join(__dirname, '..', 'src', 'i18n', 'dictionaries')

const keys = {
	ru: {
		'custom.noHours': 'Без рабочего времени',
		'custom.moveLeft': 'Сдвинуть влево',
		'custom.moveRight': 'Сдвинуть вправо',
		'custom.duplicate': 'Копия',
		'custom.duplicateA11y': 'Дублировать',
		'custom.deleteItem': 'Удалить',
		'custom.scheduleName': 'Название графика',
		'custom.schedulePlaceholder': 'Мой график',
		'onboarding.cycleItem.deleteTitle': 'Удалить смену?',
		'onboarding.cycleItem.deleteBody': 'Элемент будет убран из цикла.',
	},
	en: {
		'custom.noHours': 'No working hours',
		'custom.moveLeft': 'Move left',
		'custom.moveRight': 'Move right',
		'custom.duplicate': 'Copy',
		'custom.duplicateA11y': 'Duplicate',
		'custom.deleteItem': 'Delete',
		'custom.scheduleName': 'Schedule name',
		'custom.schedulePlaceholder': 'My schedule',
		'onboarding.cycleItem.deleteTitle': 'Remove this shift?',
		'onboarding.cycleItem.deleteBody':
			'The step will be removed from the cycle.',
	},
}

for (const loc of ['de', 'es', 'fr', 'pt-BR', 'it', 'pl', 'tr', 'id']) {
	keys[loc] = { ...keys.en }
}

const files = {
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
	if (t.includes("'custom.noHours'")) {
		console.log('skip', file)
		continue
	}
	const block =
		'\n\t// Custom builder leftovers\n' +
		Object.entries(keys[loc])
			.map(([k, v]) => `\t'${k}': '${esc(v)}',`)
			.join('\n') +
		'\n'
	const at = t.lastIndexOf('\n}')
	if (at < 0) {
		throw new Error('no closing brace in ' + file)
	}
	t = t.slice(0, at) + block + t.slice(at)
	fs.writeFileSync(p, t)
	console.log('patched', file)
}
