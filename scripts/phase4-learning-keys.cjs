/**
 * One-shot helper: merge learning.* tutorial keys into every locale catalog.
 * Run: node scripts/phase4-learning-keys.cjs
 */
const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, '..', 'src', 'i18n', 'dictionaries')

const LEARNING = {
	ru: {
		'learning.lead':
			'Краткий справочник по основным возможностям. Открывайте его в любое время — данные графика не меняются.',
		'learning.pathLabel': 'Путь: {path}',
		'learning.section.your_schedule.title': 'Ваш график',
		'learning.section.your_schedule.p1':
			'Выберите готовый график или создайте свой цикл смен. Укажите дату начала — приложение автоматически рассчитает календарь вперёд и назад.',
		'learning.section.your_schedule.p2':
			'Цикл повторяется снова и снова: не нужно вводить каждый месяц вручную.',
		'learning.section.your_schedule.b1':
			'Готовые варианты: 2/2, 3/3, 5/2, День → Ночь → 48',
		'learning.section.your_schedule.b2': 'Или свой цикл под вашу работу',
		'learning.section.calendar.title': 'Календарь',
		'learning.section.calendar.p1':
			'На дне видно тип смены: Д — дневная, Н — ночная, В — выходной.',
		'learning.section.calendar.p2':
			'Нажмите на день, чтобы увидеть смену, время работы и длительность.',
		'learning.section.calendar.b1':
			'Стрелки меняют месяц, кнопка «Сегодня» возвращает к текущей дате',
		'learning.section.calendar.b2':
			'Под календарём — карточка дня, следующая смена и итог месяца',
		'learning.section.edit_day.title': 'Изменить отдельный день',
		'learning.section.edit_day.p1':
			'Изменение одного дня не сдвигает основной цикл.',
		'learning.section.edit_day.p2':
			'«Вернуть по графику» удаляет ручное изменение и снова показывает смену из цикла.',
		'learning.section.edit_day.b1': 'Дневная, ночная, выходной',
		'learning.section.edit_day.b2': 'Отпуск, больничный, отгул',
		'learning.section.edit_day.b3':
			'Дополнительная смена, переработка, другой вариант',
		'learning.section.edit_day.b4': 'Можно добавить заметку',
		'learning.section.family_schedules.title': 'Графики семьи',
		'learning.section.family_schedules.p1':
			'Добавьте график мужа, жены, другого близкого или второй работы. Каждый график хранится отдельно — со своим циклом и изменениями.',
		'learning.section.family_schedules.p2':
			'Это несколько графиков внутри этого приложения на устройстве. Они не синхронизируются с другими телефонами.',
		'learning.section.family_schedules.b1':
			'Примеры названий: Я, Марина, Подработка',
		'learning.section.combined_calendar.title': 'Совместный календарь',
		'learning.section.combined_calendar.p1':
			'Сравните два графика на одном календаре и быстро найдите дни, когда вы оба свободны.',
		'learning.section.combined_calendar.p2':
			'Сначала добавьте второй график. Затем откройте совместный режим в календаре.',
		'learning.section.combined_calendar.p3':
			'В одной дате видны обе смены, есть легенда профилей, считаются общие выходные. Учитываются ручные изменения дней, включая отпуск и дополнительные смены.',
		'learning.section.share_schedule.title': 'Поделиться графиком',
		'learning.section.share_schedule.p1':
			'Откройте нужный месяц и нажмите «Поделиться». Приложение создаст PDF, который можно сохранить или отправить через другое приложение.',
		'learning.section.share_schedule.p2':
			'Экспортируется выбранный месяц, а не обязательно текущий. Ручные изменения учитываются.',
		'learning.section.share_schedule.p3':
			'Можно поделиться графиком другого профиля. В режиме «Совместный» PDF включает два графика и общие выходные.',
		'learning.section.today.title': 'Сегодня',
		'learning.section.today.p1':
			'Экран «Сегодня» показывает текущую смену, сколько осталось до начала или до конца, следующую смену и завтра.',
		'learning.section.today.p2':
			'Отсюда можно изменить сегодняшний день или открыть его в календаре.',
		'learning.section.statistics.title': 'Статистика',
		'learning.section.statistics.p1':
			'Выберите период и посмотрите, сколько смен и часов уже накопилось.',
		'learning.section.statistics.b1':
			'Периоды: 7 дней, 30 дней, 90 дней, месяц, год, всё',
		'learning.section.statistics.b2':
			'Считаются смены, часы, дневные и ночные, выходные',
		'learning.section.statistics.b3':
			'Отдельно: отпуск, больничный, доп. смены, переработка',
		'learning.section.salary.title': 'Расчёт зарплаты',
		'learning.section.salary.p1':
			'Укажите почасовую ставку или ставку за смену, ночную надбавку, переработку и дополнительную смену.',
		'learning.section.salary.p2':
			'Расчёт ориентировочный и не является расчётным листком работодателя.',
		'learning.section.salary.p3':
			'Отпускные, больничные выплаты и налоги приложение не считает.',
		'learning.section.notifications.title': 'Уведомления',
		'learning.section.notifications.p1':
			'Можно выбрать время напоминания о смене — максимум два напоминания.',
		'learning.section.notifications.p2':
			'Уведомления относятся к основному графику. Чтобы они работали, нужно разрешить их в Android.',
		'learning.section.backup.title': 'Резервная копия',
		'learning.section.backup.p1':
			'Создайте резервную копию перед сменой телефона или важными изменениями.',
		'learning.section.backup.p2':
			'Сохраняются графики, ручные изменения, зарплата и настройки уведомлений.',
		'learning.section.backup.p3':
			'Восстановление заменяет текущие данные данными из резервной копии.',
		'learning.route.calendar': 'Календарь',
		'learning.route.pickDay': 'Выбрать день',
		'learning.route.editDay': 'Изменить день',
		'learning.route.more': 'Ещё',
		'learning.route.mySchedules': 'Мои графики',
		'learning.route.addSchedule': 'Добавить график',
		'learning.route.moreMySchedules': 'Ещё → Мои графики',
		'learning.route.calendarCombined': 'Календарь → Совместный',
		'learning.route.targetMonth': 'Нужный месяц',
		'learning.route.share': 'Поделиться',
		'learning.route.pdf': 'PDF',
		'learning.route.today': 'Сегодня',
		'learning.route.statistics': 'Статистика',
		'learning.route.salary': 'Оплата и зарплата',
		'learning.route.notifications': 'Уведомления',
		'learning.route.backup': 'Резервная копия',
	},
	en: {
		'learning.lead':
			'A short guide to the main features. Open it anytime — your schedule data is never changed from here.',
		'learning.pathLabel': 'Path: {path}',
		'learning.section.your_schedule.title': 'Your schedule',
		'learning.section.your_schedule.p1':
			'Pick a ready-made schedule or create your own shift cycle. Set a start date — the app calculates the calendar forward and back automatically.',
		'learning.section.your_schedule.p2':
			'The cycle repeats forever: you do not need to enter each month by hand.',
		'learning.section.your_schedule.b1':
			'Presets: 2/2, 3/3, 5/2, Day → Night → 48',
		'learning.section.your_schedule.b2': 'Or a custom cycle for your job',
		'learning.section.calendar.title': 'Calendar',
		'learning.section.calendar.p1':
			'Each day shows the shift type: D — day, N — night, O — day off.',
		'learning.section.calendar.p2':
			'Tap a day to see the shift, working hours and duration.',
		'learning.section.calendar.b1':
			'Arrows change the month; Today jumps to the current date',
		'learning.section.calendar.b2':
			'Below the grid: day card, next shift and month totals',
		'learning.section.edit_day.title': 'Edit a single day',
		'learning.section.edit_day.p1':
			'Changing one day does not shift the main cycle.',
		'learning.section.edit_day.p2':
			'“Reset to schedule” removes the manual change and shows the cycle shift again.',
		'learning.section.edit_day.b1': 'Day, night, day off',
		'learning.section.edit_day.b2': 'Vacation, sick leave, time off',
		'learning.section.edit_day.b3': 'Extra shift, overtime, other',
		'learning.section.edit_day.b4': 'You can add a note',
		'learning.section.family_schedules.title': 'Family schedules',
		'learning.section.family_schedules.p1':
			'Add a partner’s schedule, a relative, or a second job. Each schedule is stored separately with its own cycle and overrides.',
		'learning.section.family_schedules.p2':
			'These are multiple schedules inside this app on this device. They do not sync to other phones.',
		'learning.section.family_schedules.b1':
			'Example names: Me, Marina, Side job',
		'learning.section.combined_calendar.title': 'Combined calendar',
		'learning.section.combined_calendar.p1':
			'Compare two schedules on one calendar and quickly find days when you are both free.',
		'learning.section.combined_calendar.p2':
			'First add a second schedule. Then open combined mode in the calendar.',
		'learning.section.combined_calendar.p3':
			'One date shows both shifts, a profile legend and shared days off. Manual day changes including vacation and extra shifts are included.',
		'learning.section.share_schedule.title': 'Share a schedule',
		'learning.section.share_schedule.p1':
			'Open the month you need and tap Share. The app builds a PDF you can save or send with another app.',
		'learning.section.share_schedule.p2':
			'The selected month is exported — not necessarily the current one. Manual changes are included.',
		'learning.section.share_schedule.p3':
			'You can share another profile’s schedule. In Combined mode the PDF includes both schedules and shared days off.',
		'learning.section.today.title': 'Today',
		'learning.section.today.p1':
			'Today shows the current shift, time left until start or end, the next shift and tomorrow.',
		'learning.section.today.p2':
			'From here you can edit today or open it in the calendar.',
		'learning.section.statistics.title': 'Statistics',
		'learning.section.statistics.p1':
			'Pick a period and see how many shifts and hours you have accumulated.',
		'learning.section.statistics.b1':
			'Periods: 7 days, 30 days, 90 days, month, year, all',
		'learning.section.statistics.b2':
			'Counts shifts, hours, day and night work, days off',
		'learning.section.statistics.b3':
			'Separate: vacation, sick leave, extra shifts, overtime',
		'learning.section.salary.title': 'Pay estimate',
		'learning.section.salary.p1':
			'Enter an hourly or per-shift rate, night premium, overtime and extra-shift pay.',
		'learning.section.salary.p2':
			'The estimate is approximate and is not an employer payslip.',
		'learning.section.salary.p3':
			'The app does not calculate vacation pay, sick pay or taxes.',
		'learning.section.notifications.title': 'Notifications',
		'learning.section.notifications.p1':
			'Choose when to be reminded about a shift — up to two reminders.',
		'learning.section.notifications.p2':
			'Reminders follow the primary schedule. Android must allow notifications for them to fire.',
		'learning.section.backup.title': 'Backup',
		'learning.section.backup.p1':
			'Create a backup before changing phones or making major edits.',
		'learning.section.backup.p2':
			'Schedules, manual changes, pay settings and notification settings are saved.',
		'learning.section.backup.p3':
			'Restore replaces current data with the backup contents.',
		'learning.route.calendar': 'Calendar',
		'learning.route.pickDay': 'Pick a day',
		'learning.route.editDay': 'Edit day',
		'learning.route.more': 'More',
		'learning.route.mySchedules': 'My schedules',
		'learning.route.addSchedule': 'Add schedule',
		'learning.route.moreMySchedules': 'More → My schedules',
		'learning.route.calendarCombined': 'Calendar → Combined',
		'learning.route.targetMonth': 'Target month',
		'learning.route.share': 'Share',
		'learning.route.pdf': 'PDF',
		'learning.route.today': 'Today',
		'learning.route.statistics': 'Statistics',
		'learning.route.salary': 'Pay & salary',
		'learning.route.notifications': 'Notifications',
		'learning.route.backup': 'Backup',
	},
}

// Non-EN locales reuse EN as a complete baseline; refine high-visibility titles.
const LOCALIZED_OVERRIDES = {
	de: {
		'learning.lead':
			'Kurzer Überblick der wichtigsten Funktionen. Jederzeit öffnen — Ihre Schichtdaten ändern sich hier nicht.',
		'learning.section.your_schedule.title': 'Ihr Schichtplan',
		'learning.section.calendar.title': 'Kalender',
		'learning.section.edit_day.title': 'Einzelnen Tag ändern',
		'learning.section.family_schedules.title': 'Familienpläne',
		'learning.section.combined_calendar.title': 'Gemeinsamer Kalender',
		'learning.section.share_schedule.title': 'Plan teilen',
		'learning.section.today.title': 'Heute',
		'learning.section.statistics.title': 'Statistik',
		'learning.section.salary.title': 'Lohnschätzung',
		'learning.section.notifications.title': 'Benachrichtigungen',
		'learning.section.backup.title': 'Sicherung',
		'learning.route.calendar': 'Kalender',
		'learning.route.more': 'Mehr',
		'learning.route.today': 'Heute',
		'learning.route.statistics': 'Statistik',
		'learning.route.backup': 'Sicherung',
		'learning.section.salary.p2':
			'Die Schätzung ist ungefähr und kein Arbeitgeber-Lohnzettel.',
		'learning.section.share_schedule.p2':
			'Exportiert wird der ausgewählte Monat — nicht zwingend der aktuelle. Manuelle Änderungen sind enthalten.',
		'learning.section.family_schedules.p2':
			'Mehrere Pläne in dieser App auf diesem Gerät. Keine Synchronisation mit anderen Telefonen.',
		'learning.section.combined_calendar.p2':
			'Zuerst einen zweiten Plan hinzufügen. Dann den gemeinsamen Modus im Kalender öffnen.',
	},
	es: {
		'learning.section.your_schedule.title': 'Tu horario',
		'learning.section.calendar.title': 'Calendario',
		'learning.section.edit_day.title': 'Editar un día',
		'learning.section.family_schedules.title': 'Horarios familiares',
		'learning.section.combined_calendar.title': 'Calendario conjunto',
		'learning.section.share_schedule.title': 'Compartir horario',
		'learning.section.today.title': 'Hoy',
		'learning.section.statistics.title': 'Estadísticas',
		'learning.section.salary.title': 'Estimación de paga',
		'learning.section.notifications.title': 'Notificaciones',
		'learning.section.backup.title': 'Copia de seguridad',
		'learning.route.calendar': 'Calendario',
		'learning.route.more': 'Más',
		'learning.route.today': 'Hoy',
		'learning.section.salary.p2':
			'El cálculo es orientativo y no es una nómina del empleador.',
		'learning.section.share_schedule.p2':
			'Se exporta el mes seleccionado, no necesariamente el actual. Se incluyen cambios manuales.',
		'learning.section.family_schedules.p2':
			'Son varios horarios dentro de esta app en este dispositivo. No se sincronizan con otros teléfonos.',
		'learning.section.combined_calendar.p2':
			'Primero añade un segundo horario. Luego abre el modo conjunto en el calendario.',
	},
	fr: {
		'learning.section.your_schedule.title': 'Votre planning',
		'learning.section.calendar.title': 'Calendrier',
		'learning.section.edit_day.title': 'Modifier un jour',
		'learning.section.family_schedules.title': 'Plannings familiaux',
		'learning.section.combined_calendar.title': 'Calendrier partagé',
		'learning.section.share_schedule.title': 'Partager le planning',
		'learning.section.today.title': "Aujourd'hui",
		'learning.section.statistics.title': 'Statistiques',
		'learning.section.salary.title': 'Estimation de paie',
		'learning.section.notifications.title': 'Notifications',
		'learning.section.backup.title': 'Sauvegarde',
		'learning.route.calendar': 'Calendrier',
		'learning.route.more': 'Plus',
		'learning.route.today': "Aujourd'hui",
		'learning.section.salary.p2':
			"Le calcul est indicatif et n'est pas un bulletin de paie employeur.",
		'learning.section.share_schedule.p2':
			'Le mois sélectionné est exporté — pas forcément le mois en cours. Les modifications manuelles sont incluses.',
		'learning.section.family_schedules.p2':
			'Plusieurs plannings dans cette appli sur cet appareil. Pas de synchronisation avec d’autres téléphones.',
		'learning.section.combined_calendar.p2':
			"Ajoutez d'abord un second planning. Puis ouvrez le mode partagé dans le calendrier.",
	},
	'pt-BR': {
		'learning.section.your_schedule.title': 'Sua escala',
		'learning.section.calendar.title': 'Calendário',
		'learning.section.edit_day.title': 'Editar um dia',
		'learning.section.family_schedules.title': 'Escalas da família',
		'learning.section.combined_calendar.title': 'Calendário conjunto',
		'learning.section.share_schedule.title': 'Compartilhar escala',
		'learning.section.today.title': 'Hoje',
		'learning.section.statistics.title': 'Estatísticas',
		'learning.section.salary.title': 'Estimativa de pagamento',
		'learning.section.notifications.title': 'Notificações',
		'learning.section.backup.title': 'Backup',
		'learning.route.calendar': 'Calendário',
		'learning.route.more': 'Mais',
		'learning.route.today': 'Hoje',
		'learning.section.salary.p2':
			'O cálculo é aproximado e não é um holerite do empregador.',
		'learning.section.share_schedule.p2':
			'Exporta o mês selecionado — não necessariamente o atual. Mudanças manuais entram no PDF.',
		'learning.section.family_schedules.p2':
			'São várias escalas neste app neste aparelho. Não sincronizam com outros telefones.',
		'learning.section.combined_calendar.p2':
			'Primeiro adicione uma segunda escala. Depois abra o modo conjunto no calendário.',
	},
	it: {
		'learning.section.your_schedule.title': 'Il tuo turno',
		'learning.section.calendar.title': 'Calendario',
		'learning.section.edit_day.title': 'Modifica un giorno',
		'learning.section.family_schedules.title': 'Turni di famiglia',
		'learning.section.combined_calendar.title': 'Calendario condiviso',
		'learning.section.share_schedule.title': 'Condividi il turno',
		'learning.section.today.title': 'Oggi',
		'learning.section.statistics.title': 'Statistiche',
		'learning.section.salary.title': 'Stima dello stipendio',
		'learning.section.notifications.title': 'Notifiche',
		'learning.section.backup.title': 'Backup',
		'learning.route.calendar': 'Calendario',
		'learning.route.more': 'Altro',
		'learning.route.today': 'Oggi',
		'learning.section.salary.p2':
			'Il calcolo è indicativo e non è una busta paga del datore di lavoro.',
		'learning.section.share_schedule.p2':
			'Viene esportato il mese selezionato, non necessariamente quello corrente. Le modifiche manuali sono incluse.',
		'learning.section.family_schedules.p2':
			'Più turni in questa app su questo dispositivo. Nessuna sincronizzazione con altri telefoni.',
		'learning.section.combined_calendar.p2':
			'Prima aggiungi un secondo turno. Poi apri la modalità condivisa nel calendario.',
	},
	pl: {
		'learning.section.your_schedule.title': 'Twój grafik',
		'learning.section.calendar.title': 'Kalendarz',
		'learning.section.edit_day.title': 'Zmień pojedynczy dzień',
		'learning.section.family_schedules.title': 'Grafiki rodzinne',
		'learning.section.combined_calendar.title': 'Wspólny kalendarz',
		'learning.section.share_schedule.title': 'Udostępnij grafik',
		'learning.section.today.title': 'Dziś',
		'learning.section.statistics.title': 'Statystyki',
		'learning.section.salary.title': 'Szacunek wypłaty',
		'learning.section.notifications.title': 'Powiadomienia',
		'learning.section.backup.title': 'Kopia zapasowa',
		'learning.route.calendar': 'Kalendarz',
		'learning.route.more': 'Więcej',
		'learning.route.today': 'Dziś',
		'learning.section.salary.p2':
			'Obliczenie jest orientacyjne i nie jest paskiem wypłaty pracodawcy.',
		'learning.section.share_schedule.p2':
			'Eksportowany jest wybrany miesiąc — niekoniecznie bieżący. Zmiany ręczne są uwzględnione.',
		'learning.section.family_schedules.p2':
			'Kilka grafików w tej aplikacji na tym urządzeniu. Bez synchronizacji z innymi telefonami.',
		'learning.section.combined_calendar.p2':
			'Najpierw dodaj drugi grafik. Potem otwórz tryb wspólny w kalendarzu.',
	},
	tr: {
		'learning.section.your_schedule.title': 'Vardiya programınız',
		'learning.section.calendar.title': 'Takvim',
		'learning.section.edit_day.title': 'Tek günü düzenle',
		'learning.section.family_schedules.title': 'Aile programları',
		'learning.section.combined_calendar.title': 'Ortak takvim',
		'learning.section.share_schedule.title': 'Programı paylaş',
		'learning.section.today.title': 'Bugün',
		'learning.section.statistics.title': 'İstatistikler',
		'learning.section.salary.title': 'Ücret tahmini',
		'learning.section.notifications.title': 'Bildirimler',
		'learning.section.backup.title': 'Yedekleme',
		'learning.route.calendar': 'Takvim',
		'learning.route.more': 'Diğer',
		'learning.route.today': 'Bugün',
		'learning.section.salary.p2':
			'Tahmin yaklaşıktır ve işveren maaş bordrosu değildir.',
		'learning.section.share_schedule.p2':
			'Seçilen ay dışa aktarılır — mutlaka geçerli ay olmak zorunda değildir. Elle değişiklikler dahildir.',
		'learning.section.family_schedules.p2':
			'Bu uygulamada bu cihazda birden fazla program. Diğer telefonlarla senkronize olmaz.',
		'learning.section.combined_calendar.p2':
			'Önce ikinci bir program ekleyin. Sonra takvimde ortak modu açın.',
	},
	id: {
		'learning.section.your_schedule.title': 'Jadwal Anda',
		'learning.section.calendar.title': 'Kalender',
		'learning.section.edit_day.title': 'Ubah satu hari',
		'learning.section.family_schedules.title': 'Jadwal keluarga',
		'learning.section.combined_calendar.title': 'Kalender bersama',
		'learning.section.share_schedule.title': 'Bagikan jadwal',
		'learning.section.today.title': 'Hari ini',
		'learning.section.statistics.title': 'Statistik',
		'learning.section.salary.title': 'Perkiraan gaji',
		'learning.section.notifications.title': 'Notifikasi',
		'learning.section.backup.title': 'Cadangan',
		'learning.route.calendar': 'Kalender',
		'learning.route.more': 'Lainnya',
		'learning.route.today': 'Hari ini',
		'learning.section.salary.p2':
			'Perkiraan bersifat perkiraan dan bukan slip gaji pemberi kerja.',
		'learning.section.share_schedule.p2':
			'Bulan yang dipilih diekspor — tidak harus bulan saat ini. Perubahan manual ikut disertakan.',
		'learning.section.family_schedules.p2':
			'Beberapa jadwal di aplikasi ini pada perangkat ini. Tidak disinkronkan ke ponsel lain.',
		'learning.section.combined_calendar.p2':
			'Tambahkan jadwal kedua dulu. Lalu buka mode bersama di kalender.',
	},
}

function escapeValue (value) {
	return value
		.replace(/\\/g, '\\\\')
		.replace(/'/g, "\\'")
}

function formatEntries (map) {
	return Object.entries(map)
		.map(([key, value]) => `\t'${key}': '${escapeValue(value)}',`)
		.join('\n')
}

function patchFile (fileName, localeKey) {
	const filePath = path.join(root, fileName)
	let text = fs.readFileSync(filePath, 'utf8')
	if (text.includes("'learning.section.your_schedule.title'")) {
		console.log(`skip ${fileName} (already patched)`)
		return
	}
	const base = localeKey === 'ru' ? LEARNING.ru : { ...LEARNING.en, ...(LOCALIZED_OVERRIDES[localeKey] || {}) }
	const block = `\n\t// Learning tutorial body\n${formatEntries(base)}\n`
	const anchor = "\t'learning.title':"
	const idx = text.indexOf(anchor)
	if (idx < 0) {
		throw new Error(`anchor missing in ${fileName}`)
	}
	const lineEnd = text.indexOf('\n', idx)
	text = text.slice(0, lineEnd + 1) + block + text.slice(lineEnd + 1)
	fs.writeFileSync(filePath, text)
	console.log(`patched ${fileName} (+${Object.keys(base).length} keys)`)
}

const FILES = [
	['ru.ts', 'ru'],
	['en.ts', 'en'],
	['de.ts', 'de'],
	['es.ts', 'es'],
	['fr.ts', 'fr'],
	['pt-BR.ts', 'pt-BR'],
	['it.ts', 'it'],
	['pl.ts', 'pl'],
	['tr.ts', 'tr'],
	['id.ts', 'id'],
]

for (const [file, locale] of FILES) {
	patchFile(file, locale)
}
