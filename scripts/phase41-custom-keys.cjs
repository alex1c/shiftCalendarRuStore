const fs = require('fs')
const path = require('path')
const dir = path.join(__dirname, '..', 'src', 'i18n', 'dictionaries')
const keys = {
	ru: {
		'custom.title': 'Создайте свой цикл',
		'custom.subtitle': 'Добавьте смены в том порядке, в котором они повторяются.',
		'custom.cycleMeta': 'Цикл: {count} · не больше {max}',
		'custom.empty': 'Пока пусто',
		'custom.addDay': '+ День',
		'custom.addNight': '+ Ночь',
		'custom.addOff': '+ Выходной',
		'custom.addCustom': '+ Своя смена',
		'custom.alertTitle': 'Цикл',
		'custom.shiftTitle': 'Своя смена',
		'custom.fieldName': 'Название',
		'custom.fieldShort': 'Коротко',
		'custom.startTime': 'Время начала',
		'custom.endTime': 'Время окончания',
		'custom.breakMinutes': 'Перерыв, минут',
		'custom.color': 'Цвет',
		'custom.namePlaceholder': 'Вечерняя',
		'custom.shortPlaceholder': 'Вч',
	},
	en: {
		'custom.title': 'Build your cycle',
		'custom.subtitle': 'Add shifts in the order they repeat.',
		'custom.cycleMeta': 'Cycle: {count} · max {max}',
		'custom.empty': 'Empty so far',
		'custom.addDay': '+ Day',
		'custom.addNight': '+ Night',
		'custom.addOff': '+ Day off',
		'custom.addCustom': '+ Custom shift',
		'custom.alertTitle': 'Cycle',
		'custom.shiftTitle': 'Custom shift',
		'custom.fieldName': 'Name',
		'custom.fieldShort': 'Short',
		'custom.startTime': 'Start time',
		'custom.endTime': 'End time',
		'custom.breakMinutes': 'Break, minutes',
		'custom.color': 'Color',
		'custom.namePlaceholder': 'Evening',
		'custom.shortPlaceholder': 'Ev',
	},
}
// Non-EN/RU reuse EN for completeness (titles refined later).
for (const loc of ['de','es','fr','pt-BR','it','pl','tr','id']) {
	keys[loc] = { ...keys.en }
}
keys.de['custom.title'] = 'Eigenen Zyklus erstellen'
keys.de['custom.shiftTitle'] = 'Eigene Schicht'
keys.es['custom.title'] = 'Crea tu ciclo'
keys.fr['custom.title'] = 'Créez votre cycle'
keys['pt-BR']['custom.title'] = 'Monte seu ciclo'
keys.it['custom.title'] = 'Crea il tuo ciclo'
keys.pl['custom.title'] = 'Utwórz własny cykl'
keys.tr['custom.title'] = 'Kendi döngünüzü oluşturun'
keys.id['custom.title'] = 'Buat siklus Anda'

const files = {ru:'ru.ts',en:'en.ts',de:'de.ts',es:'es.ts',fr:'fr.ts','pt-BR':'pt-BR.ts',it:'it.ts',pl:'pl.ts',tr:'tr.ts',id:'id.ts'}
function esc(v){return v.replace(/\\/g,'\\\\').replace(/'/g,"\\'")}
for (const [loc,file] of Object.entries(files)) {
	const p=path.join(dir,file)
	let t=fs.readFileSync(p,'utf8')
	if (t.includes("'custom.title'")) { console.log('skip',file); continue }
	const block='\n\t// Custom cycle builder\n'+Object.entries(keys[loc]).map(([k,v])=>`\t'${k}': '${esc(v)}',`).join('\n')+'\n'
	const i=t.indexOf("'preset.customCard'")
	const at=i>=0?i:t.lastIndexOf('} as const')
	if (at<0) throw new Error(file)
	t=t.slice(0,at)+block+t.slice(at)
	fs.writeFileSync(p,t)
	console.log('patched',file)
}
