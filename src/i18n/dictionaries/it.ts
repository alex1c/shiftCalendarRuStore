import type { MessageCatalog } from './ru'

/**
 * Italian message catalog.
 * Natural shift-work vocabulary (turni, riposo, straordinari);
 * keys mirror the Russian baseline. Salary copy stays an estimate, not payroll.
 */
export const it: MessageCatalog = {
	// Tabs
	'tabs.calendar': 'Calendario',
	'tabs.today': 'Oggi',
	'tabs.stats': 'Statistiche',
	'tabs.more': 'Altro',

	// Common
	'common.back': 'Indietro',
	'common.cancel': 'Annulla',
	'common.save': 'Salva',
	'common.delete': 'Elimina',
	'common.edit': 'Modifica',
	'common.close': 'Chiudi',
	'common.done': 'Fatto',
	'common.yes': 'Sì',
	'common.no': 'No',
	'common.loading': 'Caricamento…',
	'common.error': 'Errore',
	'common.retry': 'Riprova',
	'common.continue': 'Continua',
	'common.next': 'Avanti',
	'common.skip': 'Salta',
	'common.clear': 'Cancella',
	'common.add': 'Aggiungi',
	'common.create': 'Crea',
	'common.share': 'Condividi',
	'common.today': 'Oggi',
	'common.version': 'Versione {version}',
	'common.ok': 'Capito',
	'common.openSettings': 'Apri le impostazioni',

	// Language / preferences
	'language.title': 'Lingua',
	'language.system': 'Predefinita del sistema',
	'language.section': 'Lingua dell’app',
	'language.help':
		'La lingua dell’interfaccia non influisce sulla regione degli annunci né sul consenso.',
	'weekStart.title': 'Primo giorno della settimana',
	'weekStart.locale': 'Secondo la regione',
	'weekStart.monday': 'Lunedì',
	'weekStart.sunday': 'Domenica',
	'weekStart.help':
		'Cambia solo la visualizzazione della griglia. Il ciclo dei turni non si sposta.',
	'currency.title': 'Valuta delle stime',
	'currency.help':
		'Solo per visualizzazione e inserimento. Non vengono applicati tassi di cambio né convertiti gli importi.',
	'currency.disclaimer':
		'La stima dei guadagni non è un calcolo della busta paga né un documento contabile.',

	'currency.changeConfirmTitle': 'Cambiare valuta?',
	'currency.changeConfirmBody': 'Gli importi non vengono convertiti. Gli stessi numeri verranno mostrati come {code}.',
	// More menu
	'more.title': 'Altro',
	'more.profiles': 'I miei turni',
	'more.mySchedule': 'Il mio piano turni',
	'more.compare': 'Confronta i turni',
	'more.salary': 'Paga e guadagni',
	'more.notifications': 'Notifiche',
	'more.backup': 'Backup',
	'more.learning': 'Guida introduttiva',
	'more.privacy': 'Privacy',
	'more.about': 'Informazioni',
	'more.language': 'Lingua e formato',

	// Calendar
	'calendar.share': 'Condividi',
	'calendar.today': 'Oggi',
	'calendar.nextShift': 'Prossimo turno: {when}',
	'calendar.monthSummary': '{shifts} • {hours} • {daysOff}',
	'calendar.shareTitle': 'Condividi il piano turni',
	'calendar.shareFormat': 'Scegli il formato',
	'calendar.sharePdf': 'PDF',
	'calendar.shareImage': 'Immagine',
	'calendar.empty': 'Aggiungi un piano turni per vedere i tuoi turni.',
	'calendar.compareSchedules': 'Confronta due piani turni',

	// Today
	'today.title': 'Oggi',
	'today.dayOff': 'Oggi è il tuo giorno di riposo',
	'today.prefix': 'Oggi: {name}',
	'today.next': 'Prossimo turno',
	'today.hours': 'Ore',
	'today.note': 'Nota',

	// Stats
	'stats.title': 'Statistiche',
	'stats.period.week': 'Settimana',
	'stats.period.month': 'Mese',
	'stats.period.quarter': 'Trimestre',
	'stats.period.year': 'Anno',
	'stats.workDays': 'Giorni lavorativi',
	'stats.daysOff': 'Giorni di riposo',
	'stats.hours': 'Ore',
	'stats.nightShifts': 'Turni notturni',
	'stats.overtime': 'Straordinari',
	'stats.extraShifts': 'Turni extra',
	'stats.empty': 'Nessun dato per questo periodo.',

	// Profiles
	'profiles.title': 'I miei turni',
	'profiles.add': 'Aggiungi piano turni',
	'profiles.rename': 'Rinomina',
	'profiles.delete': 'Elimina piano turni',
	'profiles.deleteConfirmTitle': 'Eliminare il piano turni?',
	'profiles.deleteConfirmBody':
		'Il piano turni e le sue modifiche ai giorni verranno rimossi da questo dispositivo.',
	'profiles.active': 'Attivo',
	'profiles.empty': 'Per ora hai un solo piano turni principale.',
	'profiles.namePlaceholder': 'Nome del piano turni',
	'profiles.limit': 'Hai raggiunto il limite di piani turni.',

	// My schedule
	'mySchedule.title': 'Il mio piano turni',
	'mySchedule.cycle': 'Ciclo',
	'mySchedule.startDate': 'Inizio del ciclo',
	'mySchedule.editCycle': 'Modifica ciclo',
	'mySchedule.rebuild': 'Ricostruisci',

	// Edit day
	'editDay.title': 'Giorno',
	'editDay.type': 'Tipo di giorno',
	'editDay.note': 'Nota',
	'editDay.notePlaceholder': 'Facoltativa',
	'editDay.save': 'Salva giorno',
	'editDay.clearOverride': 'Ripristina il ciclo',
	'editDay.overtime': 'Straordinario (min)',
	'editDay.customName': 'Nome',
	'editDay.times': 'Orario',
	'editDay.break': 'Pausa (min)',

	// Override types
	'override.work': 'Giorno lavorativo',
	'override.off': 'Riposo',
	'override.vacation': 'Ferie',
	'override.sick': 'Malattia',
	'override.dayOff': 'Permesso',
	'override.extraShift': 'Turno extra',
	'override.overtime': 'Straordinario',
	'override.custom': 'Giorno personalizzato',

	// Shift kinds / defaults (display only; IDs stay language-neutral)
	'shift.day': 'Giorno',
	'shift.night': 'Notte',
	'shift.off': 'Riposo',
	'shift.dayShort': 'G',
	'shift.nightShort': 'N',
	'shift.offShort': 'R',
	'shift.dayTitle': 'Turno di giorno',
	'shift.nightTitle': 'Turno di notte',
	'shift.evening': 'Pomeriggio',
	'shift.morning': 'Mattina',
	'shift.custom': 'Turno personalizzato',

	// Presets
	'preset.custom': 'Ciclo personalizzato',
	'preset.howYouWork': 'Come lavori?',
	'preset.choose': 'Scegli il tuo piano turni. Potrai cambiarlo in qualsiasi momento.',

	// Onboarding
	'onboarding.profileName.title': 'Nome del piano turni',
	'onboarding.profileName.help': 'Ad esempio: «Io» o «Partner».',
	'onboarding.profileName.placeholder': 'Io',
	'onboarding.startDate.title': 'Inizio del ciclo',
	'onboarding.startDate.help':
		'Scegli il giorno che corrisponde al primo passo del ciclo selezionato.',
	'onboarding.startDate.hint':
		'Per {cycle}, scegli il giorno che corrisponde a «{first}».',
	'onboarding.startDate.hint22':
		'Per {cycle}, scegli il primo giorno del tuo primo turno di giorno.',
	'onboarding.startDate.change': 'Cambia data',
	'onboarding.confirm.title': 'Conferma',
	'onboarding.confirm.schedule': 'Il tuo piano turni',
	'onboarding.confirm.start': 'Inizio del ciclo: {date}',
	'onboarding.confirm.create': 'Crea calendario',
	'onboarding.done.title': 'Tutto pronto',
	'onboarding.done.body':
		'Trovi le altre funzioni in qualsiasi momento in «Altro» → «Guida introduttiva».',
	'onboarding.custom.title': 'Ciclo personalizzato',
	'onboarding.custom.add': 'Aggiungi passo',
	'onboarding.custom.editor': 'Turno',
	'onboarding.cycleItem.title': 'Passo del ciclo',

	// Cycle item editor
	'onboarding.cycleItem.missing': 'This shift was already removed.',
	'onboarding.cycleItem.back': 'Back',
	'onboarding.cycleItem.step': 'Shift {index}',
	'onboarding.cycleItem.noHours': 'No working hours',
	'onboarding.cycleItem.replaceWith': 'Sostituisci con',
	'onboarding.cycleItem.day': 'Day',
	'onboarding.cycleItem.night': 'Night',
	'onboarding.cycleItem.off': 'Day off',
	'onboarding.cycleItem.custom': 'Custom shift',
	'onboarding.cycleItem.editParams': 'Edit details',
	'onboarding.cycleItem.delete': 'Remove step',

	// Salary
	'salary.title': 'Paga e guadagni',
	'salary.settings': 'Impostazioni della paga',
	'salary.estimate': 'Guadagni stimati',
	'salary.enabled': 'Mostra la stima',
	'salary.mode.hourly': 'A ore',
	'salary.mode.shift': 'A turno',
	'salary.hourlyRate': 'Tariffa oraria',
	'salary.shiftRate': 'Tariffa per turno',
	'salary.nightBonus': 'Maggiorazione notturna',
	'salary.nightBonusPercent': 'Percentuale di maggiorazione notturna',
	'salary.overtime': 'Straordinari',
	'salary.overtimeMultiplier': 'Coefficiente degli straordinari',
	'salary.overtimeHourly': 'Tariffa oraria degli straordinari',
	'salary.extraShiftMultiplier': 'Coefficiente dei turni extra',
	'salary.regular': 'Turni regolari',
	'salary.night': 'Maggiorazioni notturne',
	'salary.overtimePay': 'Straordinari',
	'salary.extra': 'Turni extra',
	'salary.total': 'Totale (stima)',
	'salary.empty': 'Attiva la paga nelle impostazioni per vedere una stima.',
	'salary.save': 'Salva impostazioni',

	// Money validation
	'money.error.empty': 'Inserisci un importo.',
	'money.error.invalid': 'Importo non valido.',
	'money.error.negative': 'L’importo non può essere negativo.',
	'money.error.tooLarge': 'L’importo è troppo alto.',
	'money.error.percent': 'Inserisci una percentuale.',
	'money.error.multiplier': 'Il coefficiente deve essere compreso tra 1 e 5.',

	// Notifications
	'notifications.title': 'Notifiche',
	'notifications.enable': 'Promemoria dei turni',
	'notifications.offsets': 'Con quanto anticipo avvisare',
	'notifications.offset.24h': '24 ore prima',
	'notifications.offset.12h': '12 ore prima',
	'notifications.offset.2h': '2 ore prima',
	'notifications.offset.1h': '1 ora prima',
	'notifications.permission': 'Autorizzazione alle notifiche',
	'notifications.permissionDenied':
		'Consenti le notifiche nelle impostazioni di sistema.',
	'notifications.channelName': 'Promemoria dei turni',
	'notifications.channelDesc': 'Promemoria locali prima dell’inizio del turno.',
	'notifications.reminderTitle': 'Turno {when}',
	'notifications.reminderBody': '{shift} · inizio alle {time}',
	'notifications.upcoming': 'Prossimi',
	'notifications.empty': 'Nessun turno di lavoro in arrivo per cui inviare promemoria.',
	'notifications.save': 'Salva',

	// Backup
	'backup.title': 'Backup',
	'backup.export': 'Esporta',
	'backup.import': 'Importa',
	'backup.exportDone': 'Backup salvato.',
	'backup.importDone': 'Dati ripristinati.',
	'backup.importConfirmTitle': 'Sostituire i dati locali?',
	'backup.importConfirmBody':
		'I piani turni e le impostazioni attuali su questo dispositivo verranno sostituiti con i dati del file.',
	'backup.error': 'Impossibile completare l’operazione sul backup.',
	'backup.help':
		'Il file di backup non dipende dalla lingua dell’interfaccia e può essere trasferito tra dispositivi.',

	// Learning / about
	'learning.title': 'Guida introduttiva',

	// Learning tutorial body
	'learning.lead': 'A short guide to the main features. Open it anytime — your schedule data is never changed from here.',
	'learning.pathLabel': 'Path: {path}',
	'learning.section.your_schedule.title': 'Il tuo turno',
	'learning.section.your_schedule.p1': 'Pick a ready-made schedule or create your own shift cycle. Set a start date — the app calculates the calendar forward and back automatically.',
	'learning.section.your_schedule.p2': 'The cycle repeats forever: you do not need to enter each month by hand.',
	'learning.section.your_schedule.b1': 'Presets: 2/2, 3/3, 5/2, Day → Night → 48',
	'learning.section.your_schedule.b2': 'Or a custom cycle for your job',
	'learning.section.calendar.title': 'Calendario',
	'learning.section.calendar.p1': 'Each day shows the shift type: D — day, N — night, O — day off.',
	'learning.section.calendar.p2': 'Tap a day to see the shift, working hours and duration.',
	'learning.section.calendar.b1': 'Arrows change the month; Today jumps to the current date',
	'learning.section.calendar.b2': 'Below the grid: day card, next shift and month totals',
	'learning.section.edit_day.title': 'Modifica un giorno',
	'learning.section.edit_day.p1': 'Changing one day does not shift the main cycle.',
	'learning.section.edit_day.p2': '“Reset to schedule” removes the manual change and shows the cycle shift again.',
	'learning.section.edit_day.b1': 'Day, night, day off',
	'learning.section.edit_day.b2': 'Vacation, sick leave, time off',
	'learning.section.edit_day.b3': 'Extra shift, overtime, other',
	'learning.section.edit_day.b4': 'You can add a note',
	'learning.section.family_schedules.title': 'Turni di famiglia',
	'learning.section.family_schedules.p1': 'Add a partner’s schedule, a relative, or a second job. Each schedule is stored separately with its own cycle and overrides.',
	'learning.section.family_schedules.p2': 'Più turni in questa app su questo dispositivo. Nessuna sincronizzazione con altri telefoni.',
	'learning.section.family_schedules.b1': 'Example names: Me, Marina, Side job',
	'learning.section.combined_calendar.title': 'Calendario condiviso',
	'learning.section.combined_calendar.p1': 'Compare two schedules on one calendar and quickly find days when you are both free.',
	'learning.section.combined_calendar.p2': 'Prima aggiungi un secondo turno. Poi apri la modalità condivisa nel calendario.',
	'learning.section.combined_calendar.p3': 'One date shows both shifts, a profile legend and shared days off. Manual day changes including vacation and extra shifts are included.',
	'learning.section.share_schedule.title': 'Condividi il turno',
	'learning.section.share_schedule.p1': 'Open the month you need and tap Share. The app builds a PDF you can save or send with another app.',
	'learning.section.share_schedule.p2': 'Viene esportato il mese selezionato, non necessariamente quello corrente. Le modifiche manuali sono incluse.',
	'learning.section.share_schedule.p3': 'You can share another profile’s schedule. In Combined mode the PDF includes both schedules and shared days off.',
	'learning.section.today.title': 'Oggi',
	'learning.section.today.p1': 'Today shows the current shift, time left until start or end, the next shift and tomorrow.',
	'learning.section.today.p2': 'From here you can edit today or open it in the calendar.',
	'learning.section.statistics.title': 'Statistiche',
	'learning.section.statistics.p1': 'Pick a period and see how many shifts and hours you have accumulated.',
	'learning.section.statistics.b1': 'Periods: 7 days, 30 days, 90 days, month, year, all',
	'learning.section.statistics.b2': 'Counts shifts, hours, day and night work, days off',
	'learning.section.statistics.b3': 'Separate: vacation, sick leave, extra shifts, overtime',
	'learning.section.salary.title': 'Stima dello stipendio',
	'learning.section.salary.p1': 'Enter an hourly or per-shift rate, night premium, overtime and extra-shift pay.',
	'learning.section.salary.p2': 'Il calcolo è indicativo e non è una busta paga del datore di lavoro.',
	'learning.section.salary.p3': 'The app does not calculate vacation pay, sick pay or taxes.',
	'learning.section.notifications.title': 'Notifiche',
	'learning.section.notifications.p1': 'Choose when to be reminded about a shift — up to two reminders.',
	'learning.section.notifications.p2': 'Reminders follow the primary schedule. Android must allow notifications for them to fire.',
	'learning.section.backup.title': 'Backup',
	'learning.section.backup.p1': 'Create a backup before changing phones or making major edits.',
	'learning.section.backup.p2': 'Schedules, manual changes, pay settings and notification settings are saved.',
	'learning.section.backup.p3': 'Restore replaces current data with the backup contents.',
	'learning.route.calendar': 'Calendario',
	'learning.route.pickDay': 'Pick a day',
	'learning.route.editDay': 'Edit day',
	'learning.route.more': 'Altro',
	'learning.route.mySchedules': 'My schedules',
	'learning.route.addSchedule': 'Add schedule',
	'learning.route.moreMySchedules': 'More → My schedules',
	'learning.route.calendarCombined': 'Calendar → Combined',
	'learning.route.targetMonth': 'Target month',
	'learning.route.share': 'Share',
	'learning.route.pdf': 'PDF',
	'learning.route.today': 'Oggi',
	'learning.route.statistics': 'Statistics',
	'learning.route.salary': 'Pay & salary',
	'learning.route.notifications': 'Notifications',
	'learning.route.backup': 'Backup',
	'about.title': 'Informazioni',
	'about.name': 'Il mio calendario turni',
	'about.tagline': 'Il calendario dei turni per chi lavora a turni.',
	'about.developer': 'Sviluppatore',
	'about.privacy': 'Informativa sulla privacy',
	'about.store': 'Pagina dell’app',

	// Privacy (folded from privacy/strings.ts)
	'privacy.settingsTitle': 'Privacy',
	'privacy.consentTitle': 'Pubblicità e analisi',
	'privacy.consentBody':
		'Il calendario dei turni funziona offline e senza account. L’app è gratuita. L’analisi AppMetrica si attiva separatamente, solo se lo desideri.',
	'privacy.monetizationNotice':
		'L’app è gratuita grazie alla pubblicità che mostra.',
	'privacy.adsLabel': 'Personalizzazione degli annunci (Yandex)',
	'privacy.adsHelp':
		'Consente il trattamento dei dati per annunci più pertinenti dove è richiesto il consenso. Rifiutare la personalizzazione non significa sempre nessuna pubblicità: dipende dalla politica regionale e dalle capacità dell’SDK.',
	'privacy.analyticsLabel': 'Analisi dell’app (AppMetrica)',
	'privacy.analyticsHelp':
		'Eventi tecnici sull’uso delle funzioni. Paga, note, nomi dei piani turni e il tuo piano esatto non vengono inviati.',
	'privacy.acceptAll': 'Consenti entrambi',
	'privacy.declineOptional': 'Rifiuta il facoltativo',
	'privacy.continueWithAds': 'Continua',
	'privacy.saveChoices': 'Salva la scelta',
	'privacy.policy': 'Informativa sulla privacy',
	'privacy.changeConsent': 'Modifica la scelta',
	'privacy.withdrawOptional': 'Revoca il trattamento facoltativo',
	'privacy.contact': 'Richiesta dati / cancellazione',
	'privacy.clearLocalData': 'Cancella i dati locali dell’app',
	'privacy.clearConfirmTitle': 'Cancellare i dati locali?',
	'privacy.clearConfirmBody':
		'Su questo dispositivo verranno eliminati piani turni, profili, impostazioni della paga, notifiche e la scelta di consenso salvata. I PDF/backup già esportati e i dati sui server Yandex non vengono eliminati da questa azione.',
	'privacy.clearConfirmAction': 'Cancella',
	'privacy.persistError': 'Impossibile salvare la scelta. Riprova.',
	'privacy.vendorNote':
		'Disattivare l’analisi dell’app non garantisce l’assenza totale di telemetria nell’SDK pubblicitario di Yandex.',
	'privacy.essentialWorks':
		'Le funzioni principali del calendario sono disponibili anche senza l’analisi dell’app.',

	// PDF
	'pdf.title': 'Piano turni',
	'pdf.legend': 'Legenda',
	'pdf.legend.day': 'Giorno',
	'pdf.legend.night': 'Notte',
	'pdf.legend.off': 'Riposo',
	'pdf.legend.override': 'Modifica del giorno',
	'pdf.stats': 'Riepilogo',
	'pdf.salary': 'Guadagni stimati',
	'pdf.footerDownload': 'Scarica l’app',
	'pdf.shareSubject': 'Il mio piano turni',

	// PDF summary semantics
	'pdf.summary.workShifts': 'Turni',
	'pdf.summary.workHours': 'Ore di lavoro',
	'pdf.summary.offDays': 'Giorni liberi',
	'pdf.summary.vacation': 'Ferie',
	'pdf.summary.sick': 'Malattia',
	'pdf.summary.dayOff': 'Permesso',
	'pdf.summary.extraShifts': 'Turni extra',
	'pdf.summary.overtime': 'Straordinari',
	'pdf.commonOff': 'Giorni liberi condivisi: {count}',
	'pdf.combinedHint': 'In ogni cella: prima riga — {primary}, seconda — {secondary}.',

	// Counts / plurals (templates with {count})
	'count.shifts.one': '{count} turno',
	'count.shifts.few': '{count} turni',
	'count.shifts.many': '{count} turni',
	'count.shifts.other': '{count} turni',
	'count.hours.one': '{count} h',
	'count.hours.few': '{count} h',
	'count.hours.many': '{count} h',
	'count.hours.other': '{count} h',
	'count.daysOff.one': '{count} giorno di riposo',
	'count.daysOff.few': '{count} giorni di riposo',
	'count.daysOff.many': '{count} giorni di riposo',
	'count.daysOff.other': '{count} giorni di riposo',

	// A11y
	'a11y.previousMonth': 'Mese precedente',
	'a11y.nextMonth': 'Mese successivo',
	'a11y.profileSwitcher': 'Selettore del piano turni',
	'a11y.openDay': 'Apri il giorno {date}',

	// ---------------------------------------------------------------
	// Screen wiring — copy used directly by UI screens and components
	// ---------------------------------------------------------------

	// Shared helpers
	'common.tomorrow': 'Domani',
	'common.saving': 'Salvataggio…',
	'common.wait': 'Attendi…',
	'common.reset': 'Reimposta',
	'common.createScheduleFirst': 'Crea prima un piano turni',
	'duration.hours': '{hours} h',
	'duration.minutes': '{minutes} min',
	'duration.hoursMinutes': '{hours} h {minutes} min',
	'count.days.one': '{count} giorno',
	'count.days.few': '{count} giorni',
	'count.days.many': '{count} giorni',
	'count.days.other': '{count} giorni',

	// Calendar extras
	'calendar.noWorkShifts': 'Nessun turno di lavoro nel ciclo attuale',
	'calendar.shareHintTitle': 'Condividi il tuo piano',
	'calendar.shareHintBody':
		'Apri il mese che ti serve e tocca «Condividi» per salvare o inviare un PDF.',
	'calendar.shareUnavailable': 'Impossibile aprire il menu di condivisione',
	'calendar.pdfFailed': 'Impossibile creare il PDF',
	'calendar.creatingPdf': 'Creazione del PDF…',
	'calendar.backToToday': 'Torna al mese corrente',
	'calendar.sharePdfA11y': 'Condividi il piano in PDF',
	'calendar.scheduleOf': 'Piano: {name}',
	'calendar.combined': 'Insieme',
	'calendar.combinedA11y': 'Calendario condiviso',
	'calendar.commonDaysOff': 'Riposi in comune: {count}',

	// Day details
	'day.edit': 'Modifica giorno',
	'day.restore': 'Torna al piano',
	'day.worked': '{duration} lavorate',
	'day.breakLine': 'Pausa: {duration}',
	'day.overtimeLine': 'Straordinario: {duration}',
	'day.overridden': 'Modificato a mano',
	'day.overriddenA11y': 'modificato a mano',

	// Short codes for one-day override types (calendar cells)
	'override.vacationShort': 'FER',
	'override.sickShort': 'MAL',
	'override.dayOffShort': 'PER',
	'override.extraShiftShort': 'TE',
	'override.overtimeShort': 'ST',
	'override.customShort': 'PE',

	// Today extras
	'today.createSchedule': 'Crea piano turni',
	'today.openCalendar': 'Apri nel calendario',
	'today.editToday': 'Modifica oggi',
	'today.vacation': 'Oggi: ferie',
	'today.sick': 'Oggi: malattia',
	'today.leave': 'Oggi: permesso',
	'today.extraShift': 'Oggi: turno extra',
	'today.completed': 'Il turno di oggi è terminato',
	'today.now': 'Adesso: {name}',
	'today.countdownStart': 'Inizia tra: {duration}',
	'today.countdownEnd': 'Finisce tra: {duration}',

	// Stats extras
	'stats.period.days7': '7 giorni',
	'stats.period.days30': '30 giorni',
	'stats.period.days90': '90 giorni',
	'stats.period.all': 'Tutto',
	'stats.forPeriod': 'Nel periodo',
	'stats.dayShifts': 'Turni diurni',
	'stats.otherShifts': 'Altri',
	'stats.estimatedEarnings': 'Guadagno stimato',
	'stats.setupSalary': 'Imposta la stima della paga',
	'stats.salaryPrimaryOnly':
		'La stima della paga è disponibile per il piano principale',
	'stats.openCalendar': 'Apri il calendario',

	// About extras
	'about.description':
		'Calendario dei turni per chi lavora a turni. I dati principali del piano restano su questo dispositivo. Per analisi e pubblicità vengono usati SDK di terze parti: i dettagli sono nell’informativa sulla privacy.',
	'about.openDeveloperSite': 'Apri il sito dello sviluppatore',
	'about.openPrivacy': 'Apri l’informativa sulla privacy',
	'about.writeDeveloper': 'Scrivi allo sviluppatore',
	'about.otherApps': 'Le nostre altre app',

	// Profiles extras
	'profiles.deleteTitle': 'Eliminare il piano «{name}»?',
	'profiles.deleteBody':
		'I turni e le modifiche dei giorni di questo piano verranno eliminati.',
	'profiles.primary': 'Principale',
	'profiles.todayLine': 'Oggi: {short} · {name}',
	'profiles.renameTitle': 'Nome del piano',
	'profiles.fieldName': 'Nome',

	// My schedule extras
	'mySchedule.schedule': 'Piano',
	'mySchedule.type': 'Tipo',
	'mySchedule.customType': 'Piano personalizzato',
	'mySchedule.resetPrimary': 'Reimposta il piano principale',
	'mySchedule.resetTitle': 'Reimpostare il piano principale?',
	'mySchedule.resetBody':
		'Il piano principale verrà eliminato. Potrai crearlo di nuovo.',
	'mySchedule.resetHint':
		'Per reimpostare il piano principale, elimina prima gli altri in «I miei piani».',

	// Notifications extras
	'notifications.lead':
		'I promemoria valgono per il piano principale: {name}',
	'notifications.permissionGranted': 'Le notifiche sono attive',
	'notifications.permissionPending':
		'Il permesso verrà richiesto quando attivi i promemoria.',
	'notifications.when': 'Quando ricordare',
	'notifications.maxTwo': 'Puoi scegliere fino a due intervalli.',
	'notifications.custom': 'Personalizzato',
	'notifications.customAmount': 'Numero',
	'notifications.unit.minutes': 'minuti',
	'notifications.unit.hours': 'ore',
	'notifications.errorCustomRange':
		'Intervallo personalizzato: da 15 minuti a 7 giorni.',
	'notifications.errorNone': 'Scegli almeno un promemoria.',
	'notifications.errorSave':
		'Impossibile salvare le impostazioni delle notifiche.',
	'notifications.reminderLine': 'Promemoria: {when}',
	'notifications.reminderPast':
		'Il promemoria di questo turno è già passato.',
	'notifications.noUpcoming': 'Nessun turno di lavoro in arrivo',
	'notifications.captionEnabled': 'I promemoria dei turni sono attivi',
	'notifications.captionOne': 'Promemoria {offset} prima del turno attivo',
	'notifications.captionTwo':
		'Promemoria {first} e {second} prima del turno attivi',

	// Backup extras
	'backup.lead':
		'Salva piani, paga e notifiche in un file JSON su questo dispositivo, oppure ripristinali da una copia precedente. Non viene usato alcun cloud.',
	'backup.createSection': 'Creazione',
	'backup.createHelp':
		'Puoi salvare il file dal menu Condividi del sistema.',
	'backup.create': 'Crea copia di backup',
	'backup.restoreSection': 'Ripristino',
	'backup.restoreHelp':
		'Scegli un file JSON. I dati attuali vengono sostituiti solo dopo la conferma.',
	'backup.restoreFromFile': 'Ripristina da file',
	'backup.previewSection': 'Controllo del file',
	'backup.previewFrom': 'Copia del {date}',
	'backup.previewProfiles': 'Piani: {count}',
	'backup.previewPrimary': 'Principale: {name}',
	'backup.previewSalary': 'Paga: {value}',
	'backup.previewNotifications': 'Notifiche: {value}',
	'backup.valueConfigured': 'impostata',
	'backup.valueNotConfigured': 'non impostata',
	'backup.valueOn': 'attive',
	'backup.valueOff': 'disattivate',
	'backup.replaceWarning': 'I dati attuali verranno sostituiti.',
	'backup.restore': 'Ripristina',
	'backup.restoring': 'Ripristino…',
	'backup.createFirst': 'Crea prima almeno un piano.',
	'backup.fileReady': 'File pronto: {fileName}',
	'backup.createFailed': 'Impossibile creare la copia di backup.',
	'backup.restoredStatus': 'Dati ripristinati dalla copia di backup.',
	'backup.restoreConfirmTitle': 'Ripristinare i dati?',
	'backup.restoreConfirmBody':
		'I dati attuali verranno sostituiti. L’azione non può essere annullata.',
	'backup.error.not_backup':
		'Questo file non è un backup dell’app',
	'backup.error.unsupported_version':
		'Questa versione del backup non è supportata',
	'backup.error.corrupt': 'Il file è danneggiato',
	'backup.error.restore_failed': 'Impossibile ripristinare i dati',

	// Salary extras
	'salary.owner': 'Piano: {name}',
	'salary.intro':
		'Indica come vieni pagato. La stima è indicativa e dipende dai dati che inserisci.',
	'salary.primaryOnly':
		'La stima della paga viene calcolata solo per il piano principale.',
	'salary.estimated': 'Stimato',
	'salary.basePay': 'Paga base',
	'salary.disclaimerPayslip':
		'La stima è indicativa e non è una busta paga del datore di lavoro.',
	'salary.disclaimerExclusions':
		'Ferie retribuite, indennità di malattia, imposte e altri pagamenti non sono inclusi.',
	'salary.disclaimerLeave':
		'Ferie e malattia non sono incluse nel calcolo.',
	'salary.disableTitle': 'Disattivare la stima?',
	'salary.disableBody':
		'La tariffa viene mantenuta, ma il guadagno stimato viene nascosto.',
	'salary.disableAction': 'Disattiva',
	'salary.resetTitle': 'Reimpostare le impostazioni di paga?',
	'salary.resetBody':
		'Tariffa e maggiorazioni verranno eliminate. Il piano turni non cambia.',
	'salary.method': 'Tipo di retribuzione',
	'salary.overtimeEnabled': 'Paga dello straordinario',
	'salary.extraSection': 'Turno extra',
	'salary.disable': 'Disattiva la stima della paga',
	'salary.reset': 'Reimposta le impostazioni di paga',
	'salary.preview.hourly': 'A {rate}/h un turno da 12 h ≈ {amount}',
	'salary.preview.hourlyNight': 'Notte da 12 h ≈ {amount}',
	'salary.preview.shift': 'Turno ≈ {amount}',
	'salary.preview.shiftNight': 'Turno di notte ≈ {amount}',
	'money.error.rateZero': 'Inserisci una tariffa maggiore di zero.',
	'money.error.percentInvalid': 'Percentuale non valida.',
	'money.error.percentTooLarge': 'La percentuale è troppo alta.',
	'money.error.multiplierInvalid': 'Coefficiente non valido.',

	// Edit day extras
	'editDay.scheduleLine': 'Da piano: {title}',
	'editDay.kind.base': 'Mantieni come da piano',
	'editDay.kind.extraShift': 'Turno extra',
	'editDay.kind.custom': 'Altro',
	'editDay.startTime': 'Ora di inizio',
	'editDay.endTime': 'Ora di fine',
	'editDay.overtimeHours': 'Straordinario (ore)',
	'editDay.overtimeMinutes': 'Straordinario (minuti)',
	'editDay.customNamePlaceholder': 'Sostituzione',
	'editDay.customShort': 'Sigla',
	'editDay.customShortPlaceholder': 'SO',
	'editDay.nonWork': 'Non lavorativo',
	'editDay.error.date': 'Data non valida.',
	'editDay.error.noteLength': 'La nota può contenere al massimo {max} caratteri.',
	'editDay.error.overtimeRequired': 'Indica la durata dello straordinario.',
	'editDay.error.overtimeMax': 'Lo straordinario non può superare 24 ore.',
	'editDay.error.nameRequired': 'Inserisci un nome.',
	'editDay.error.nameLength': 'Il nome può contenere al massimo {max} caratteri.',
	'editDay.error.shortRequired': 'Inserisci una sigla.',
	'editDay.error.shortLength':
		'La sigla deve avere da {min} a {max} caratteri.',
	'editDay.error.timesRequired': 'Indica l’ora di inizio e di fine.',
	'editDay.error.breakInvalid': 'La pausa deve essere un numero intero di minuti.',

	// Onboarding extras
	'onboarding.profileName.question': 'Per chi è questo piano?',
	'onboarding.profileName.examples':
		'Ad esempio: Partner, Secondo lavoro, Lavoretto.',
	'onboarding.profileName.fieldLabel': 'Nome',
	'onboarding.profileName.examplePlaceholder': 'Partner',
	'onboarding.startDate.question': 'Quando inizia il tuo ciclo?',
	'onboarding.startDate.hintDayNight':
		'Per {cycle}, scegli il primo giorno del turno diurno.',
	'onboarding.startDate.firstElement': 'il primo elemento',
	'onboarding.combinedHint.title': 'Confronta i vostri piani',
	'onboarding.combinedHint.body':
		'Apri «Calendario» → «Insieme» per vedere i turni affiancati e trovare i riposi in comune.',
	'onboarding.nav.newSchedule': 'Nuovo piano',

	// Custom cycle builder
	'custom.title': 'Crea il tuo ciclo',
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
'preset.customCard': 'Piano personalizzato',
	'preset.customCardBody': 'Crea tu stesso la sequenza dei turni.',
	// Custom builder leftovers
	'custom.noHours': 'No working hours',
	'custom.editStepA11y': 'Edit shift {index}, {name}',
	'custom.colorA11y': 'Color {token}',
	'custom.moveLeft': 'Move left',
	'custom.moveRight': 'Move right',
	'custom.duplicate': 'Copy',
	'custom.duplicateA11y': 'Duplicate',
	'custom.deleteItem': 'Delete',
	'custom.scheduleName': 'Schedule name',
	'custom.schedulePlaceholder': 'My schedule',
	'onboarding.cycleItem.deleteTitle': 'Remove this shift?',
	'onboarding.cycleItem.deleteBody': 'The step will be removed from the cycle.',


	// Phase 5.1 international templates
	'preset.search': 'Cerca turni',
	'preset.searchPlaceholder': 'Nome, alias o schema…',
	'preset.category.all': 'Tutti',
	'preset.category.popular': 'Popolari',
	'preset.category.fixed': 'Cicli fissi',
	'preset.category.rotating': 'Rotazione giorno/notte',
	'preset.category.extended': 'Turni lunghi',
	'preset.category.weekly': 'Settimanali',
	'preset.cycleLength': 'Ciclo di {count} giorni',
	'preset.typicalHours': 'Turno tipico ~{hours} h',
	'onboarding.cyclePosition.title': 'Quale giorno del ciclo è la data di inizio?',
	'onboarding.cyclePosition.help': 'Tocca il giorno dello schema che corrisponde alla data di inizio.',
	'onboarding.cyclePosition.day': 'Giorno {index}: {label}',
	'shift.afternoon': 'Pomeriggio',
	'shift.afternoonShort': 'P',
	'shift.afternoonTitle': 'Turno pomeridiano',
	'shift.morningShort': 'M',
	'shift.morningTitle': 'Turno mattutino',
	'shift.duty24': 'Turno 24 h',
	'shift.duty24Short': '24',
	'shift.duty24Title': 'Turno di 24 ore',
	'preset.2-2.name': '2/2',
	'preset.2-2.desc': 'Two days on, then two days off.',
	'preset.2-2.detail':
		'Simple four-day loop used widely in CIS workplaces. Typical shifts are about 12 hours, but your employer may use other hours.',
	'preset.1-1.name': '1/1 · 12/36',
	'preset.1-1.desc': 'One day on, one day off (same civil cycle as 12 on / 36 off).',
	'preset.1-1.detail':
		'Work one calendar day, rest the next. Internationally this matches 12 hours on / 36 hours off when the duty itself is 12 hours.',
	'preset.3-3.name': '3/3',
	'preset.3-3.desc': 'Three days on, then three days off.',
	'preset.3-3.detail': 'Six-day fixed work/rest loop.',
	'preset.1-3.name': '1/3',
	'preset.1-3.desc': 'One day on, then three days off.',
	'preset.1-3.detail': 'Sparse duty pattern: one work day in every four.',
	'preset.5-2.name': '5/2',
	'preset.5-2.desc': 'Five workdays, then a weekend off.',
	'preset.5-2.detail': 'Classic weekday pattern. Typical office hours vary by employer.',
	'preset.day-night-48.name': 'Day → Night → 48 off',
	'preset.day-night-48.desc': 'A day shift, a night shift, then 48 hours of rest.',
	'preset.day-night-48.detail': 'Four-day day/night rotation with two rest days.',
	'preset.4-4.name': '4/4',
	'preset.4-4.desc': 'Four days on, then four days off.',
	'preset.4-4.detail': 'Eight-day fixed work/rest cycle. Common with ~12-hour duties.',
	'preset.7-7.name': '7/7',
	'preset.7-7.desc': 'Seven days on, then seven days off.',
	'preset.7-7.detail': 'Two-week fixed block used in some oilfield and remote operations.',
	'preset.24-48.name': '24/48',
	'preset.24-48.desc': '24 hours on, 48 hours off.',
	'preset.24-48.detail': 'Three-day extended-duty cycle. The duty uses equal start/end clock times (24 h).',
	'preset.24-72.name': '24/72',
	'preset.24-72.desc': '24 hours on, 72 hours off.',
	'preset.24-72.detail': 'Four-day extended-duty cycle with a full three rest days.',
	'preset.pitman-223.name': 'Pitman 2-2-3 (days)',
	'preset.pitman-223.desc': 'Fixed day tour: 2 on, 2 off, 3 on, 2 off, 2 on, 3 off.',
	'preset.pitman-223.detail':
		'14-day 2-2-3 rhythm with a fixed day tour. Every other weekend can be a three-day break depending on start weekday. Night crews use the night variant.',
	'preset.pitman-223-night.name': 'Pitman 2-2-3 (nights)',
	'preset.pitman-223-night.desc': 'Fixed night tour with the same 2-2-3 rhythm.',
	'preset.pitman-223-night.detail': 'Same on/off pattern as Pitman days, but every work block is a night shift.',
	'preset.panama-223.name': 'Panama 2-2-3',
	'preset.panama-223.desc': '2-2-3 that swaps between days and nights every two weeks.',
	'preset.panama-223.detail':
		'28-day crew cycle: 14 days of day-tour 2-2-3, then 14 days of night-tour 2-2-3. Names vary by agency — confirm whether your roster rotates tours.',
	'preset.dupont.name': 'DuPont',
	'preset.dupont.desc': '28-day 12-hour rotation with seven days off in a row.',
	'preset.dupont.detail':
		'Classic sequence: 4 nights, 3 off, 3 days, 1 off, 3 nights, 3 off, 4 days, 7 off. Day-first starts are a documented variant — pick them with cycle position.',
	'preset.continental-223.name': 'Continental 2-2-3',
	'preset.continental-223.desc': '8-hour morning / afternoon / night rotation over 28 days.',
	'preset.continental-223.detail':
		'Miller/PHMSA continental rota (not the same as Panama 12-hour 2-2-3). Clock times are defaults and often differ by site.',
	'preset.4-4-dn.name': '4/4 day–night',
	'preset.4-4-dn.desc': 'Two days, two nights, then four days off.',
	'preset.4-4-dn.detail': 'Rotating day/night form of 4 on / 4 off (DDNN + rest).',
	// Phase 5.2 Android widgets
	'widget.setupRequired': 'Apri l’app per configurare il turno',
	'widget.openApp': 'Apri app',
	'widget.expired': 'Apri l’app per aggiornare il widget',
	'widget.tomorrow': 'Domani',
	'widget.today': 'Oggi',
	'widget.noProfile': 'Nessun profilo',
	'widget.profileDeleted': 'Profilo eliminato — scegline un altro nelle impostazioni del widget',
	'widget.picker.small': 'Turno — Oggi',
	'widget.picker.compact': 'Turno — Prossimi',
	'widget.picker.monthly': 'Turno — Mese',
	// End Phase 5.2 Android widgets

	// Phase 5.3 compare schedules
	'compare.title': 'Confronta i turni',
	'compare.scheduleDayDisclaimer':
		'Confronto per giorni civili del piano — non per minuti di tempo libero. I turni notturni o lunghi possono attraversare il giorno civile.',
	'compare.needTwoProfiles':
		'Servono due piani turni per confrontare. Crea un altro profilo: non serve reinserire lo stesso ciclo.',
	'compare.createProfile': 'Crea piano turni',
	'compare.openProfiles': 'I miei piani turni',
	'compare.profileA': 'Primo piano',
	'compare.profileB': 'Secondo piano',
	'compare.selectProfileA': 'Seleziona il primo piano: {name}',
	'compare.selectProfileB': 'Seleziona il secondo piano: {name}',
	'compare.swap': 'Scambia',
	'compare.pickTwo': 'Scegli due piani diversi.',
	'compare.prevMonth': 'Mese precedente',
	'compare.nextMonth': 'Mese successivo',
	'compare.today': 'Torna a questo mese',
	'compare.legend': 'La cella mostra {a} / {b} (abbreviazioni)',
	'compare.legendCommonOff':
		'Evidenza verde — giorno di riposo programmato in comune (non malattia).',
	'compare.statsTitle': 'Questo mese',
	'compare.stats.commonOff': 'Giorni di riposo programmati in comune: {count}',
	'compare.stats.bothWork': 'Entrambi lavorano: {count}',
	'compare.stats.onlyFirst': 'Lavora solo {name}: {count}',
	'compare.stats.onlySecond': 'Lavora solo {name}: {count}',
	'compare.stats.nextCommonOff': 'Prossimo riposo in comune: {date}',
	'compare.stats.nextCommonOffNone':
		'Nessun riposo in comune nei prossimi {days} giorni',
	'compare.stats.nextBlock':
		'Prossimo blocco di riposi in comune: {start}–{end} ({count} giorni)',
	'compare.dayTitle': 'Giorno {date}',
	'compare.category.bothOff': 'Riposo programmato in comune',
	'compare.category.bothWork': 'Entrambi lavorano',
	'compare.category.onlyFirst': 'Lavora solo il primo piano',
	'compare.category.onlySecond': 'Lavora solo il secondo piano',
	'compare.category.mixed':
		'Stati non lavorativi misti (es. malattia e riposo)',
	'compare.overnight': 'Il turno supera la mezzanotte',
	'compare.override': 'Modifica manuale: {type}',
	'compare.vacation': 'Ferie',
	'compare.sick': 'Malattia (non conta come riposo in comune)',
	// End Phase 5.3 compare schedules

	// End Phase 5.1 international templates

}
