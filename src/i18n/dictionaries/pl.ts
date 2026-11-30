import type { MessageCatalog } from './ru'

/**
 * Polish message catalog.
 * Natural shift-work vocabulary (grafik, zmiana, nadgodziny, dzień wolny);
 * keys mirror the Russian baseline. Salary copy stays an estimate, not payroll.
 * Plural forms follow one/few/many/other (Polish uses one/few/many).
 */
export const pl: MessageCatalog = {
	// Tabs
	'tabs.calendar': 'Kalendarz',
	'tabs.today': 'Dziś',
	'tabs.stats': 'Statystyki',
	'tabs.more': 'Więcej',

	// Common
	'common.back': 'Wstecz',
	'common.cancel': 'Anuluj',
	'common.save': 'Zapisz',
	'common.delete': 'Usuń',
	'common.edit': 'Edytuj',
	'common.close': 'Zamknij',
	'common.done': 'Gotowe',
	'common.yes': 'Tak',
	'common.no': 'Nie',
	'common.loading': 'Ładowanie…',
	'common.error': 'Błąd',
	'common.retry': 'Spróbuj ponownie',
	'common.continue': 'Kontynuuj',
	'common.next': 'Dalej',
	'common.skip': 'Pomiń',
	'common.clear': 'Wyczyść',
	'common.add': 'Dodaj',
	'common.create': 'Utwórz',
	'common.share': 'Udostępnij',
	'common.today': 'Dziś',
	'common.version': 'Wersja {version}',
	'common.ok': 'Rozumiem',
	'common.openSettings': 'Otwórz ustawienia',

	// Language / preferences
	'language.title': 'Język',
	'language.system': 'Jak w systemie',
	'language.section': 'Język aplikacji',
	'language.help':
		'Język interfejsu nie wpływa na region reklam ani na zgodę.',
	'weekStart.title': 'Pierwszy dzień tygodnia',
	'weekStart.locale': 'Według regionu',
	'weekStart.monday': 'Poniedziałek',
	'weekStart.sunday': 'Niedziela',
	'weekStart.help':
		'Zmienia tylko wygląd siatki. Cykl zmian się nie przesuwa.',
	'currency.title': 'Waluta szacunków',
	'currency.help':
		'Tylko wyświetlanie i wprowadzanie. Kursy walut nie są stosowane, a kwoty nie są przeliczane.',
	'currency.disclaimer':
		'Szacunek zarobków nie jest wyliczeniem wynagrodzenia ani dokumentem księgowym.',

	'currency.changeConfirmTitle': 'Zmienić walutę?',
	'currency.changeConfirmBody': 'Kwoty nie są przeliczane. Te same liczby będą wyświetlane jako {code}.',
	// More menu
	'more.title': 'Więcej',
	'more.profiles': 'Moje grafiki',
	'more.mySchedule': 'Mój grafik',
	'more.compare': 'Porównaj grafiki',
	'more.salary': 'Wynagrodzenie i zarobki',
	'more.notifications': 'Powiadomienia',
	'more.backup': 'Kopia zapasowa',
	'more.learning': 'Przewodnik',
	'more.privacy': 'Prywatność',
	'more.about': 'O aplikacji',
	'more.language': 'Język i format',

	// Calendar
	'calendar.share': 'Udostępnij',
	'calendar.today': 'Dziś',
	'calendar.nextShift': 'Następna zmiana: {when}',
	'calendar.monthSummary': '{shifts} • {hours} • {daysOff}',
	'calendar.shareTitle': 'Udostępnij grafik',
	'calendar.shareFormat': 'Wybierz format',
	'calendar.sharePdf': 'PDF',
	'calendar.shareImage': 'Obraz',
	'calendar.empty': 'Dodaj grafik, aby zobaczyć swoje zmiany.',
	'calendar.compareSchedules': 'Porównaj dwa grafiki',

	// Today
	'today.title': 'Dziś',
	'today.dayOff': 'Dziś masz dzień wolny',
	'today.prefix': 'Dziś: {name}',
	'today.next': 'Następna zmiana',
	'today.hours': 'Godziny',
	'today.note': 'Notatka',

	// Stats
	'stats.title': 'Statystyki',
	'stats.period.week': 'Tydzień',
	'stats.period.month': 'Miesiąc',
	'stats.period.quarter': 'Kwartał',
	'stats.period.year': 'Rok',
	'stats.workDays': 'Dni pracy',
	'stats.daysOff': 'Dni wolne',
	'stats.hours': 'Godziny',
	'stats.nightShifts': 'Zmiany nocne',
	'stats.overtime': 'Nadgodziny',
	'stats.extraShifts': 'Dodatkowe zmiany',
	'stats.empty': 'Brak danych za ten okres.',

	// Profiles
	'profiles.title': 'Moje grafiki',
	'profiles.add': 'Dodaj grafik',
	'profiles.rename': 'Zmień nazwę',
	'profiles.delete': 'Usuń grafik',
	'profiles.deleteConfirmTitle': 'Usunąć grafik?',
	'profiles.deleteConfirmBody':
		'Grafik i jego zmiany dni zostaną usunięte z tego urządzenia.',
	'profiles.active': 'Aktywny',
	'profiles.empty': 'Na razie masz jeden główny grafik.',
	'profiles.namePlaceholder': 'Nazwa grafiku',
	'profiles.limit': 'Osiągnięto limit grafików.',

	// My schedule
	'mySchedule.title': 'Mój grafik',
	'mySchedule.cycle': 'Cykl',
	'mySchedule.startDate': 'Początek cyklu',
	'mySchedule.editCycle': 'Zmień cykl',
	'mySchedule.rebuild': 'Zbuduj od nowa',

	// Edit day
	'editDay.title': 'Dzień',
	'editDay.type': 'Typ dnia',
	'editDay.note': 'Notatka',
	'editDay.notePlaceholder': 'Opcjonalnie',
	'editDay.save': 'Zapisz dzień',
	'editDay.clearOverride': 'Przywróć cykl',
	'editDay.overtime': 'Nadgodziny (min)',
	'editDay.customName': 'Nazwa',
	'editDay.times': 'Godziny pracy',
	'editDay.break': 'Przerwa (min)',

	// Override types
	'override.work': 'Dzień pracy',
	'override.off': 'Dzień wolny',
	'override.vacation': 'Urlop',
	'override.sick': 'Zwolnienie lekarskie',
	'override.dayOff': 'Odbiór dnia wolnego',
	'override.extraShift': 'Dodatkowa zmiana',
	'override.overtime': 'Nadgodziny',
	'override.custom': 'Własny dzień',

	// Shift kinds / defaults (display only; IDs stay language-neutral)
	'shift.day': 'Dzienna',
	'shift.night': 'Nocna',
	'shift.off': 'Wolne',
	'shift.dayShort': 'D',
	'shift.nightShort': 'N',
	'shift.offShort': 'W',
	'shift.dayTitle': 'Zmiana dzienna',
	'shift.nightTitle': 'Zmiana nocna',
	'shift.evening': 'Popołudniowa',
	'shift.morning': 'Poranna',
	'shift.custom': 'Własna zmiana',

	// Presets
	'preset.custom': 'Własny cykl',
	'preset.howYouWork': 'Jak pracujesz?',
	'preset.choose':
		'Wybierz swój grafik. Zawsze możesz go później zmienić.',

	// Onboarding
	'onboarding.profileName.title': 'Nazwa grafiku',
	'onboarding.profileName.help': 'Na przykład: „Ja” lub „Partner”.',
	'onboarding.profileName.placeholder': 'Ja',
	'onboarding.startDate.title': 'Początek cyklu',
	'onboarding.startDate.help':
		'Wybierz dzień odpowiadający pierwszemu elementowi wybranego cyklu.',
	'onboarding.startDate.hint':
		'Dla grafiku {cycle} wskaż dzień odpowiadający „{first}”.',
	'onboarding.startDate.hint22':
		'Dla grafiku {cycle} wskaż pierwszy dzień pierwszej zmiany dziennej.',
	'onboarding.startDate.change': 'Zmień datę',
	'onboarding.confirm.title': 'Potwierdzenie',
	'onboarding.confirm.schedule': 'Twój grafik',
	'onboarding.confirm.start': 'Początek cyklu: {date}',
	'onboarding.confirm.create': 'Utwórz kalendarz',
	'onboarding.done.title': 'Gotowe',
	'onboarding.done.body':
		'Pozostałe funkcje znajdziesz zawsze w „Więcej” → „Przewodnik”.',
	'onboarding.custom.title': 'Własny cykl',
	'onboarding.custom.add': 'Dodaj element',
	'onboarding.custom.editor': 'Zmiana',
	'onboarding.cycleItem.title': 'Element cyklu',

	// Cycle item editor
	'onboarding.cycleItem.missing': 'This shift was already removed.',
	'onboarding.cycleItem.back': 'Back',
	'onboarding.cycleItem.step': 'Shift {index}',
	'onboarding.cycleItem.noHours': 'No working hours',
	'onboarding.cycleItem.replaceWith': 'Zastąp przez',
	'onboarding.cycleItem.day': 'Day',
	'onboarding.cycleItem.night': 'Night',
	'onboarding.cycleItem.off': 'Day off',
	'onboarding.cycleItem.custom': 'Custom shift',
	'onboarding.cycleItem.editParams': 'Edit details',
	'onboarding.cycleItem.delete': 'Remove step',

	// Salary
	'salary.title': 'Wynagrodzenie i zarobki',
	'salary.settings': 'Ustawienia wynagrodzenia',
	'salary.estimate': 'Szacowane zarobki',
	'salary.enabled': 'Pokaż szacunek',
	'salary.mode.hourly': 'Godzinowo',
	'salary.mode.shift': 'Za zmianę',
	'salary.hourlyRate': 'Stawka godzinowa',
	'salary.shiftRate': 'Stawka za zmianę',
	'salary.nightBonus': 'Dodatek za pracę w nocy',
	'salary.nightBonusPercent': 'Procent dodatku nocnego',
	'salary.overtime': 'Nadgodziny',
	'salary.overtimeMultiplier': 'Mnożnik za nadgodziny',
	'salary.overtimeHourly': 'Stawka za nadgodzinę',
	'salary.extraShiftMultiplier': 'Mnożnik za dodatkową zmianę',
	'salary.regular': 'Zmiany podstawowe',
	'salary.night': 'Dodatki nocne',
	'salary.overtimePay': 'Nadgodziny',
	'salary.extra': 'Dodatkowe zmiany',
	'salary.total': 'Razem (szacunek)',
	'salary.empty':
		'Włącz wynagrodzenie w ustawieniach, aby zobaczyć szacunek.',
	'salary.save': 'Zapisz ustawienia',

	// Money validation
	'money.error.empty': 'Podaj kwotę.',
	'money.error.invalid': 'Nieprawidłowa kwota.',
	'money.error.negative': 'Kwota nie może być ujemna.',
	'money.error.tooLarge': 'Kwota jest zbyt duża.',
	'money.error.percent': 'Podaj wartość procentową.',
	'money.error.multiplier': 'Mnożnik musi mieścić się w zakresie od 1 do 5.',

	// Notifications
	'notifications.title': 'Powiadomienia',
	'notifications.enable': 'Przypomnienia o zmianach',
	'notifications.offsets': 'Z jakim wyprzedzeniem przypominać',
	'notifications.offset.24h': '24 godziny wcześniej',
	'notifications.offset.12h': '12 godzin wcześniej',
	'notifications.offset.2h': '2 godziny wcześniej',
	'notifications.offset.1h': '1 godzinę wcześniej',
	'notifications.permission': 'Zgoda na powiadomienia',
	'notifications.permissionDenied':
		'Zezwól na powiadomienia w ustawieniach systemu.',
	'notifications.channelName': 'Przypomnienia o zmianach',
	'notifications.channelDesc': 'Lokalne przypomnienia przed początkiem zmiany.',
	'notifications.reminderTitle': 'Zmiana {when}',
	'notifications.reminderBody': '{shift} · początek o {time}',
	'notifications.upcoming': 'Najbliższe',
	'notifications.empty': 'Brak najbliższych zmian roboczych do przypomnienia.',
	'notifications.save': 'Zapisz',

	// Backup
	'backup.title': 'Kopia zapasowa',
	'backup.export': 'Eksportuj',
	'backup.import': 'Importuj',
	'backup.exportDone': 'Kopia zapisana.',
	'backup.importDone': 'Dane przywrócone.',
	'backup.importConfirmTitle': 'Zastąpić dane lokalne?',
	'backup.importConfirmBody':
		'Obecne grafiki i ustawienia na urządzeniu zostaną zastąpione danymi z pliku.',
	'backup.error': 'Nie udało się wykonać operacji na kopii.',
	'backup.help':
		'Plik kopii nie zależy od języka interfejsu i można go przenosić między urządzeniami.',

	// Learning / about
	'learning.title': 'Przewodnik',

	// Learning tutorial body
	'learning.lead': 'A short guide to the main features. Open it anytime — your schedule data is never changed from here.',
	'learning.pathLabel': 'Path: {path}',
	'learning.section.your_schedule.title': 'Twój grafik',
	'learning.section.your_schedule.p1': 'Pick a ready-made schedule or create your own shift cycle. Set a start date — the app calculates the calendar forward and back automatically.',
	'learning.section.your_schedule.p2': 'The cycle repeats forever: you do not need to enter each month by hand.',
	'learning.section.your_schedule.b1': 'Presets: 2/2, 3/3, 5/2, Day → Night → 48',
	'learning.section.your_schedule.b2': 'Or a custom cycle for your job',
	'learning.section.calendar.title': 'Kalendarz',
	'learning.section.calendar.p1': 'Each day shows the shift type: D — day, N — night, O — day off.',
	'learning.section.calendar.p2': 'Tap a day to see the shift, working hours and duration.',
	'learning.section.calendar.b1': 'Arrows change the month; Today jumps to the current date',
	'learning.section.calendar.b2': 'Below the grid: day card, next shift and month totals',
	'learning.section.edit_day.title': 'Zmień pojedynczy dzień',
	'learning.section.edit_day.p1': 'Changing one day does not shift the main cycle.',
	'learning.section.edit_day.p2': '“Reset to schedule” removes the manual change and shows the cycle shift again.',
	'learning.section.edit_day.b1': 'Day, night, day off',
	'learning.section.edit_day.b2': 'Vacation, sick leave, time off',
	'learning.section.edit_day.b3': 'Extra shift, overtime, other',
	'learning.section.edit_day.b4': 'You can add a note',
	'learning.section.family_schedules.title': 'Grafiki rodzinne',
	'learning.section.family_schedules.p1': 'Add a partner’s schedule, a relative, or a second job. Each schedule is stored separately with its own cycle and overrides.',
	'learning.section.family_schedules.p2': 'Kilka grafików w tej aplikacji na tym urządzeniu. Bez synchronizacji z innymi telefonami.',
	'learning.section.family_schedules.b1': 'Example names: Me, Marina, Side job',
	'learning.section.combined_calendar.title': 'Wspólny kalendarz',
	'learning.section.combined_calendar.p1': 'Compare two schedules on one calendar and quickly find days when you are both free.',
	'learning.section.combined_calendar.p2': 'Najpierw dodaj drugi grafik. Potem otwórz tryb wspólny w kalendarzu.',
	'learning.section.combined_calendar.p3': 'One date shows both shifts, a profile legend and shared days off. Manual day changes including vacation and extra shifts are included.',
	'learning.section.share_schedule.title': 'Udostępnij grafik',
	'learning.section.share_schedule.p1': 'Open the month you need and tap Share. The app builds a PDF you can save or send with another app.',
	'learning.section.share_schedule.p2': 'Eksportowany jest wybrany miesiąc — niekoniecznie bieżący. Zmiany ręczne są uwzględnione.',
	'learning.section.share_schedule.p3': 'You can share another profile’s schedule. In Combined mode the PDF includes both schedules and shared days off.',
	'learning.section.today.title': 'Dziś',
	'learning.section.today.p1': 'Today shows the current shift, time left until start or end, the next shift and tomorrow.',
	'learning.section.today.p2': 'From here you can edit today or open it in the calendar.',
	'learning.section.statistics.title': 'Statystyki',
	'learning.section.statistics.p1': 'Pick a period and see how many shifts and hours you have accumulated.',
	'learning.section.statistics.b1': 'Periods: 7 days, 30 days, 90 days, month, year, all',
	'learning.section.statistics.b2': 'Counts shifts, hours, day and night work, days off',
	'learning.section.statistics.b3': 'Separate: vacation, sick leave, extra shifts, overtime',
	'learning.section.salary.title': 'Szacunek wypłaty',
	'learning.section.salary.p1': 'Enter an hourly or per-shift rate, night premium, overtime and extra-shift pay.',
	'learning.section.salary.p2': 'Obliczenie jest orientacyjne i nie jest paskiem wypłaty pracodawcy.',
	'learning.section.salary.p3': 'The app does not calculate vacation pay, sick pay or taxes.',
	'learning.section.notifications.title': 'Powiadomienia',
	'learning.section.notifications.p1': 'Choose when to be reminded about a shift — up to two reminders.',
	'learning.section.notifications.p2': 'Reminders follow the primary schedule. Android must allow notifications for them to fire.',
	'learning.section.backup.title': 'Kopia zapasowa',
	'learning.section.backup.p1': 'Create a backup before changing phones or making major edits.',
	'learning.section.backup.p2': 'Schedules, manual changes, pay settings and notification settings are saved.',
	'learning.section.backup.p3': 'Restore replaces current data with the backup contents.',
	'learning.route.calendar': 'Kalendarz',
	'learning.route.pickDay': 'Pick a day',
	'learning.route.editDay': 'Edit day',
	'learning.route.more': 'Więcej',
	'learning.route.mySchedules': 'My schedules',
	'learning.route.addSchedule': 'Add schedule',
	'learning.route.moreMySchedules': 'More → My schedules',
	'learning.route.calendarCombined': 'Calendar → Combined',
	'learning.route.targetMonth': 'Target month',
	'learning.route.share': 'Share',
	'learning.route.pdf': 'PDF',
	'learning.route.today': 'Dziś',
	'learning.route.statistics': 'Statistics',
	'learning.route.salary': 'Pay & salary',
	'learning.route.notifications': 'Notifications',
	'learning.route.backup': 'Backup',
	'about.title': 'O aplikacji',
	'about.name': 'Mój grafik zmian',
	'about.tagline': 'Kalendarz zmian dla pracy zmianowej.',
	'about.developer': 'Twórca',
	'about.privacy': 'Polityka prywatności',
	'about.store': 'Strona aplikacji',

	// Privacy (folded from privacy/strings.ts)
	'privacy.settingsTitle': 'Prywatność',
	'privacy.consentTitle': 'Reklamy i analityka',
	'privacy.consentBody':
		'Kalendarz zmian działa offline i bez konta. Aplikacja jest bezpłatna. Analityka AppMetrica włącza się osobno, tylko jeśli tego chcesz.',
	'privacy.monetizationNotice':
		'Aplikacja jest bezpłatna dzięki wyświetlanym reklamom.',
	'privacy.adsLabel': 'Personalizacja reklam (Yandex)',
	'privacy.adsHelp':
		'Zezwala na przetwarzanie danych w celu wyświetlania trafniejszych reklam tam, gdzie wymagana jest zgoda. Rezygnacja z personalizacji nie zawsze oznacza brak jakichkolwiek reklam – zależy to od polityki regionalnej i możliwości SDK.',
	'privacy.analyticsLabel': 'Analityka aplikacji (AppMetrica)',
	'privacy.analyticsHelp':
		'Techniczne zdarzenia dotyczące korzystania z funkcji. Dane o wynagrodzeniu, notatki, nazwy grafików i dokładny grafik nie są wysyłane.',
	'privacy.acceptAll': 'Zezwól na oba',
	'privacy.declineOptional': 'Odrzuć opcjonalne',
	'privacy.continueWithAds': 'Kontynuuj',
	'privacy.saveChoices': 'Zapisz wybór',
	'privacy.policy': 'Polityka prywatności',
	'privacy.changeConsent': 'Zmień wybór',
	'privacy.withdrawOptional': 'Wycofaj opcjonalne przetwarzanie',
	'privacy.contact': 'Wniosek o dane / usunięcie',
	'privacy.clearLocalData': 'Wyczyść lokalne dane aplikacji',
	'privacy.clearConfirmTitle': 'Wyczyścić dane lokalne?',
	'privacy.clearConfirmBody':
		'Na tym urządzeniu zostaną usunięte grafiki, profile, ustawienia wynagrodzenia, powiadomienia i zapisany wybór zgód. Wyeksportowane wcześniej pliki PDF/kopie oraz dane na serwerach Yandex nie zostaną usunięte tym działaniem.',
	'privacy.clearConfirmAction': 'Wyczyść',
	'privacy.persistError': 'Nie udało się zapisać wyboru. Spróbuj ponownie.',
	'privacy.vendorNote':
		'Wyłączenie analityki aplikacji nie gwarantuje całkowitego braku telemetrii w SDK reklamowym Yandex.',
	'privacy.essentialWorks':
		'Podstawowe funkcje kalendarza są dostępne bez analityki aplikacji.',

	// PDF
	'pdf.title': 'Grafik zmian',
	'pdf.legend': 'Legenda',
	'pdf.legend.day': 'Dzień',
	'pdf.legend.night': 'Noc',
	'pdf.legend.off': 'Wolne',
	'pdf.legend.override': 'Zmiana dnia',
	'pdf.stats': 'Podsumowanie',
	'pdf.salary': 'Szacowane zarobki',
	'pdf.footerDownload': 'Pobierz aplikację',
	'pdf.shareSubject': 'Mój grafik zmian',

	// PDF summary semantics
	'pdf.summary.workShifts': 'Zmiany',
	'pdf.summary.workHours': 'Godziny pracy',
	'pdf.summary.offDays': 'Dni wolne',
	'pdf.summary.vacation': 'Urlop',
	'pdf.summary.sick': 'L4',
	'pdf.summary.dayOff': 'Wolne',
	'pdf.summary.extraShifts': 'Dodatkowe zmiany',
	'pdf.summary.overtime': 'Nadgodziny',
	'pdf.commonOff': 'Wspólne dni wolne: {count}',
	'pdf.combinedHint': 'W każdej komórce: pierwszy wiersz — {primary}, drugi — {secondary}.',

	// Counts / plurals (templates with {count})
	'count.shifts.one': '{count} zmiana',
	'count.shifts.few': '{count} zmiany',
	'count.shifts.many': '{count} zmian',
	'count.shifts.other': '{count} zmian',
	'count.hours.one': '{count} godz.',
	'count.hours.few': '{count} godz.',
	'count.hours.many': '{count} godz.',
	'count.hours.other': '{count} godz.',
	'count.daysOff.one': '{count} dzień wolny',
	'count.daysOff.few': '{count} dni wolne',
	'count.daysOff.many': '{count} dni wolnych',
	'count.daysOff.other': '{count} dni wolnych',

	// A11y
	'a11y.previousMonth': 'Poprzedni miesiąc',
	'a11y.nextMonth': 'Następny miesiąc',
	'a11y.profileSwitcher': 'Wybór grafiku',
	'a11y.openDay': 'Otwórz dzień {date}',

	// ---------------------------------------------------------------
	// Screen wiring — copy used directly by UI screens and components
	// ---------------------------------------------------------------

	// Shared helpers
	'common.tomorrow': 'Jutro',
	'common.saving': 'Zapisywanie…',
	'common.wait': 'Chwileczkę…',
	'common.reset': 'Zresetuj',
	'common.createScheduleFirst': 'Najpierw utwórz grafik',
	'duration.hours': '{hours} godz.',
	'duration.minutes': '{minutes} min',
	'duration.hoursMinutes': '{hours} godz. {minutes} min',
	'count.days.one': '{count} dzień',
	'count.days.few': '{count} dni',
	'count.days.many': '{count} dni',
	'count.days.other': '{count} dnia',

	// Calendar extras
	'calendar.noWorkShifts': 'W bieżącym cyklu nie ma zmian roboczych',
	'calendar.shareHintTitle': 'Udostępnij grafik',
	'calendar.shareHintBody':
		'Otwórz wybrany miesiąc i dotknij „Udostępnij”, aby zapisać lub wysłać PDF.',
	'calendar.shareUnavailable': 'Nie udało się otworzyć menu udostępniania',
	'calendar.pdfFailed': 'Nie udało się utworzyć PDF',
	'calendar.creatingPdf': 'Tworzenie PDF…',
	'calendar.backToToday': 'Wróć do bieżącego miesiąca',
	'calendar.sharePdfA11y': 'Udostępnij grafik jako PDF',
	'calendar.scheduleOf': 'Grafik: {name}',
	'calendar.combined': 'Wspólny',
	'calendar.combinedA11y': 'Wspólny kalendarz',
	'calendar.commonDaysOff': 'Wspólne dni wolne: {count}',

	// Day details
	'day.edit': 'Edytuj dzień',
	'day.restore': 'Przywróć według grafiku',
	'day.worked': '{duration} pracy',
	'day.breakLine': 'Przerwa: {duration}',
	'day.overtimeLine': 'Nadgodziny: {duration}',
	'day.overridden': 'Zmieniono ręcznie',
	'day.overriddenA11y': 'zmieniono ręcznie',

	// Short codes for one-day override types (calendar cells)
	'override.vacationShort': 'URL',
	'override.sickShort': 'L4',
	'override.dayOffShort': 'ODB',
	'override.extraShiftShort': 'DZ',
	'override.overtimeShort': 'NG',
	'override.customShort': 'WŁ',

	// Today extras
	'today.createSchedule': 'Utwórz grafik',
	'today.openCalendar': 'Otwórz w kalendarzu',
	'today.editToday': 'Edytuj dzisiaj',
	'today.vacation': 'Dziś: urlop',
	'today.sick': 'Dziś: zwolnienie lekarskie',
	'today.leave': 'Dziś: odbiór dnia wolnego',
	'today.extraShift': 'Dziś: dodatkowa zmiana',
	'today.completed': 'Dzisiejsza zmiana już się zakończyła',
	'today.now': 'Teraz: {name}',
	'today.countdownStart': 'Do początku: {duration}',
	'today.countdownEnd': 'Do końca: {duration}',

	// Stats extras
	'stats.period.days7': '7 dni',
	'stats.period.days30': '30 dni',
	'stats.period.days90': '90 dni',
	'stats.period.all': 'Wszystko',
	'stats.forPeriod': 'W okresie',
	'stats.dayShifts': 'Zmiany dzienne',
	'stats.otherShifts': 'Inne',
	'stats.estimatedEarnings': 'Szacowany zarobek',
	'stats.setupSalary': 'Skonfiguruj szacowanie wynagrodzenia',
	'stats.salaryPrimaryOnly':
		'Szacowanie wynagrodzenia jest dostępne dla głównego grafiku',
	'stats.openCalendar': 'Otwórz kalendarz',

	// About extras
	'about.description':
		'Kalendarz grafiku dla pracy zmianowej. Podstawowe dane grafiku są przechowywane na tym urządzeniu. Do analityki i reklam używane są zewnętrzne pakiety SDK — szczegóły znajdziesz w polityce prywatności.',
	'about.openDeveloperSite': 'Otwórz stronę twórcy',
	'about.openPrivacy': 'Otwórz politykę prywatności',
	'about.writeDeveloper': 'Napisz do twórcy',
	'about.otherApps': 'Nasze inne aplikacje',

	// Profiles extras
	'profiles.deleteTitle': 'Usunąć grafik „{name}”?',
	'profiles.deleteBody':
		'Zmiany oraz ręczne korekty dni w tym grafiku zostaną usunięte.',
	'profiles.primary': 'Główny',
	'profiles.todayLine': 'Dziś: {short} · {name}',
	'profiles.renameTitle': 'Nazwa grafiku',
	'profiles.fieldName': 'Nazwa',

	// My schedule extras
	'mySchedule.schedule': 'Grafik',
	'mySchedule.type': 'Typ',
	'mySchedule.customType': 'Własny grafik',
	'mySchedule.resetPrimary': 'Zresetuj główny grafik',
	'mySchedule.resetTitle': 'Zresetować główny grafik?',
	'mySchedule.resetBody':
		'Główny grafik zostanie usunięty. Możesz utworzyć go ponownie.',
	'mySchedule.resetHint':
		'Aby zresetować główny grafik, najpierw usuń pozostałe w sekcji „Moje grafiki”.',

	// Notifications extras
	'notifications.lead':
		'Przypomnienia dotyczą głównego grafiku: {name}',
	'notifications.permissionGranted': 'Powiadomienia są włączone',
	'notifications.permissionPending':
		'O zgodę zapytamy po włączeniu przypomnień.',
	'notifications.when': 'Kiedy przypominać',
	'notifications.maxTwo': 'Możesz wybrać maksymalnie dwa odstępy.',
	'notifications.custom': 'Własny',
	'notifications.customAmount': 'Liczba',
	'notifications.unit.minutes': 'minuty',
	'notifications.unit.hours': 'godziny',
	'notifications.errorCustomRange':
		'Własny odstęp: od 15 minut do 7 dni.',
	'notifications.errorNone': 'Wybierz co najmniej jedno przypomnienie.',
	'notifications.errorSave':
		'Nie udało się zapisać ustawień powiadomień.',
	'notifications.reminderLine': 'Przypomnienie: {when}',
	'notifications.reminderPast':
		'Przypomnienie dla tej zmiany jest już w przeszłości.',
	'notifications.noUpcoming': 'Brak nadchodzących zmian roboczych',
	'notifications.captionEnabled': 'Przypomnienia o zmianach są włączone',
	'notifications.captionOne': 'Przypomnienie {offset} przed zmianą jest włączone',
	'notifications.captionTwo':
		'Przypomnienia {first} i {second} przed zmianą są włączone',

	// Backup extras
	'backup.lead':
		'Zapisz grafiki, wynagrodzenie i powiadomienia w pliku JSON na tym urządzeniu albo przywróć je z wcześniejszej kopii. Chmura nie jest używana.',
	'backup.createSection': 'Tworzenie',
	'backup.createHelp':
		'Plik możesz zapisać przez systemowe menu „Udostępnij”.',
	'backup.create': 'Utwórz kopię zapasową',
	'backup.restoreSection': 'Przywracanie',
	'backup.restoreHelp':
		'Wybierz plik JSON. Bieżące dane zostaną zastąpione dopiero po potwierdzeniu.',
	'backup.restoreFromFile': 'Przywróć z pliku',
	'backup.previewSection': 'Sprawdzenie pliku',
	'backup.previewFrom': 'Kopia z dnia {date}',
	'backup.previewProfiles': 'Grafiki: {count}',
	'backup.previewPrimary': 'Główny: {name}',
	'backup.previewSalary': 'Wynagrodzenie: {value}',
	'backup.previewNotifications': 'Powiadomienia: {value}',
	'backup.valueConfigured': 'skonfigurowane',
	'backup.valueNotConfigured': 'nieskonfigurowane',
	'backup.valueOn': 'włączone',
	'backup.valueOff': 'wyłączone',
	'backup.replaceWarning': 'Bieżące dane zostaną zastąpione.',
	'backup.restore': 'Przywróć',
	'backup.restoring': 'Przywracanie…',
	'backup.createFirst': 'Najpierw utwórz co najmniej jeden grafik.',
	'backup.fileReady': 'Plik gotowy: {fileName}',
	'backup.createFailed': 'Nie udało się utworzyć kopii zapasowej.',
	'backup.restoredStatus': 'Dane zostały przywrócone z kopii zapasowej.',
	'backup.restoreConfirmTitle': 'Przywrócić dane?',
	'backup.restoreConfirmBody':
		'Bieżące dane zostaną zastąpione. Tej czynności nie można cofnąć.',
	'backup.error.not_backup':
		'Ten plik nie jest kopią zapasową aplikacji',
	'backup.error.unsupported_version':
		'Ta wersja kopii zapasowej nie jest obsługiwana',
	'backup.error.corrupt': 'Plik jest uszkodzony',
	'backup.error.restore_failed': 'Nie udało się przywrócić danych',

	// Salary extras
	'salary.owner': 'Grafik: {name}',
	'salary.intro':
		'Wybierz sposób wynagradzania. Szacunek jest orientacyjny i zależy od wprowadzonych przez Ciebie danych.',
	'salary.primaryOnly':
		'Szacowanie wynagrodzenia jest liczone tylko dla głównego grafiku.',
	'salary.estimated': 'Szacunkowo',
	'salary.basePay': 'Wynagrodzenie podstawowe',
	'salary.disclaimerPayslip':
		'Szacunek jest orientacyjny i nie jest paskiem wypłaty od pracodawcy.',
	'salary.disclaimerExclusions':
		'Wynagrodzenie urlopowe, chorobowe, podatki i inne świadczenia nie są uwzględniane.',
	'salary.disclaimerLeave':
		'Urlopy i zwolnienia lekarskie nie wchodzą do wyliczenia.',
	'salary.disableTitle': 'Wyłączyć szacowanie?',
	'salary.disableBody':
		'Stawka zostanie zachowana, ale szacowany zarobek zostanie ukryty.',
	'salary.disableAction': 'Wyłącz',
	'salary.resetTitle': 'Zresetować ustawienia wynagrodzenia?',
	'salary.resetBody':
		'Stawka i dodatki zostaną usunięte. Grafik zmian się nie zmieni.',
	'salary.method': 'Sposób wynagradzania',
	'salary.overtimeEnabled': 'Płatność za nadgodziny',
	'salary.extraSection': 'Dodatkowa zmiana',
	'salary.disable': 'Wyłącz szacowanie wynagrodzenia',
	'salary.reset': 'Zresetuj ustawienia wynagrodzenia',
	'salary.preview.hourly': 'Przy stawce {rate}/godz. zmiana 12 godz. ≈ {amount}',
	'salary.preview.hourlyNight': 'Nocna 12 godz. ≈ {amount}',
	'salary.preview.shift': 'Zmiana ≈ {amount}',
	'salary.preview.shiftNight': 'Zmiana nocna ≈ {amount}',
	'money.error.rateZero': 'Podaj stawkę większą od zera.',
	'money.error.percentInvalid': 'Nieprawidłowy procent.',
	'money.error.percentTooLarge': 'Procent jest za duży.',
	'money.error.multiplierInvalid': 'Nieprawidłowy współczynnik.',

	// Edit day extras
	'editDay.scheduleLine': 'Wg grafiku: {title}',
	'editDay.kind.base': 'Zostaw według grafiku',
	'editDay.kind.extraShift': 'Dodatkowa zmiana',
	'editDay.kind.custom': 'Inne',
	'editDay.startTime': 'Godzina rozpoczęcia',
	'editDay.endTime': 'Godzina zakończenia',
	'editDay.overtimeHours': 'Nadgodziny (godziny)',
	'editDay.overtimeMinutes': 'Nadgodziny (minuty)',
	'editDay.customNamePlaceholder': 'Zastępstwo',
	'editDay.customShort': 'Skrót',
	'editDay.customShortPlaceholder': 'ZS',
	'editDay.nonWork': 'Niepracujący',
	'editDay.error.date': 'Nieprawidłowa data.',
	'editDay.error.noteLength': 'Notatka może mieć najwyżej {max} znaków.',
	'editDay.error.overtimeRequired': 'Podaj czas trwania nadgodzin.',
	'editDay.error.overtimeMax': 'Nadgodziny nie mogą przekraczać 24 godzin.',
	'editDay.error.nameRequired': 'Podaj nazwę.',
	'editDay.error.nameLength': 'Nazwa może mieć najwyżej {max} znaków.',
	'editDay.error.shortRequired': 'Podaj skrót.',
	'editDay.error.shortLength':
		'Skrót musi mieć od {min} do {max} znaków.',
	'editDay.error.timesRequired': 'Podaj godzinę rozpoczęcia i zakończenia.',
	'editDay.error.breakInvalid': 'Przerwa musi być całkowitą liczbą minut.',

	// Onboarding extras
	'onboarding.profileName.question': 'Dla kogo jest ten grafik?',
	'onboarding.profileName.examples':
		'Na przykład: Partner, Dorywcza praca, Druga praca.',
	'onboarding.profileName.fieldLabel': 'Nazwa',
	'onboarding.profileName.examplePlaceholder': 'Partner',
	'onboarding.startDate.question': 'Kiedy zaczyna się Twój cykl?',
	'onboarding.startDate.hintDayNight':
		'Dla grafiku {cycle} wskaż pierwszy dzień zmiany dziennej.',
	'onboarding.startDate.firstElement': 'pierwszy element',
	'onboarding.combinedHint.title': 'Porównajcie swoje grafiki',
	'onboarding.combinedHint.body':
		'Otwórz „Kalendarz” → „Wspólny”, aby zobaczyć zmiany obok siebie i znaleźć wspólne dni wolne.',
	'onboarding.nav.newSchedule': 'Nowy grafik',

	// Custom cycle builder
	'custom.title': 'Utwórz własny cykl',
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
'preset.customCard': 'Własny grafik',
	'preset.customCardBody': 'Ułóż własną sekwencję zmian.',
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
	'preset.search': 'Szukaj grafików',
	'preset.searchPlaceholder': 'Nazwa, alias lub wzorzec…',
	'preset.category.all': 'Wszystkie',
	'preset.category.popular': 'Popularne',
	'preset.category.fixed': 'Stałe cykle',
	'preset.category.rotating': 'Rotacja dzień/noc',
	'preset.category.extended': 'Długie dyżury',
	'preset.category.weekly': 'Tygodniowe',
	'preset.cycleLength': 'Cykl {count} dni',
	'preset.typicalHours': 'Typowa zmiana ~{hours} h',
	'onboarding.cyclePosition.title': 'Który dzień cyklu to data startu?',
	'onboarding.cyclePosition.help': 'Dotknij dnia we wzorcu, który odpowiada dacie rozpoczęcia.',
	'onboarding.cyclePosition.day': 'Dzień {index}: {label}',
	'shift.afternoon': 'Popołudniowa',
	'shift.afternoonShort': 'P',
	'shift.afternoonTitle': 'Zmiana popołudniowa',
	'shift.morningShort': 'R',
	'shift.morningTitle': 'Zmiana poranna',
	'shift.duty24': 'Dyżur 24 h',
	'shift.duty24Short': '24',
	'shift.duty24Title': 'Dyżur 24-godzinny',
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
	'widget.setupRequired': 'Otwórz aplikację, aby skonfigurować grafik',
	'widget.openApp': 'Otwórz aplikację',
	'widget.expired': 'Otwórz aplikację, aby odświeżyć widżet',
	'widget.tomorrow': 'Jutro',
	'widget.today': 'Dziś',
	'widget.noProfile': 'Brak profilu',
	'widget.profileDeleted': 'Profil usunięty — wybierz inny w ustawieniach widżetu',
	'widget.picker.small': 'Zmiana — Dziś',
	'widget.picker.compact': 'Zmiana — Najbliższe',
	'widget.picker.monthly': 'Zmiana — Miesiąc',
	// End Phase 5.2 Android widgets

	// Phase 5.3 compare schedules
	'compare.title': 'Porównaj grafiki',
	'compare.scheduleDayDisclaimer':
		'Porównanie według dni kalendarzowych grafiku — nie według minut wolnego czasu. Zmiany nocne lub długie mogą przekraczać dobę.',
	'compare.needTwoProfiles':
		'Do porównania potrzebne są dwa grafiki. Utwórz kolejny profil — nie trzeba ponownie wpisywać tego samego cyklu.',
	'compare.createProfile': 'Utwórz grafik',
	'compare.openProfiles': 'Moje grafiki',
	'compare.profileA': 'Pierwszy grafik',
	'compare.profileB': 'Drugi grafik',
	'compare.selectProfileA': 'Wybierz pierwszy grafik: {name}',
	'compare.selectProfileB': 'Wybierz drugi grafik: {name}',
	'compare.swap': 'Zamień',
	'compare.pickTwo': 'Wybierz dwa różne grafiki.',
	'compare.prevMonth': 'Poprzedni miesiąc',
	'compare.nextMonth': 'Następny miesiąc',
	'compare.today': 'Wróć do bieżącego miesiąca',
	'compare.legend': 'Komórka pokazuje {a} / {b} (skróty zmian)',
	'compare.legendCommonOff':
		'Zielone podświetlenie — wspólny zaplanowany dzień wolny (nie L4).',
	'compare.statsTitle': 'Ten miesiąc',
	'compare.stats.commonOff': 'Wspólne zaplanowane dni wolne: {count}',
	'compare.stats.bothWork': 'Oboje pracują: {count}',
	'compare.stats.onlyFirst': 'Pracuje tylko {name}: {count}',
	'compare.stats.onlySecond': 'Pracuje tylko {name}: {count}',
	'compare.stats.nextCommonOff': 'Najbliższy wspólny dzień wolny: {date}',
	'compare.stats.nextCommonOffNone':
		'Brak wspólnego dnia wolnego w ciągu {days} dni',
	'compare.stats.nextBlock':
		'Najbliższy blok wspólnych dni wolnych: {start}–{end} ({count} dni)',
	'compare.dayTitle': 'Dzień {date}',
	'compare.category.bothOff': 'Wspólny zaplanowany dzień wolny',
	'compare.category.bothWork': 'Oboje pracują',
	'compare.category.onlyFirst': 'Pracuje tylko pierwszy grafik',
	'compare.category.onlySecond': 'Pracuje tylko drugi grafik',
	'compare.category.mixed':
		'Różne statusy niepracujące (np. L4 i dzień wolny)',
	'compare.overnight': 'Zmiana przechodzi przez północ',
	'compare.override': 'Ręczna zmiana: {type}',
	'compare.vacation': 'Urlop',
	'compare.sick': 'L4 (nie liczy się jako wspólny dzień wolny)',
	// End Phase 5.3 compare schedules

	// End Phase 5.1 international templates

}
