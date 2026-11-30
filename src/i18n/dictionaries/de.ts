import type { MessageCatalog } from './ru'

/**
 * German message catalog.
 * Uses everyday shift-work terminology (Schichtplan, Frühschicht, Nachtschicht);
 * keys mirror the Russian baseline. Salary copy stays an estimate, not payroll.
 */
export const de: MessageCatalog = {
	// Tabs
	'tabs.calendar': 'Kalender',
	'tabs.today': 'Heute',
	'tabs.stats': 'Statistik',
	'tabs.more': 'Mehr',

	// Common
	'common.back': 'Zurück',
	'common.cancel': 'Abbrechen',
	'common.save': 'Speichern',
	'common.delete': 'Löschen',
	'common.edit': 'Bearbeiten',
	'common.close': 'Schließen',
	'common.done': 'Fertig',
	'common.yes': 'Ja',
	'common.no': 'Nein',
	'common.loading': 'Wird geladen …',
	'common.error': 'Fehler',
	'common.retry': 'Erneut versuchen',
	'common.continue': 'Weiter',
	'common.next': 'Weiter',
	'common.skip': 'Überspringen',
	'common.clear': 'Leeren',
	'common.add': 'Hinzufügen',
	'common.create': 'Erstellen',
	'common.share': 'Teilen',
	'common.today': 'Heute',
	'common.version': 'Version {version}',
	'common.ok': 'Verstanden',
	'common.openSettings': 'Einstellungen öffnen',

	// Language / preferences
	'language.title': 'Sprache',
	'language.system': 'Systemstandard',
	'language.section': 'App-Sprache',
	'language.help':
		'Die App-Sprache hat keinen Einfluss auf die Werberegion oder deine Einwilligung.',
	'weekStart.title': 'Erster Wochentag',
	'weekStart.locale': 'Nach Region',
	'weekStart.monday': 'Montag',
	'weekStart.sunday': 'Sonntag',
	'weekStart.help':
		'Ändert nur die Darstellung des Rasters. Dein Schichtrhythmus verschiebt sich nicht.',
	'currency.title': 'Währung der Schätzung',
	'currency.help':
		'Nur für Anzeige und Eingabe. Es werden keine Wechselkurse angewendet und keine Beträge umgerechnet.',
	'currency.disclaimer':
		'Die Verdienstschätzung ist keine Lohnabrechnung und kein Buchhaltungsdokument.',

	'currency.changeConfirmTitle': 'Währung ändern?',
	'currency.changeConfirmBody': 'Beträge werden nicht umgerechnet. Dieselben Zahlen werden als {code} angezeigt.',
	// More menu
	'more.title': 'Mehr',
	'more.profiles': 'Meine Schichtpläne',
	'more.mySchedule': 'Mein Schichtplan',
	'more.compare': 'Schichtpläne vergleichen',
	'more.salary': 'Vergütung & Verdienst',
	'more.notifications': 'Benachrichtigungen',
	'more.backup': 'Sicherung',
	'more.learning': 'Einführung',
	'more.privacy': 'Datenschutz',
	'more.about': 'Über die App',
	'more.language': 'Sprache & Format',

	// Calendar
	'calendar.share': 'Teilen',
	'calendar.today': 'Heute',
	'calendar.nextShift': 'Nächste Schicht: {when}',
	'calendar.monthSummary': '{shifts} • {hours} • {daysOff}',
	'calendar.shareTitle': 'Schichtplan teilen',
	'calendar.shareFormat': 'Format wählen',
	'calendar.sharePdf': 'PDF',
	'calendar.shareImage': 'Bild',
	'calendar.empty': 'Füge einen Schichtplan hinzu, um deine Schichten zu sehen.',
	'calendar.compareSchedules': 'Zwei Schichtpläne vergleichen',

	// Today
	'today.title': 'Heute',
	'today.dayOff': 'Heute ist frei',
	'today.prefix': 'Heute: {name}',
	'today.next': 'Nächste Schicht',
	'today.hours': 'Stunden',
	'today.note': 'Notiz',

	// Stats
	'stats.title': 'Statistik',
	'stats.period.week': 'Woche',
	'stats.period.month': 'Monat',
	'stats.period.quarter': 'Quartal',
	'stats.period.year': 'Jahr',
	'stats.workDays': 'Arbeitstage',
	'stats.daysOff': 'Freie Tage',
	'stats.hours': 'Stunden',
	'stats.nightShifts': 'Nachtschichten',
	'stats.overtime': 'Überstunden',
	'stats.extraShifts': 'Zusatzschichten',
	'stats.empty': 'Keine Daten für diesen Zeitraum.',

	// Profiles
	'profiles.title': 'Meine Schichtpläne',
	'profiles.add': 'Schichtplan hinzufügen',
	'profiles.rename': 'Umbenennen',
	'profiles.delete': 'Schichtplan löschen',
	'profiles.deleteConfirmTitle': 'Schichtplan löschen?',
	'profiles.deleteConfirmBody':
		'Der Schichtplan und seine Tagesänderungen werden von diesem Gerät entfernt.',
	'profiles.active': 'Aktiv',
	'profiles.empty': 'Bisher gibt es nur einen Hauptschichtplan.',
	'profiles.namePlaceholder': 'Name des Schichtplans',
	'profiles.limit': 'Die maximale Anzahl an Schichtplänen ist erreicht.',

	// My schedule
	'mySchedule.title': 'Mein Schichtplan',
	'mySchedule.cycle': 'Rhythmus',
	'mySchedule.startDate': 'Rhythmusbeginn',
	'mySchedule.editCycle': 'Rhythmus ändern',
	'mySchedule.rebuild': 'Neu aufbauen',

	// Edit day
	'editDay.title': 'Tag',
	'editDay.type': 'Tagesart',
	'editDay.note': 'Notiz',
	'editDay.notePlaceholder': 'Optional',
	'editDay.save': 'Tag speichern',
	'editDay.clearOverride': 'Auf Rhythmus zurücksetzen',
	'editDay.overtime': 'Überstunden (Min.)',
	'editDay.customName': 'Name',
	'editDay.times': 'Zeit',
	'editDay.break': 'Pause (Min.)',

	// Override types
	'override.work': 'Arbeitstag',
	'override.off': 'Frei',
	'override.vacation': 'Urlaub',
	'override.sick': 'Krankheit',
	'override.dayOff': 'Freizeitausgleich',
	'override.extraShift': 'Zusatzschicht',
	'override.overtime': 'Überstunden',
	'override.custom': 'Eigener Tag',

	// Shift kinds / defaults (display only; IDs stay language-neutral)
	'shift.day': 'Tag',
	'shift.night': 'Nacht',
	'shift.off': 'Frei',
	'shift.dayShort': 'T',
	'shift.nightShort': 'N',
	'shift.offShort': 'F',
	'shift.dayTitle': 'Tagschicht',
	'shift.nightTitle': 'Nachtschicht',
	'shift.evening': 'Spätschicht',
	'shift.morning': 'Frühschicht',
	'shift.custom': 'Eigene Schicht',

	// Presets
	'preset.custom': 'Eigener Rhythmus',
	'preset.howYouWork': 'Wie arbeitest du?',
	'preset.choose':
		'Wähle deinen Schichtplan. Du kannst ihn jederzeit ändern.',

	// Onboarding
	'onboarding.profileName.title': 'Name des Schichtplans',
	'onboarding.profileName.help': 'Zum Beispiel: „Ich“ oder „Partner“.',
	'onboarding.profileName.placeholder': 'Ich',
	'onboarding.startDate.title': 'Rhythmusbeginn',
	'onboarding.startDate.help':
		'Wähle den Tag, der dem ersten Schritt deines gewählten Rhythmus entspricht.',
	'onboarding.startDate.hint':
		'Für {cycle} wähle den Tag, der „{first}“ entspricht.',
	'onboarding.startDate.hint22':
		'Für {cycle} wähle den ersten Tag deiner ersten Tagschicht.',
	'onboarding.startDate.change': 'Datum ändern',
	'onboarding.confirm.title': 'Bestätigung',
	'onboarding.confirm.schedule': 'Dein Schichtplan',
	'onboarding.confirm.start': 'Rhythmusbeginn: {date}',
	'onboarding.confirm.create': 'Kalender erstellen',
	'onboarding.done.title': 'Fertig',
	'onboarding.done.body':
		'Weitere Funktionen findest du jederzeit unter „Mehr“ → „Einführung“.',
	'onboarding.custom.title': 'Eigener Rhythmus',
	'onboarding.custom.add': 'Schritt hinzufügen',
	'onboarding.custom.editor': 'Schicht',
	'onboarding.cycleItem.title': 'Rhythmusschritt',

	// Cycle item editor
	'onboarding.cycleItem.missing': 'This shift was already removed.',
	'onboarding.cycleItem.back': 'Back',
	'onboarding.cycleItem.step': 'Shift {index}',
	'onboarding.cycleItem.noHours': 'No working hours',
	'onboarding.cycleItem.replaceWith': 'Ersetzen durch',
	'onboarding.cycleItem.day': 'Day',
	'onboarding.cycleItem.night': 'Night',
	'onboarding.cycleItem.off': 'Day off',
	'onboarding.cycleItem.custom': 'Custom shift',
	'onboarding.cycleItem.editParams': 'Edit details',
	'onboarding.cycleItem.delete': 'Schritt entfernen',

	// Salary
	'salary.title': 'Vergütung & Verdienst',
	'salary.settings': 'Vergütungseinstellungen',
	'salary.estimate': 'Geschätzter Verdienst',
	'salary.enabled': 'Schätzung anzeigen',
	'salary.mode.hourly': 'Stundenlohn',
	'salary.mode.shift': 'Pro Schicht',
	'salary.hourlyRate': 'Stundensatz',
	'salary.shiftRate': 'Satz pro Schicht',
	'salary.nightBonus': 'Nachtzuschlag',
	'salary.nightBonusPercent': 'Nachtzuschlag (%)',
	'salary.overtime': 'Überstunden',
	'salary.overtimeMultiplier': 'Überstundenfaktor',
	'salary.overtimeHourly': 'Stundensatz für Überstunden',
	'salary.extraShiftMultiplier': 'Faktor für Zusatzschichten',
	'salary.regular': 'Reguläre Schichten',
	'salary.night': 'Nachtzuschläge',
	'salary.overtimePay': 'Überstunden',
	'salary.extra': 'Zusatzschichten',
	'salary.total': 'Gesamt (Schätzung)',
	'salary.empty':
		'Aktiviere die Vergütung in den Einstellungen, um eine Schätzung zu sehen.',
	'salary.save': 'Einstellungen speichern',

	// Money validation
	'money.error.empty': 'Gib einen Betrag ein.',
	'money.error.invalid': 'Ungültiger Betrag.',
	'money.error.negative': 'Der Betrag darf nicht negativ sein.',
	'money.error.tooLarge': 'Der Betrag ist zu hoch.',
	'money.error.percent': 'Gib einen Prozentwert ein.',
	'money.error.multiplier': 'Der Faktor muss zwischen 1 und 5 liegen.',

	// Notifications
	'notifications.title': 'Benachrichtigungen',
	'notifications.enable': 'Schichterinnerungen',
	'notifications.offsets': 'Wie früh erinnern',
	'notifications.offset.24h': '24 Stunden vorher',
	'notifications.offset.12h': '12 Stunden vorher',
	'notifications.offset.2h': '2 Stunden vorher',
	'notifications.offset.1h': '1 Stunde vorher',
	'notifications.permission': 'Berechtigung für Benachrichtigungen',
	'notifications.permissionDenied':
		'Erlaube Benachrichtigungen in den Systemeinstellungen.',
	'notifications.channelName': 'Schichterinnerungen',
	'notifications.channelDesc': 'Lokale Erinnerungen vor Schichtbeginn.',
	'notifications.reminderTitle': 'Schicht {when}',
	'notifications.reminderBody': '{shift} · Beginn um {time}',
	'notifications.upcoming': 'Demnächst',
	'notifications.empty': 'Keine anstehenden Schichten für Erinnerungen.',
	'notifications.save': 'Speichern',

	// Backup
	'backup.title': 'Sicherung',
	'backup.export': 'Exportieren',
	'backup.import': 'Importieren',
	'backup.exportDone': 'Sicherung gespeichert.',
	'backup.importDone': 'Daten wiederhergestellt.',
	'backup.importConfirmTitle': 'Lokale Daten ersetzen?',
	'backup.importConfirmBody':
		'Deine aktuellen Schichtpläne und Einstellungen auf diesem Gerät werden durch die Daten aus der Datei ersetzt.',
	'backup.error': 'Der Vorgang mit der Sicherung ist fehlgeschlagen.',
	'backup.help':
		'Die Sicherungsdatei ist unabhängig von der App-Sprache und lässt sich auf andere Geräte übertragen.',

	// Learning / about
	'learning.title': 'Einführung',

	// Learning tutorial body
	'learning.lead': 'Kurzer Überblick der wichtigsten Funktionen. Jederzeit öffnen — Ihre Schichtdaten ändern sich hier nicht.',
	'learning.pathLabel': 'Path: {path}',
	'learning.section.your_schedule.title': 'Ihr Schichtplan',
	'learning.section.your_schedule.p1': 'Pick a ready-made schedule or create your own shift cycle. Set a start date — the app calculates the calendar forward and back automatically.',
	'learning.section.your_schedule.p2': 'The cycle repeats forever: you do not need to enter each month by hand.',
	'learning.section.your_schedule.b1': 'Presets: 2/2, 3/3, 5/2, Day → Night → 48',
	'learning.section.your_schedule.b2': 'Or a custom cycle for your job',
	'learning.section.calendar.title': 'Kalender',
	'learning.section.calendar.p1': 'Each day shows the shift type: D — day, N — night, O — day off.',
	'learning.section.calendar.p2': 'Tap a day to see the shift, working hours and duration.',
	'learning.section.calendar.b1': 'Arrows change the month; Today jumps to the current date',
	'learning.section.calendar.b2': 'Below the grid: day card, next shift and month totals',
	'learning.section.edit_day.title': 'Einzelnen Tag ändern',
	'learning.section.edit_day.p1': 'Changing one day does not shift the main cycle.',
	'learning.section.edit_day.p2': '“Reset to schedule” removes the manual change and shows the cycle shift again.',
	'learning.section.edit_day.b1': 'Day, night, day off',
	'learning.section.edit_day.b2': 'Vacation, sick leave, time off',
	'learning.section.edit_day.b3': 'Extra shift, overtime, other',
	'learning.section.edit_day.b4': 'You can add a note',
	'learning.section.family_schedules.title': 'Familienpläne',
	'learning.section.family_schedules.p1': 'Add a partner’s schedule, a relative, or a second job. Each schedule is stored separately with its own cycle and overrides.',
	'learning.section.family_schedules.p2': 'Mehrere Pläne in dieser App auf diesem Gerät. Keine Synchronisation mit anderen Telefonen.',
	'learning.section.family_schedules.b1': 'Example names: Me, Marina, Side job',
	'learning.section.combined_calendar.title': 'Gemeinsamer Kalender',
	'learning.section.combined_calendar.p1': 'Compare two schedules on one calendar and quickly find days when you are both free.',
	'learning.section.combined_calendar.p2': 'Zuerst einen zweiten Plan hinzufügen. Dann den gemeinsamen Modus im Kalender öffnen.',
	'learning.section.combined_calendar.p3': 'One date shows both shifts, a profile legend and shared days off. Manual day changes including vacation and extra shifts are included.',
	'learning.section.share_schedule.title': 'Plan teilen',
	'learning.section.share_schedule.p1': 'Open the month you need and tap Share. The app builds a PDF you can save or send with another app.',
	'learning.section.share_schedule.p2': 'Exportiert wird der ausgewählte Monat — nicht zwingend der aktuelle. Manuelle Änderungen sind enthalten.',
	'learning.section.share_schedule.p3': 'You can share another profile’s schedule. In Combined mode the PDF includes both schedules and shared days off.',
	'learning.section.today.title': 'Heute',
	'learning.section.today.p1': 'Today shows the current shift, time left until start or end, the next shift and tomorrow.',
	'learning.section.today.p2': 'From here you can edit today or open it in the calendar.',
	'learning.section.statistics.title': 'Statistik',
	'learning.section.statistics.p1': 'Pick a period and see how many shifts and hours you have accumulated.',
	'learning.section.statistics.b1': 'Periods: 7 days, 30 days, 90 days, month, year, all',
	'learning.section.statistics.b2': 'Counts shifts, hours, day and night work, days off',
	'learning.section.statistics.b3': 'Separate: vacation, sick leave, extra shifts, overtime',
	'learning.section.salary.title': 'Lohnschätzung',
	'learning.section.salary.p1': 'Enter an hourly or per-shift rate, night premium, overtime and extra-shift pay.',
	'learning.section.salary.p2': 'Die Schätzung ist ungefähr und kein Arbeitgeber-Lohnzettel.',
	'learning.section.salary.p3': 'The app does not calculate vacation pay, sick pay or taxes.',
	'learning.section.notifications.title': 'Benachrichtigungen',
	'learning.section.notifications.p1': 'Choose when to be reminded about a shift — up to two reminders.',
	'learning.section.notifications.p2': 'Reminders follow the primary schedule. Android must allow notifications for them to fire.',
	'learning.section.backup.title': 'Sicherung',
	'learning.section.backup.p1': 'Create a backup before changing phones or making major edits.',
	'learning.section.backup.p2': 'Schedules, manual changes, pay settings and notification settings are saved.',
	'learning.section.backup.p3': 'Restore replaces current data with the backup contents.',
	'learning.route.calendar': 'Kalender',
	'learning.route.pickDay': 'Pick a day',
	'learning.route.editDay': 'Edit day',
	'learning.route.more': 'Mehr',
	'learning.route.mySchedules': 'My schedules',
	'learning.route.addSchedule': 'Add schedule',
	'learning.route.moreMySchedules': 'More → My schedules',
	'learning.route.calendarCombined': 'Calendar → Combined',
	'learning.route.targetMonth': 'Target month',
	'learning.route.share': 'Share',
	'learning.route.pdf': 'PDF',
	'learning.route.today': 'Heute',
	'learning.route.statistics': 'Statistik',
	'learning.route.salary': 'Pay & salary',
	'learning.route.notifications': 'Notifications',
	'learning.route.backup': 'Sicherung',
	'about.title': 'Über die App',
	'about.name': 'Mein Schichtkalender',
	'about.tagline': 'Der Schichtkalender für Schichtarbeit.',
	'about.developer': 'Entwickler',
	'about.privacy': 'Datenschutzerklärung',
	'about.store': 'App-Seite',

	// Privacy (folded from privacy/strings.ts)
	'privacy.settingsTitle': 'Datenschutz',
	'privacy.consentTitle': 'Werbung und Analyse',
	'privacy.consentBody':
		'Der Schichtkalender funktioniert offline und ohne Konto. Die App ist kostenlos. Die Analyse mit AppMetrica wird separat und nur auf deinen Wunsch aktiviert.',
	'privacy.monetizationNotice':
		'Die App ist dank der angezeigten Werbung kostenlos.',
	'privacy.adsLabel': 'Personalisierte Werbung (Yandex)',
	'privacy.adsHelp':
		'Erlaubt die Datenverarbeitung für relevantere Werbung, wo eine Einwilligung erforderlich ist. Wenn du Personalisierung ablehnst, bedeutet das nicht immer, dass gar keine Werbung angezeigt wird – das hängt von regionalen Vorgaben und den Möglichkeiten des SDK ab.',
	'privacy.analyticsLabel': 'App-Analyse (AppMetrica)',
	'privacy.analyticsHelp':
		'Technische Ereignisse zur Nutzung von Funktionen. Vergütungsdaten, Notizen, Namen von Schichtplänen und dein genauer Schichtplan werden nicht gesendet.',
	'privacy.acceptAll': 'Beides erlauben',
	'privacy.declineOptional': 'Optionales ablehnen',
	'privacy.continueWithAds': 'Weiter',
	'privacy.saveChoices': 'Auswahl speichern',
	'privacy.policy': 'Datenschutzerklärung',
	'privacy.changeConsent': 'Auswahl ändern',
	'privacy.withdrawOptional': 'Optionale Verarbeitung widerrufen',
	'privacy.contact': 'Datenauskunft / Löschanfrage',
	'privacy.clearLocalData': 'Lokale App-Daten löschen',
	'privacy.clearConfirmTitle': 'Lokale Daten löschen?',
	'privacy.clearConfirmBody':
		'Auf diesem Gerät werden Schichtpläne, Profile, Vergütungseinstellungen, Benachrichtigungen und deine gespeicherte Einwilligungsauswahl gelöscht. Bereits exportierte PDFs/Sicherungen und Daten auf Yandex-Servern werden dadurch nicht gelöscht.',
	'privacy.clearConfirmAction': 'Löschen',
	'privacy.persistError':
		'Die Auswahl konnte nicht gespeichert werden. Bitte versuche es erneut.',
	'privacy.vendorNote':
		'Wenn du die App-Analyse deaktivierst, ist dennoch nicht garantiert, dass das Yandex-Werbe-SDK keine Telemetrie erfasst.',
	'privacy.essentialWorks':
		'Die wichtigsten Kalenderfunktionen stehen auch ohne App-Analyse zur Verfügung.',

	// PDF
	'pdf.title': 'Schichtplan',
	'pdf.legend': 'Legende',
	'pdf.legend.day': 'Tag',
	'pdf.legend.night': 'Nacht',
	'pdf.legend.off': 'Frei',
	'pdf.legend.override': 'Tagesänderung',
	'pdf.stats': 'Übersicht',
	'pdf.salary': 'Geschätzter Verdienst',
	'pdf.footerDownload': 'App herunterladen',
	'pdf.shareSubject': 'Mein Schichtplan',

	// PDF summary semantics
	'pdf.summary.workShifts': 'Schichten',
	'pdf.summary.workHours': 'Arbeitsstunden',
	'pdf.summary.offDays': 'Freie Tage',
	'pdf.summary.vacation': 'Urlaub',
	'pdf.summary.sick': 'Krankheit',
	'pdf.summary.dayOff': 'Freistellung',
	'pdf.summary.extraShifts': 'Zusatzschichten',
	'pdf.summary.overtime': 'Überstunden',
	'pdf.commonOff': 'Gemeinsame freie Tage: {count}',
	'pdf.combinedHint': 'In jeder Zelle: erste Zeile — {primary}, zweite — {secondary}.',

	// Counts / plurals (templates with {count})
	'count.shifts.one': '{count} Schicht',
	'count.shifts.few': '{count} Schichten',
	'count.shifts.many': '{count} Schichten',
	'count.shifts.other': '{count} Schichten',
	'count.hours.one': '{count} Std.',
	'count.hours.few': '{count} Std.',
	'count.hours.many': '{count} Std.',
	'count.hours.other': '{count} Std.',
	'count.daysOff.one': '{count} freier Tag',
	'count.daysOff.few': '{count} freie Tage',
	'count.daysOff.many': '{count} freie Tage',
	'count.daysOff.other': '{count} freie Tage',

	// A11y
	'a11y.previousMonth': 'Vorheriger Monat',
	'a11y.nextMonth': 'Nächster Monat',
	'a11y.profileSwitcher': 'Schichtplan wechseln',
	'a11y.openDay': 'Tag {date} öffnen',

	// ---------------------------------------------------------------
	// Screen wiring — copy used directly by UI screens and components
	// ---------------------------------------------------------------

	// Shared helpers
	'common.tomorrow': 'Morgen',
	'common.saving': 'Speichern …',
	'common.wait': 'Bitte warten …',
	'common.reset': 'Zurücksetzen',
	'common.createScheduleFirst': 'Erstelle zuerst einen Schichtplan',
	'duration.hours': '{hours} Std.',
	'duration.minutes': '{minutes} Min.',
	'duration.hoursMinutes': '{hours} Std. {minutes} Min.',
	'count.days.one': '{count} Tag',
	'count.days.few': '{count} Tage',
	'count.days.many': '{count} Tage',
	'count.days.other': '{count} Tage',

	// Calendar extras
	'calendar.noWorkShifts': 'Keine Arbeitsschichten im aktuellen Zyklus',
	'calendar.shareHintTitle': 'Schichtplan teilen',
	'calendar.shareHintBody':
		'Öffne den gewünschten Monat und tippe auf „Teilen“, um ein PDF zu speichern oder zu senden.',
	'calendar.shareUnavailable': 'Das Teilen-Menü konnte nicht geöffnet werden',
	'calendar.pdfFailed': 'Das PDF konnte nicht erstellt werden',
	'calendar.creatingPdf': 'PDF wird erstellt …',
	'calendar.backToToday': 'Zurück zum aktuellen Monat',
	'calendar.sharePdfA11y': 'Schichtplan als PDF teilen',
	'calendar.scheduleOf': 'Schichtplan: {name}',
	'calendar.combined': 'Gemeinsam',
	'calendar.combinedA11y': 'Gemeinsamer Kalender',
	'calendar.commonDaysOff': 'Gemeinsame freie Tage: {count}',

	// Day details
	'day.edit': 'Tag bearbeiten',
	'day.restore': 'Auf Schichtplan zurücksetzen',
	'day.worked': '{duration} gearbeitet',
	'day.breakLine': 'Pause: {duration}',
	'day.overtimeLine': 'Überstunden: {duration}',
	'day.overridden': 'Manuell geändert',
	'day.overriddenA11y': 'manuell geändert',

	// Short codes for one-day override types (calendar cells)
	'override.vacationShort': 'URL',
	'override.sickShort': 'KR',
	'override.dayOffShort': 'FZA',
	'override.extraShiftShort': 'ZS',
	'override.overtimeShort': 'ÜS',
	'override.customShort': 'ET',

	// Today extras
	'today.createSchedule': 'Schichtplan erstellen',
	'today.openCalendar': 'Im Kalender öffnen',
	'today.editToday': 'Heute bearbeiten',
	'today.vacation': 'Heute: Urlaub',
	'today.sick': 'Heute: Krankheit',
	'today.leave': 'Heute: Freizeitausgleich',
	'today.extraShift': 'Heute: Zusatzschicht',
	'today.completed': 'Die heutige Schicht ist beendet',
	'today.now': 'Jetzt: {name}',
	'today.countdownStart': 'Beginn in: {duration}',
	'today.countdownEnd': 'Ende in: {duration}',

	// Stats extras
	'stats.period.days7': '7 Tage',
	'stats.period.days30': '30 Tage',
	'stats.period.days90': '90 Tage',
	'stats.period.all': 'Alles',
	'stats.forPeriod': 'Im Zeitraum',
	'stats.dayShifts': 'Tagschichten',
	'stats.otherShifts': 'Andere',
	'stats.estimatedEarnings': 'Geschätzter Verdienst',
	'stats.setupSalary': 'Verdienstschätzung einrichten',
	'stats.salaryPrimaryOnly':
		'Die Verdienstschätzung ist für den Hauptplan verfügbar',
	'stats.openCalendar': 'Kalender öffnen',

	// About extras
	'about.description':
		'Ein Kalender für Schichtarbeit. Die wichtigsten Plandaten werden auf diesem Gerät gespeichert. Für Analyse und Werbung werden SDKs von Drittanbietern verwendet — Details stehen in der Datenschutzerklärung.',
	'about.openDeveloperSite': 'Website des Entwicklers öffnen',
	'about.openPrivacy': 'Datenschutzerklärung öffnen',
	'about.writeDeveloper': 'Entwickler schreiben',
	'about.otherApps': 'Unsere weiteren Apps',

	// Profiles extras
	'profiles.deleteTitle': 'Schichtplan „{name}“ löschen?',
	'profiles.deleteBody':
		'Die Schichten und Tagesänderungen dieses Plans werden gelöscht.',
	'profiles.primary': 'Hauptplan',
	'profiles.todayLine': 'Heute: {short} · {name}',
	'profiles.renameTitle': 'Name des Plans',
	'profiles.fieldName': 'Name',

	// My schedule extras
	'mySchedule.schedule': 'Schichtplan',
	'mySchedule.type': 'Typ',
	'mySchedule.customType': 'Eigener Plan',
	'mySchedule.resetPrimary': 'Hauptplan zurücksetzen',
	'mySchedule.resetTitle': 'Hauptplan zurücksetzen?',
	'mySchedule.resetBody':
		'Der Hauptplan wird gelöscht. Du kannst ihn jederzeit neu erstellen.',
	'mySchedule.resetHint':
		'Um den Hauptplan zurückzusetzen, lösche zuerst die anderen unter „Meine Schichtpläne“.',

	// Notifications extras
	'notifications.lead':
		'Erinnerungen gelten für den Hauptplan: {name}',
	'notifications.permissionGranted': 'Benachrichtigungen sind aktiviert',
	'notifications.permissionPending':
		'Die Berechtigung wird beim Aktivieren der Erinnerungen angefragt.',
	'notifications.when': 'Wann erinnern',
	'notifications.maxTwo': 'Du kannst bis zu zwei Zeitpunkte wählen.',
	'notifications.custom': 'Eigener Wert',
	'notifications.customAmount': 'Zahl',
	'notifications.unit.minutes': 'Minuten',
	'notifications.unit.hours': 'Stunden',
	'notifications.errorCustomRange':
		'Eigener Wert: von 15 Minuten bis 7 Tage.',
	'notifications.errorNone': 'Wähle mindestens eine Erinnerung.',
	'notifications.errorSave':
		'Die Benachrichtigungseinstellungen konnten nicht gespeichert werden.',
	'notifications.reminderLine': 'Erinnerung: {when}',
	'notifications.reminderPast':
		'Die Erinnerung für diese Schicht liegt bereits in der Vergangenheit.',
	'notifications.noUpcoming': 'Keine bevorstehenden Arbeitsschichten',
	'notifications.captionEnabled': 'Schichterinnerungen sind aktiv',
	'notifications.captionOne': 'Erinnerung {offset} vor Schichtbeginn ist aktiv',
	'notifications.captionTwo':
		'Erinnerungen {first} und {second} vor Schichtbeginn sind aktiv',

	// Backup extras
	'backup.lead':
		'Speichere Schichtpläne, Verdienst- und Benachrichtigungseinstellungen in einer JSON-Datei auf diesem Gerät oder stelle sie aus einer früheren Sicherung wieder her. Es wird keine Cloud verwendet.',
	'backup.createSection': 'Erstellen',
	'backup.createHelp':
		'Die Datei kann über das Teilen-Menü des Systems gespeichert werden.',
	'backup.create': 'Sicherung erstellen',
	'backup.restoreSection': 'Wiederherstellen',
	'backup.restoreHelp':
		'Wähle eine JSON-Datei. Die aktuellen Daten werden erst nach Bestätigung ersetzt.',
	'backup.restoreFromFile': 'Aus Datei wiederherstellen',
	'backup.previewSection': 'Dateiprüfung',
	'backup.previewFrom': 'Sicherung vom {date}',
	'backup.previewProfiles': 'Pläne: {count}',
	'backup.previewPrimary': 'Hauptplan: {name}',
	'backup.previewSalary': 'Verdienst: {value}',
	'backup.previewNotifications': 'Benachrichtigungen: {value}',
	'backup.valueConfigured': 'eingerichtet',
	'backup.valueNotConfigured': 'nicht eingerichtet',
	'backup.valueOn': 'an',
	'backup.valueOff': 'aus',
	'backup.replaceWarning': 'Die aktuellen Daten werden ersetzt.',
	'backup.restore': 'Wiederherstellen',
	'backup.restoring': 'Wird wiederhergestellt …',
	'backup.createFirst': 'Erstelle zuerst mindestens einen Schichtplan.',
	'backup.fileReady': 'Datei bereit: {fileName}',
	'backup.createFailed': 'Die Sicherung konnte nicht erstellt werden.',
	'backup.restoredStatus': 'Daten aus der Sicherung wiederhergestellt.',
	'backup.restoreConfirmTitle': 'Daten wiederherstellen?',
	'backup.restoreConfirmBody':
		'Die aktuellen Daten werden ersetzt. Das lässt sich nicht rückgängig machen.',
	'backup.error.not_backup':
		'Diese Datei ist keine Sicherung dieser App',
	'backup.error.unsupported_version':
		'Diese Sicherungsversion wird nicht unterstützt',
	'backup.error.corrupt': 'Die Datei ist beschädigt',
	'backup.error.restore_failed':
		'Die Daten konnten nicht wiederhergestellt werden',

	// Salary extras
	'salary.owner': 'Schichtplan: {name}',
	'salary.intro':
		'Wähle die Art der Bezahlung. Die Schätzung ist unverbindlich und hängt von deinen Eingaben ab.',
	'salary.primaryOnly':
		'Die Verdienstschätzung wird nur für den Hauptplan berechnet.',
	'salary.estimated': 'Geschätzt',
	'salary.basePay': 'Grundvergütung',
	'salary.disclaimerPayslip':
		'Die Schätzung ist unverbindlich und keine Gehaltsabrechnung des Arbeitgebers.',
	'salary.disclaimerExclusions':
		'Urlaubsentgelt, Krankengeld, Steuern und weitere Zahlungen sind nicht enthalten.',
	'salary.disclaimerLeave':
		'Urlaubs- und Krankheitstage sind in der Schätzung nicht enthalten.',
	'salary.disableTitle': 'Verdienstschätzung ausschalten?',
	'salary.disableBody':
		'Dein Satz bleibt gespeichert, der geschätzte Verdienst wird jedoch ausgeblendet.',
	'salary.disableAction': 'Ausschalten',
	'salary.resetTitle': 'Vergütungseinstellungen zurücksetzen?',
	'salary.resetBody':
		'Satz und Zuschläge werden gelöscht. Der Schichtplan bleibt unverändert.',
	'salary.method': 'Vergütungsart',
	'salary.overtimeEnabled': 'Überstundenvergütung',
	'salary.extraSection': 'Zusatzschicht',
	'salary.disable': 'Verdienstschätzung ausschalten',
	'salary.reset': 'Vergütungseinstellungen zurücksetzen',
	'salary.preview.hourly': 'Bei {rate}/Std. ergibt eine 12-Std.-Schicht ≈ {amount}',
	'salary.preview.hourlyNight': 'Nachtschicht 12 Std. ≈ {amount}',
	'salary.preview.shift': 'Schicht ≈ {amount}',
	'salary.preview.shiftNight': 'Nachtschicht ≈ {amount}',
	'money.error.rateZero': 'Gib einen Satz größer als null ein.',
	'money.error.percentInvalid': 'Ungültiger Prozentwert.',
	'money.error.percentTooLarge': 'Der Prozentwert ist zu groß.',
	'money.error.multiplierInvalid': 'Ungültiger Faktor.',

	// Edit day extras
	'editDay.scheduleLine': 'Laut Schichtplan: {title}',
	'editDay.kind.base': 'Wie im Schichtplan lassen',
	'editDay.kind.extraShift': 'Zusatzschicht',
	'editDay.kind.custom': 'Sonstiges',
	'editDay.startTime': 'Beginn',
	'editDay.endTime': 'Ende',
	'editDay.overtimeHours': 'Überstunden (Stunden)',
	'editDay.overtimeMinutes': 'Überstunden (Minuten)',
	'editDay.customNamePlaceholder': 'Vertretung',
	'editDay.customShort': 'Kürzel',
	'editDay.customShortPlaceholder': 'VT',
	'editDay.nonWork': 'Arbeitsfrei',
	'editDay.error.date': 'Ungültiges Datum.',
	'editDay.error.noteLength': 'Die Notiz darf höchstens {max} Zeichen lang sein.',
	'editDay.error.overtimeRequired': 'Gib die Dauer der Überstunden an.',
	'editDay.error.overtimeMax': 'Überstunden dürfen höchstens 24 Stunden betragen.',
	'editDay.error.nameRequired': 'Gib einen Namen ein.',
	'editDay.error.nameLength': 'Der Name darf höchstens {max} Zeichen lang sein.',
	'editDay.error.shortRequired': 'Gib ein Kürzel ein.',
	'editDay.error.shortLength':
		'Das Kürzel muss {min}–{max} Zeichen lang sein.',
	'editDay.error.timesRequired': 'Gib Beginn und Ende an.',
	'editDay.error.breakInvalid': 'Die Pause muss eine ganze Zahl von Minuten sein.',

	// Onboarding extras
	'onboarding.profileName.question': 'Für wen ist dieser Schichtplan?',
	'onboarding.profileName.examples':
		'Zum Beispiel: Partner, Nebenjob, Zweitjob.',
	'onboarding.profileName.fieldLabel': 'Name',
	'onboarding.profileName.examplePlaceholder': 'Partner',
	'onboarding.startDate.question': 'Wann beginnt dein Zyklus?',
	'onboarding.startDate.hintDayNight':
		'Wähle für den Plan {cycle} den ersten Tag der Tagschicht.',
	'onboarding.startDate.firstElement': 'dem ersten Element',
	'onboarding.combinedHint.title': 'Pläne vergleichen',
	'onboarding.combinedHint.body':
		'Öffne „Kalender“ → „Gemeinsam“, um die Schichten nebeneinander zu sehen und gemeinsame freie Tage zu finden.',
	'onboarding.nav.newSchedule': 'Neuer Schichtplan',

	// Custom cycle builder
	'custom.title': 'Eigenen Zyklus erstellen',
	'custom.subtitle': 'Add shifts in the order they repeat.',
	'custom.cycleMeta': 'Cycle: {count} · max {max}',
	'custom.empty': 'Empty so far',
	'custom.addDay': '+ Day',
	'custom.addNight': '+ Night',
	'custom.addOff': '+ Day off',
	'custom.addCustom': '+ Custom shift',
	'custom.alertTitle': 'Cycle',
	'custom.shiftTitle': 'Eigene Schicht',
	'custom.fieldName': 'Name',
	'custom.fieldShort': 'Short',
	'custom.startTime': 'Start time',
	'custom.endTime': 'End time',
	'custom.breakMinutes': 'Break, minutes',
	'custom.color': 'Color',
	'custom.namePlaceholder': 'Evening',
	'custom.shortPlaceholder': 'Ev',
'preset.customCard': 'Eigener Plan',
	'preset.customCardBody': 'Stelle deine Schichtfolge selbst zusammen.',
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
	'preset.search': 'Schichten suchen',
	'preset.searchPlaceholder': 'Name, Alias oder Muster…',
	'preset.category.all': 'Alle',
	'preset.category.popular': 'Beliebt',
	'preset.category.fixed': 'Feste Zyklen',
	'preset.category.rotating': 'Tag/Nacht-Rotation',
	'preset.category.extended': 'Lange Dienste',
	'preset.category.weekly': 'Wöchentlich',
	'preset.cycleLength': '{count}-Tage-Zyklus',
	'preset.typicalHours': 'Typisch ~{hours} Std.',
	'onboarding.cyclePosition.title': 'Welcher Zyklustag ist Ihr Startdatum?',
	'onboarding.cyclePosition.help': 'Tippen Sie den Tag im Muster, der zu Ihrem Startdatum passt.',
	'onboarding.cyclePosition.day': 'Tag {index}: {label}',
	'shift.afternoon': 'Spätschicht',
	'shift.afternoonShort': 'S',
	'shift.afternoonTitle': 'Spätschicht',
	'shift.morningShort': 'F',
	'shift.morningTitle': 'Frühschicht',
	'shift.duty24': '24-Stunden-Dienst',
	'shift.duty24Short': '24',
	'shift.duty24Title': '24-Stunden-Dienst',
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
	'widget.setupRequired': 'Öffnen Sie die App, um den Dienstplan einzurichten',
	'widget.openApp': 'App öffnen',
	'widget.expired': 'Öffnen Sie die App, um das Widget zu aktualisieren',
	'widget.tomorrow': 'Morgen',
	'widget.today': 'Heute',
	'widget.noProfile': 'Kein Profil',
	'widget.profileDeleted': 'Profil gelöscht — wählen Sie ein anderes in den Widget-Einstellungen',
	'widget.picker.small': 'Schicht — Heute',
	'widget.picker.compact': 'Schicht — Demnächst',
	'widget.picker.monthly': 'Schicht — Monat',
	// End Phase 5.2 Android widgets

	// Phase 5.3 compare schedules
	'compare.title': 'Schichtpläne vergleichen',
	'compare.scheduleDayDisclaimer':
		'Vergleich nach Kalendertagen des Plans — nicht nach freier Zeit in Minuten. Nacht- und Langschichten können Tagesgrenzen überschreiten.',
	'compare.needTwoProfiles':
		'Zum Vergleichen brauchst du zwei Pläne. Erstelle ein weiteres Profil — denselben Zyklus musst du nicht erneut eingeben.',
	'compare.createProfile': 'Schichtplan erstellen',
	'compare.openProfiles': 'Meine Schichtpläne',
	'compare.profileA': 'Erster Plan',
	'compare.profileB': 'Zweiter Plan',
	'compare.selectProfileA': 'Ersten Plan wählen: {name}',
	'compare.selectProfileB': 'Zweiten Plan wählen: {name}',
	'compare.swap': 'Tauschen',
	'compare.pickTwo': 'Wähle zwei unterschiedliche Pläne.',
	'compare.prevMonth': 'Vorheriger Monat',
	'compare.nextMonth': 'Nächster Monat',
	'compare.today': 'Zum aktuellen Monat',
	'compare.legend': 'Zelle zeigt {a} / {b} Schichtkürzel',
	'compare.legendCommonOff':
		'Grüne Markierung — gemeinsamer geplanter freier Tag (kein Krankenstand).',
	'compare.statsTitle': 'Dieser Monat',
	'compare.stats.commonOff': 'Gemeinsame geplante freie Tage: {count}',
	'compare.stats.bothWork': 'Beide arbeiten: {count}',
	'compare.stats.onlyFirst': 'Nur {name} arbeitet: {count}',
	'compare.stats.onlySecond': 'Nur {name} arbeitet: {count}',
	'compare.stats.nextCommonOff': 'Nächster gemeinsamer freier Tag: {date}',
	'compare.stats.nextCommonOffNone':
		'Kein gemeinsamer freier Tag in den nächsten {days} Tagen',
	'compare.stats.nextBlock':
		'Nächster Block gemeinsamer freier Tage: {start}–{end} ({count} Tage)',
	'compare.dayTitle': 'Tag {date}',
	'compare.category.bothOff': 'Gemeinsamer geplanter freier Tag',
	'compare.category.bothWork': 'Beide arbeiten',
	'compare.category.onlyFirst': 'Nur der erste Plan arbeitet',
	'compare.category.onlySecond': 'Nur der zweite Plan arbeitet',
	'compare.category.mixed':
		'Gemischte Nicht-Arbeitsstatus (z. B. Krankenstand und frei)',
	'compare.overnight': 'Schicht überschreitet Mitternacht',
	'compare.override': 'Manuelle Änderung: {type}',
	'compare.vacation': 'Urlaub',
	'compare.sick': 'Krankenstand (zählt nicht als gemeinsamer freier Tag)',
	// End Phase 5.3 compare schedules

	// End Phase 5.1 international templates

}
