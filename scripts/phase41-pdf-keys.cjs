/**
 * Add PDF summary / common-off / combined-hint keys to every locale catalog.
 */
const fs = require('fs')
const path = require('path')

const dir = path.join(__dirname, '..', 'src', 'i18n', 'dictionaries')

const keys = {
	ru: {
		'pdf.summary.workShifts': 'Смен',
		'pdf.summary.workHours': 'Рабочих часов',
		'pdf.summary.offDays': 'Выходных',
		'pdf.summary.vacation': 'Отпуск',
		'pdf.summary.sick': 'Больничный',
		'pdf.summary.dayOff': 'Отгул',
		'pdf.summary.extraShifts': 'Доп. смены',
		'pdf.summary.overtime': 'Переработка',
		'pdf.commonOff': 'Общие выходные: {count}',
		'pdf.combinedHint':
			'В каждой ячейке: первая строка — {primary}, вторая — {secondary}.',
	},
	en: {
		'pdf.summary.workShifts': 'Shifts',
		'pdf.summary.workHours': 'Work hours',
		'pdf.summary.offDays': 'Days off',
		'pdf.summary.vacation': 'Vacation',
		'pdf.summary.sick': 'Sick leave',
		'pdf.summary.dayOff': 'Time off',
		'pdf.summary.extraShifts': 'Extra shifts',
		'pdf.summary.overtime': 'Overtime',
		'pdf.commonOff': 'Shared days off: {count}',
		'pdf.combinedHint':
			'In each cell: first line — {primary}, second — {secondary}.',
	},
	de: {
		'pdf.summary.workShifts': 'Schichten',
		'pdf.summary.workHours': 'Arbeitsstunden',
		'pdf.summary.offDays': 'Freie Tage',
		'pdf.summary.vacation': 'Urlaub',
		'pdf.summary.sick': 'Krankheit',
		'pdf.summary.dayOff': 'Freistellung',
		'pdf.summary.extraShifts': 'Zusatzschichten',
		'pdf.summary.overtime': 'Überstunden',
		'pdf.commonOff': 'Gemeinsame freie Tage: {count}',
		'pdf.combinedHint':
			'In jeder Zelle: erste Zeile — {primary}, zweite — {secondary}.',
	},
	es: {
		'pdf.summary.workShifts': 'Turnos',
		'pdf.summary.workHours': 'Horas de trabajo',
		'pdf.summary.offDays': 'Días libres',
		'pdf.summary.vacation': 'Vacaciones',
		'pdf.summary.sick': 'Baja',
		'pdf.summary.dayOff': 'Asueto',
		'pdf.summary.extraShifts': 'Turnos extra',
		'pdf.summary.overtime': 'Horas extra',
		'pdf.commonOff': 'Días libres comunes: {count}',
		'pdf.combinedHint':
			'En cada celda: primera línea — {primary}, segunda — {secondary}.',
	},
	fr: {
		'pdf.summary.workShifts': 'Shifts',
		'pdf.summary.workHours': 'Heures de travail',
		'pdf.summary.offDays': 'Jours de repos',
		'pdf.summary.vacation': 'Congés',
		'pdf.summary.sick': 'Arrêt maladie',
		'pdf.summary.dayOff': 'Repos',
		'pdf.summary.extraShifts': 'Shifts supplémentaires',
		'pdf.summary.overtime': 'Heures supplémentaires',
		'pdf.commonOff': 'Jours de repos communs : {count}',
		'pdf.combinedHint':
			'Dans chaque case : première ligne — {primary}, seconde — {secondary}.',
	},
	'pt-BR': {
		'pdf.summary.workShifts': 'Plantões',
		'pdf.summary.workHours': 'Horas de trabalho',
		'pdf.summary.offDays': 'Folgas',
		'pdf.summary.vacation': 'Férias',
		'pdf.summary.sick': 'Atestado',
		'pdf.summary.dayOff': 'Folga extra',
		'pdf.summary.extraShifts': 'Plantões extras',
		'pdf.summary.overtime': 'Hora extra',
		'pdf.commonOff': 'Folgas em comum: {count}',
		'pdf.combinedHint':
			'Em cada célula: primeira linha — {primary}, segunda — {secondary}.',
	},
	it: {
		'pdf.summary.workShifts': 'Turni',
		'pdf.summary.workHours': 'Ore di lavoro',
		'pdf.summary.offDays': 'Giorni liberi',
		'pdf.summary.vacation': 'Ferie',
		'pdf.summary.sick': 'Malattia',
		'pdf.summary.dayOff': 'Permesso',
		'pdf.summary.extraShifts': 'Turni extra',
		'pdf.summary.overtime': 'Straordinari',
		'pdf.commonOff': 'Giorni liberi condivisi: {count}',
		'pdf.combinedHint':
			'In ogni cella: prima riga — {primary}, seconda — {secondary}.',
	},
	pl: {
		'pdf.summary.workShifts': 'Zmiany',
		'pdf.summary.workHours': 'Godziny pracy',
		'pdf.summary.offDays': 'Dni wolne',
		'pdf.summary.vacation': 'Urlop',
		'pdf.summary.sick': 'L4',
		'pdf.summary.dayOff': 'Wolne',
		'pdf.summary.extraShifts': 'Dodatkowe zmiany',
		'pdf.summary.overtime': 'Nadgodziny',
		'pdf.commonOff': 'Wspólne dni wolne: {count}',
		'pdf.combinedHint':
			'W każdej komórce: pierwszy wiersz — {primary}, drugi — {secondary}.',
	},
	tr: {
		'pdf.summary.workShifts': 'Vardiyalar',
		'pdf.summary.workHours': 'Çalışma saatleri',
		'pdf.summary.offDays': 'İzin günleri',
		'pdf.summary.vacation': 'İzin',
		'pdf.summary.sick': 'Hastalık',
		'pdf.summary.dayOff': 'İdari izin',
		'pdf.summary.extraShifts': 'Ek vardiyalar',
		'pdf.summary.overtime': 'Fazla mesai',
		'pdf.commonOff': 'Ortak izin günleri: {count}',
		'pdf.combinedHint':
			'Her hücrede: ilk satır — {primary}, ikinci — {secondary}.',
	},
	id: {
		'pdf.summary.workShifts': 'Shift',
		'pdf.summary.workHours': 'Jam kerja',
		'pdf.summary.offDays': 'Hari libur',
		'pdf.summary.vacation': 'Cuti',
		'pdf.summary.sick': 'Sakit',
		'pdf.summary.dayOff': 'Libur tambahan',
		'pdf.summary.extraShifts': 'Shift tambahan',
		'pdf.summary.overtime': 'Lembur',
		'pdf.commonOff': 'Hari libur bersama: {count}',
		'pdf.combinedHint':
			'Di setiap sel: baris pertama — {primary}, kedua — {secondary}.',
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
	if (text.includes("'pdf.summary.workShifts'")) {
		console.log('skip', file)
		continue
	}
	const entries = Object.entries(keys[loc])
		.map(([k, v]) => `\t'${k}': '${escapeValue(v)}',`)
		.join('\n')
	const block = `\n\t// PDF summary semantics\n${entries}\n`
	const marker = "'pdf.shareSubject'"
	const idx = text.indexOf(marker)
	if (idx < 0) {
		throw new Error('missing pdf.shareSubject in ' + file)
	}
	const lineEnd = text.indexOf('\n', idx) + 1
	text = text.slice(0, lineEnd) + block + text.slice(lineEnd)
	fs.writeFileSync(filePath, text)
	console.log('patched', file)
}
