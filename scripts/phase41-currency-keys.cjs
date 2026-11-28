/**
 * Add currency.changeConfirm* keys to every locale catalog.
 */
const fs = require('fs')
const path = require('path')

const dir = path.join(__dirname, '..', 'src', 'i18n', 'dictionaries')
const keys = {
	ru: {
		title: 'Сменить валюту?',
		body: 'Суммы в настройках оплаты не конвертируются. Числа останутся теми же, но будут показаны как {code}.',
	},
	en: {
		title: 'Change currency?',
		body: 'Pay amounts are not converted. The same numbers will be shown as {code}.',
	},
	de: {
		title: 'Währung ändern?',
		body: 'Beträge werden nicht umgerechnet. Dieselben Zahlen werden als {code} angezeigt.',
	},
	es: {
		title: '¿Cambiar moneda?',
		body: 'Los importes no se convierten. Los mismos números se mostrarán como {code}.',
	},
	fr: {
		title: 'Changer de devise ?',
		body: 'Les montants ne sont pas convertis. Les mêmes chiffres s’afficheront en {code}.',
	},
	'pt-BR': {
		title: 'Alterar moeda?',
		body: 'Os valores não são convertidos. Os mesmos números serão exibidos como {code}.',
	},
	it: {
		title: 'Cambiare valuta?',
		body: 'Gli importi non vengono convertiti. Gli stessi numeri verranno mostrati come {code}.',
	},
	pl: {
		title: 'Zmienić walutę?',
		body: 'Kwoty nie są przeliczane. Te same liczby będą wyświetlane jako {code}.',
	},
	tr: {
		title: 'Para birimi değiştirilsin mi?',
		body: 'Tutarlar dönüştürülmez. Aynı sayılar {code} olarak gösterilir.',
	},
	id: {
		title: 'Ubah mata uang?',
		body: 'Jumlah tidak dikonversi. Angka yang sama akan ditampilkan sebagai {code}.',
	},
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

function escapeValue (value) {
	return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
}

for (const [loc, file] of Object.entries(files)) {
	const filePath = path.join(dir, file)
	let text = fs.readFileSync(filePath, 'utf8')
	if (text.includes("'currency.changeConfirmTitle'")) {
		console.log('skip', file)
		continue
	}
	const block =
		`\t'currency.changeConfirmTitle': '${escapeValue(keys[loc].title)}',\n` +
		`\t'currency.changeConfirmBody': '${escapeValue(keys[loc].body)}',\n`
	const marker = "'currency.disclaimer'"
	const idx = text.indexOf(marker)
	if (idx < 0) {
		throw new Error('missing disclaimer in ' + file)
	}
	// Insert after the disclaimer entry (handle multi-line string values).
	let cursor = text.indexOf('\n', idx) + 1
	while (cursor < text.length) {
		const line = text.slice(cursor, text.indexOf('\n', cursor) + 1)
		if (/^\t'[a-zA-Z]/.test(line) || /^\t\/\//.test(line) || line.trim() === '}') {
			break
		}
		cursor = text.indexOf('\n', cursor) + 1
		if (cursor <= 0) {
			break
		}
	}
	text = text.slice(0, cursor) + block + text.slice(cursor)
	fs.writeFileSync(filePath, text)
	console.log('patched', file)
}
