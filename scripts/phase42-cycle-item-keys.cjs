/**
 * Inject CycleItemScreen localization keys into all catalogs.
 */
const fs = require('fs')
const path = require('path')
const dir = path.join(__dirname, '..', 'src', 'i18n', 'dictionaries')

const keys = {
	ru: {
		'onboarding.cycleItem.missing': 'Смена уже удалена.',
		'onboarding.cycleItem.back': 'Назад',
		'onboarding.cycleItem.step': 'Смена {index}',
		'onboarding.cycleItem.noHours': 'Без рабочего времени',
		'onboarding.cycleItem.replaceWith': 'Заменить на',
		'onboarding.cycleItem.day': 'Дневная',
		'onboarding.cycleItem.night': 'Ночная',
		'onboarding.cycleItem.off': 'Выходной',
		'onboarding.cycleItem.custom': 'Своя смена',
		'onboarding.cycleItem.editParams': 'Изменить параметры',
		'onboarding.cycleItem.delete': 'Удалить элемент',
	},
	en: {
		'onboarding.cycleItem.missing': 'This shift was already removed.',
		'onboarding.cycleItem.back': 'Back',
		'onboarding.cycleItem.step': 'Shift {index}',
		'onboarding.cycleItem.noHours': 'No working hours',
		'onboarding.cycleItem.replaceWith': 'Replace with',
		'onboarding.cycleItem.day': 'Day',
		'onboarding.cycleItem.night': 'Night',
		'onboarding.cycleItem.off': 'Day off',
		'onboarding.cycleItem.custom': 'Custom shift',
		'onboarding.cycleItem.editParams': 'Edit details',
		'onboarding.cycleItem.delete': 'Remove step',
	},
}

for (const loc of ['de', 'es', 'fr', 'pt-BR', 'it', 'pl', 'tr', 'id']) {
	keys[loc] = { ...keys.en }
}
keys.de['onboarding.cycleItem.replaceWith'] = 'Ersetzen durch'
keys.de['onboarding.cycleItem.delete'] = 'Schritt entfernen'
keys.es['onboarding.cycleItem.replaceWith'] = 'Reemplazar por'
keys.fr['onboarding.cycleItem.replaceWith'] = 'Remplacer par'
keys['pt-BR']['onboarding.cycleItem.replaceWith'] = 'Substituir por'
keys.it['onboarding.cycleItem.replaceWith'] = 'Sostituisci con'
keys.pl['onboarding.cycleItem.replaceWith'] = 'Zastąp przez'
keys.tr['onboarding.cycleItem.replaceWith'] = 'Şununla değiştir'
keys.id['onboarding.cycleItem.replaceWith'] = 'Ganti dengan'
keys.id['onboarding.cycleItem.delete'] = 'Hapus langkah'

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
	if (t.includes("'onboarding.cycleItem.missing'")) {
		console.log('skip', file)
		continue
	}
	const block =
		'\n\t// Cycle item editor\n' +
		Object.entries(keys[loc])
			.map(([k, v]) => `\t'${k}': '${esc(v)}',`)
			.join('\n') +
		'\n'
	const anchor = t.indexOf("'onboarding.cycleItem.title'")
	if (anchor < 0) {
		throw new Error('missing cycleItem.title in ' + file)
	}
	const lineEnd = t.indexOf('\n', anchor)
	t = t.slice(0, lineEnd + 1) + block + t.slice(lineEnd + 1)
	fs.writeFileSync(p, t)
	console.log('patched', file)
}
