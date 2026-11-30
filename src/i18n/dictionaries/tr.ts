import type { MessageCatalog } from './ru'

/**
 * Turkish message catalog.
 * Natural shift-work vocabulary (vardiya, fazla mesai, izin);
 * keys mirror the Russian baseline. Salary copy stays an estimate, not payroll.
 */
export const tr: MessageCatalog = {
	// Tabs
	'tabs.calendar': 'Takvim',
	'tabs.today': 'Bugün',
	'tabs.stats': 'İstatistikler',
	'tabs.more': 'Daha fazla',

	// Common
	'common.back': 'Geri',
	'common.cancel': 'İptal',
	'common.save': 'Kaydet',
	'common.delete': 'Sil',
	'common.edit': 'Düzenle',
	'common.close': 'Kapat',
	'common.done': 'Tamam',
	'common.yes': 'Evet',
	'common.no': 'Hayır',
	'common.loading': 'Yükleniyor…',
	'common.error': 'Hata',
	'common.retry': 'Tekrar dene',
	'common.continue': 'Devam et',
	'common.next': 'İleri',
	'common.skip': 'Atla',
	'common.clear': 'Temizle',
	'common.add': 'Ekle',
	'common.create': 'Oluştur',
	'common.share': 'Paylaş',
	'common.today': 'Bugün',
	'common.version': 'Sürüm {version}',
	'common.ok': 'Anladım',
	'common.openSettings': 'Ayarları aç',

	// Language / preferences
	'language.title': 'Dil',
	'language.system': 'Sistem varsayılanı',
	'language.section': 'Uygulama dili',
	'language.help':
		'Arayüz dili, reklam bölgesini ve onay tercihlerinizi etkilemez.',
	'weekStart.title': 'Haftanın ilk günü',
	'weekStart.locale': 'Bölgeye göre',
	'weekStart.monday': 'Pazartesi',
	'weekStart.sunday': 'Pazar',
	'weekStart.help':
		'Yalnızca ızgaranın görünümünü değiştirir. Vardiya döngünüz kaymaz.',
	'currency.title': 'Tahmin para birimi',
	'currency.help':
		'Yalnızca görüntüleme ve giriş içindir. Döviz kuru uygulanmaz, tutarlar çevrilmez.',
	'currency.disclaimer':
		'Kazanç tahmini bir bordro hesabı veya muhasebe belgesi değildir.',

	'currency.changeConfirmTitle': 'Para birimi değiştirilsin mi?',
	'currency.changeConfirmBody': 'Tutarlar dönüştürülmez. Aynı sayılar {code} olarak gösterilir.',
	// More menu
	'more.title': 'Daha fazla',
	'more.profiles': 'Çalışma programlarım',
	'more.mySchedule': 'Çalışma programım',
	'more.compare': 'Programları karşılaştır',
	'more.salary': 'Ücret ve kazanç',
	'more.notifications': 'Bildirimler',
	'more.backup': 'Yedekleme',
	'more.learning': 'Kullanım rehberi',
	'more.privacy': 'Gizlilik',
	'more.about': 'Uygulama hakkında',
	'more.language': 'Dil ve biçim',

	// Calendar
	'calendar.share': 'Paylaş',
	'calendar.today': 'Bugün',
	'calendar.nextShift': 'Sonraki vardiya: {when}',
	'calendar.monthSummary': '{shifts} • {hours} • {daysOff}',
	'calendar.shareTitle': 'Çalışma programını paylaş',
	'calendar.shareFormat': 'Biçim seçin',
	'calendar.sharePdf': 'PDF',
	'calendar.shareImage': 'Görsel',
	'calendar.empty': 'Vardiyalarınızı görmek için bir program ekleyin.',
	'calendar.compareSchedules': 'İki programı karşılaştır',

	// Today
	'today.title': 'Bugün',
	'today.dayOff': 'Bugün izin günü',
	'today.prefix': 'Bugün: {name}',
	'today.next': 'Sonraki vardiya',
	'today.hours': 'Saatler',
	'today.note': 'Not',

	// Stats
	'stats.title': 'İstatistikler',
	'stats.period.week': 'Hafta',
	'stats.period.month': 'Ay',
	'stats.period.quarter': 'Çeyrek',
	'stats.period.year': 'Yıl',
	'stats.workDays': 'Çalışma günleri',
	'stats.daysOff': 'İzin günleri',
	'stats.hours': 'Saatler',
	'stats.nightShifts': 'Gece vardiyaları',
	'stats.overtime': 'Fazla mesai',
	'stats.extraShifts': 'Ek vardiyalar',
	'stats.empty': 'Bu dönem için veri yok.',

	// Profiles
	'profiles.title': 'Çalışma programlarım',
	'profiles.add': 'Program ekle',
	'profiles.rename': 'Yeniden adlandır',
	'profiles.delete': 'Programı sil',
	'profiles.deleteConfirmTitle': 'Program silinsin mi?',
	'profiles.deleteConfirmBody':
		'Program ve gün değişiklikleri bu cihazdan silinecek.',
	'profiles.active': 'Etkin',
	'profiles.empty': 'Şimdilik yalnızca bir ana programınız var.',
	'profiles.namePlaceholder': 'Program adı',
	'profiles.limit': 'Program sınırına ulaştınız.',

	// My schedule
	'mySchedule.title': 'Çalışma programım',
	'mySchedule.cycle': 'Döngü',
	'mySchedule.startDate': 'Döngü başlangıcı',
	'mySchedule.editCycle': 'Döngüyü düzenle',
	'mySchedule.rebuild': 'Yeniden oluştur',

	// Edit day
	'editDay.title': 'Gün',
	'editDay.type': 'Gün türü',
	'editDay.note': 'Not',
	'editDay.notePlaceholder': 'İsteğe bağlı',
	'editDay.save': 'Günü kaydet',
	'editDay.clearOverride': 'Döngüye sıfırla',
	'editDay.overtime': 'Fazla mesai (dk)',
	'editDay.customName': 'Ad',
	'editDay.times': 'Saat',
	'editDay.break': 'Mola (dk)',

	// Override types
	'override.work': 'Çalışma günü',
	'override.off': 'İzin günü',
	'override.vacation': 'Yıllık izin',
	'override.sick': 'Hastalık izni',
	'override.dayOff': 'Serbest gün',
	'override.extraShift': 'Ek vardiya',
	'override.overtime': 'Fazla mesai',
	'override.custom': 'Özel gün',

	// Shift kinds / defaults (display only; IDs stay language-neutral)
	'shift.day': 'Gündüz',
	'shift.night': 'Gece',
	'shift.off': 'İzin',
	'shift.dayShort': 'Gü',
	'shift.nightShort': 'Ge',
	'shift.offShort': 'İz',
	'shift.dayTitle': 'Gündüz vardiyası',
	'shift.nightTitle': 'Gece vardiyası',
	'shift.evening': 'Akşam',
	'shift.morning': 'Sabah',
	'shift.custom': 'Özel vardiya',

	// Presets
	'preset.custom': 'Özel döngü',
	'preset.howYouWork': 'Nasıl çalışıyorsunuz?',
	'preset.choose':
		'Çalışma programınızı seçin. İstediğiniz zaman değiştirebilirsiniz.',

	// Onboarding
	'onboarding.profileName.title': 'Program adı',
	'onboarding.profileName.help': 'Örneğin: “Ben” veya “Eşim”.',
	'onboarding.profileName.placeholder': 'Ben',
	'onboarding.startDate.title': 'Döngü başlangıcı',
	'onboarding.startDate.help':
		'Seçtiğiniz döngünün ilk adımına denk gelen günü seçin.',
	'onboarding.startDate.hint':
		'{cycle} programı için “{first}” adımına denk gelen günü seçin.',
	'onboarding.startDate.hint22':
		'{cycle} programı için ilk gündüz vardiyanızın ilk gününü seçin.',
	'onboarding.startDate.change': 'Tarihi değiştir',
	'onboarding.confirm.title': 'Onay',
	'onboarding.confirm.schedule': 'Çalışma programınız',
	'onboarding.confirm.start': 'Döngü başlangıcı: {date}',
	'onboarding.confirm.create': 'Takvimi oluştur',
	'onboarding.done.title': 'Hazır',
	'onboarding.done.body':
		'Diğer özelliklere istediğiniz zaman “Daha fazla” → “Kullanım rehberi” bölümünden ulaşabilirsiniz.',
	'onboarding.custom.title': 'Özel döngü',
	'onboarding.custom.add': 'Adım ekle',
	'onboarding.custom.editor': 'Vardiya',
	'onboarding.cycleItem.title': 'Döngü adımı',

	// Cycle item editor
	'onboarding.cycleItem.missing': 'This shift was already removed.',
	'onboarding.cycleItem.back': 'Back',
	'onboarding.cycleItem.step': 'Shift {index}',
	'onboarding.cycleItem.noHours': 'No working hours',
	'onboarding.cycleItem.replaceWith': 'Şununla değiştir',
	'onboarding.cycleItem.day': 'Day',
	'onboarding.cycleItem.night': 'Night',
	'onboarding.cycleItem.off': 'Day off',
	'onboarding.cycleItem.custom': 'Custom shift',
	'onboarding.cycleItem.editParams': 'Edit details',
	'onboarding.cycleItem.delete': 'Remove step',

	// Salary
	'salary.title': 'Ücret ve kazanç',
	'salary.settings': 'Ücret ayarları',
	'salary.estimate': 'Tahmini kazanç',
	'salary.enabled': 'Tahmini göster',
	'salary.mode.hourly': 'Saatlik',
	'salary.mode.shift': 'Vardiya başına',
	'salary.hourlyRate': 'Saatlik ücret',
	'salary.shiftRate': 'Vardiya ücreti',
	'salary.nightBonus': 'Gece zammı',
	'salary.nightBonusPercent': 'Gece zammı yüzdesi',
	'salary.overtime': 'Fazla mesai',
	'salary.overtimeMultiplier': 'Fazla mesai katsayısı',
	'salary.overtimeHourly': 'Fazla mesai saat ücreti',
	'salary.extraShiftMultiplier': 'Ek vardiya katsayısı',
	'salary.regular': 'Normal vardiyalar',
	'salary.night': 'Gece zamları',
	'salary.overtimePay': 'Fazla mesai',
	'salary.extra': 'Ek vardiyalar',
	'salary.total': 'Toplam (tahmin)',
	'salary.empty': 'Tahmini görmek için ayarlardan ücreti etkinleştirin.',
	'salary.save': 'Ayarları kaydet',

	// Money validation
	'money.error.empty': 'Bir tutar girin.',
	'money.error.invalid': 'Geçersiz tutar.',
	'money.error.negative': 'Tutar negatif olamaz.',
	'money.error.tooLarge': 'Tutar çok yüksek.',
	'money.error.percent': 'Bir yüzde değeri girin.',
	'money.error.multiplier': 'Katsayı 1 ile 5 arasında olmalıdır.',

	// Notifications
	'notifications.title': 'Bildirimler',
	'notifications.enable': 'Vardiya hatırlatmaları',
	'notifications.offsets': 'Ne kadar önce hatırlatılsın',
	'notifications.offset.24h': '24 saat önce',
	'notifications.offset.12h': '12 saat önce',
	'notifications.offset.2h': '2 saat önce',
	'notifications.offset.1h': '1 saat önce',
	'notifications.permission': 'Bildirim izni',
	'notifications.permissionDenied':
		'Sistem ayarlarından bildirimlere izin verin.',
	'notifications.channelName': 'Vardiya hatırlatmaları',
	'notifications.channelDesc': 'Vardiya başlamadan önce yerel hatırlatmalar.',
	'notifications.reminderTitle': 'Vardiya {when}',
	'notifications.reminderBody': '{shift} · başlangıç {time}',
	'notifications.upcoming': 'Yaklaşanlar',
	'notifications.empty': 'Hatırlatma için yaklaşan çalışma vardiyası yok.',
	'notifications.save': 'Kaydet',

	// Backup
	'backup.title': 'Yedekleme',
	'backup.export': 'Dışa aktar',
	'backup.import': 'İçe aktar',
	'backup.exportDone': 'Yedek kaydedildi.',
	'backup.importDone': 'Veriler geri yüklendi.',
	'backup.importConfirmTitle': 'Yerel veriler değiştirilsin mi?',
	'backup.importConfirmBody':
		'Cihazdaki mevcut programlar ve ayarlar dosyadaki verilerle değiştirilecek.',
	'backup.error': 'Yedekleme işlemi tamamlanamadı.',
	'backup.help':
		'Yedek dosyası arayüz diline bağlı değildir ve cihazlar arasında taşınabilir.',

	// Learning / about
	'learning.title': 'Kullanım rehberi',

	// Learning tutorial body
	'learning.lead': 'A short guide to the main features. Open it anytime — your schedule data is never changed from here.',
	'learning.pathLabel': 'Path: {path}',
	'learning.section.your_schedule.title': 'Vardiya programınız',
	'learning.section.your_schedule.p1': 'Pick a ready-made schedule or create your own shift cycle. Set a start date — the app calculates the calendar forward and back automatically.',
	'learning.section.your_schedule.p2': 'The cycle repeats forever: you do not need to enter each month by hand.',
	'learning.section.your_schedule.b1': 'Presets: 2/2, 3/3, 5/2, Day → Night → 48',
	'learning.section.your_schedule.b2': 'Or a custom cycle for your job',
	'learning.section.calendar.title': 'Takvim',
	'learning.section.calendar.p1': 'Each day shows the shift type: D — day, N — night, O — day off.',
	'learning.section.calendar.p2': 'Tap a day to see the shift, working hours and duration.',
	'learning.section.calendar.b1': 'Arrows change the month; Today jumps to the current date',
	'learning.section.calendar.b2': 'Below the grid: day card, next shift and month totals',
	'learning.section.edit_day.title': 'Tek günü düzenle',
	'learning.section.edit_day.p1': 'Changing one day does not shift the main cycle.',
	'learning.section.edit_day.p2': '“Reset to schedule” removes the manual change and shows the cycle shift again.',
	'learning.section.edit_day.b1': 'Day, night, day off',
	'learning.section.edit_day.b2': 'Vacation, sick leave, time off',
	'learning.section.edit_day.b3': 'Extra shift, overtime, other',
	'learning.section.edit_day.b4': 'You can add a note',
	'learning.section.family_schedules.title': 'Aile programları',
	'learning.section.family_schedules.p1': 'Add a partner’s schedule, a relative, or a second job. Each schedule is stored separately with its own cycle and overrides.',
	'learning.section.family_schedules.p2': 'Bu uygulamada bu cihazda birden fazla program. Diğer telefonlarla senkronize olmaz.',
	'learning.section.family_schedules.b1': 'Example names: Me, Marina, Side job',
	'learning.section.combined_calendar.title': 'Ortak takvim',
	'learning.section.combined_calendar.p1': 'Compare two schedules on one calendar and quickly find days when you are both free.',
	'learning.section.combined_calendar.p2': 'Önce ikinci bir program ekleyin. Sonra takvimde ortak modu açın.',
	'learning.section.combined_calendar.p3': 'One date shows both shifts, a profile legend and shared days off. Manual day changes including vacation and extra shifts are included.',
	'learning.section.share_schedule.title': 'Programı paylaş',
	'learning.section.share_schedule.p1': 'Open the month you need and tap Share. The app builds a PDF you can save or send with another app.',
	'learning.section.share_schedule.p2': 'Seçilen ay dışa aktarılır — mutlaka geçerli ay olmak zorunda değildir. Elle değişiklikler dahildir.',
	'learning.section.share_schedule.p3': 'You can share another profile’s schedule. In Combined mode the PDF includes both schedules and shared days off.',
	'learning.section.today.title': 'Bugün',
	'learning.section.today.p1': 'Today shows the current shift, time left until start or end, the next shift and tomorrow.',
	'learning.section.today.p2': 'From here you can edit today or open it in the calendar.',
	'learning.section.statistics.title': 'İstatistikler',
	'learning.section.statistics.p1': 'Pick a period and see how many shifts and hours you have accumulated.',
	'learning.section.statistics.b1': 'Periods: 7 days, 30 days, 90 days, month, year, all',
	'learning.section.statistics.b2': 'Counts shifts, hours, day and night work, days off',
	'learning.section.statistics.b3': 'Separate: vacation, sick leave, extra shifts, overtime',
	'learning.section.salary.title': 'Ücret tahmini',
	'learning.section.salary.p1': 'Enter an hourly or per-shift rate, night premium, overtime and extra-shift pay.',
	'learning.section.salary.p2': 'Tahmin yaklaşıktır ve işveren maaş bordrosu değildir.',
	'learning.section.salary.p3': 'The app does not calculate vacation pay, sick pay or taxes.',
	'learning.section.notifications.title': 'Bildirimler',
	'learning.section.notifications.p1': 'Choose when to be reminded about a shift — up to two reminders.',
	'learning.section.notifications.p2': 'Reminders follow the primary schedule. Android must allow notifications for them to fire.',
	'learning.section.backup.title': 'Yedekleme',
	'learning.section.backup.p1': 'Create a backup before changing phones or making major edits.',
	'learning.section.backup.p2': 'Schedules, manual changes, pay settings and notification settings are saved.',
	'learning.section.backup.p3': 'Restore replaces current data with the backup contents.',
	'learning.route.calendar': 'Takvim',
	'learning.route.pickDay': 'Pick a day',
	'learning.route.editDay': 'Edit day',
	'learning.route.more': 'Diğer',
	'learning.route.mySchedules': 'My schedules',
	'learning.route.addSchedule': 'Add schedule',
	'learning.route.moreMySchedules': 'More → My schedules',
	'learning.route.calendarCombined': 'Calendar → Combined',
	'learning.route.targetMonth': 'Target month',
	'learning.route.share': 'Share',
	'learning.route.pdf': 'PDF',
	'learning.route.today': 'Bugün',
	'learning.route.statistics': 'Statistics',
	'learning.route.salary': 'Pay & salary',
	'learning.route.notifications': 'Notifications',
	'learning.route.backup': 'Backup',
	'about.title': 'Uygulama hakkında',
	'about.name': 'Vardiya Takvimim',
	'about.tagline': 'Vardiyalı çalışanlar için vardiya takvimi.',
	'about.developer': 'Geliştirici',
	'about.privacy': 'Gizlilik politikası',
	'about.store': 'Uygulama sayfası',

	// Privacy (folded from privacy/strings.ts)
	'privacy.settingsTitle': 'Gizlilik',
	'privacy.consentTitle': 'Reklam ve analiz',
	'privacy.consentBody':
		'Vardiya takvimi hesap olmadan çevrimdışı çalışır. Uygulama ücretsizdir. AppMetrica analizi ayrıca ve yalnızca isterseniz etkinleştirilir.',
	'privacy.monetizationNotice':
		'Uygulama, gösterilen reklamlar sayesinde ücretsizdir.',
	'privacy.adsLabel': 'Reklam kişiselleştirme (Yandex)',
	'privacy.adsHelp':
		'Onay gerektirilen yerlerde daha alakalı reklamlar için verilerin işlenmesine izin verir. Kişiselleştirmeyi reddetmek her zaman hiç reklam gösterilmeyeceği anlamına gelmez; bu, bölgesel politikaya ve SDK özelliklerine bağlıdır.',
	'privacy.analyticsLabel': 'Uygulama analizi (AppMetrica)',
	'privacy.analyticsHelp':
		'Özelliklerin kullanımına dair teknik olaylar. Ücret bilgileri, notlar, program adları ve tam çalışma programınız gönderilmez.',
	'privacy.acceptAll': 'İkisine de izin ver',
	'privacy.declineOptional': 'İsteğe bağlıları reddet',
	'privacy.continueWithAds': 'Devam et',
	'privacy.saveChoices': 'Seçimi kaydet',
	'privacy.policy': 'Gizlilik politikası',
	'privacy.changeConsent': 'Seçimi değiştir',
	'privacy.withdrawOptional': 'İsteğe bağlı işlemeyi geri çek',
	'privacy.contact': 'Veri / silme talebi',
	'privacy.clearLocalData': 'Uygulamanın yerel verilerini temizle',
	'privacy.clearConfirmTitle': 'Yerel veriler temizlensin mi?',
	'privacy.clearConfirmBody':
		'Bu cihazdaki programlar, profiller, ücret ayarları, bildirimler ve kayıtlı onay tercihi silinecek. Daha önce dışa aktarılan PDF/yedekler ve Yandex sunucularındaki veriler bu işlemle silinmez.',
	'privacy.clearConfirmAction': 'Temizle',
	'privacy.persistError': 'Seçim kaydedilemedi. Lütfen tekrar deneyin.',
	'privacy.vendorNote':
		'Uygulama analizini kapatmak, Yandex reklam SDK’sı içinde hiç telemetri olmayacağını garanti etmez.',
	'privacy.essentialWorks':
		'Takvimin temel özellikleri uygulama analizi olmadan da kullanılabilir.',

	// PDF
	'pdf.title': 'Vardiya programı',
	'pdf.legend': 'Açıklamalar',
	'pdf.legend.day': 'Gündüz',
	'pdf.legend.night': 'Gece',
	'pdf.legend.off': 'İzin',
	'pdf.legend.override': 'Gün değişikliği',
	'pdf.stats': 'Özet',
	'pdf.salary': 'Tahmini kazanç',
	'pdf.footerDownload': 'Uygulamayı indir',
	'pdf.shareSubject': 'Vardiya programım',

	// PDF summary semantics
	'pdf.summary.workShifts': 'Vardiyalar',
	'pdf.summary.workHours': 'Çalışma saatleri',
	'pdf.summary.offDays': 'İzin günleri',
	'pdf.summary.vacation': 'İzin',
	'pdf.summary.sick': 'Hastalık',
	'pdf.summary.dayOff': 'İdari izin',
	'pdf.summary.extraShifts': 'Ek vardiyalar',
	'pdf.summary.overtime': 'Fazla mesai',
	'pdf.commonOff': 'Ortak izin günleri: {count}',
	'pdf.combinedHint': 'Her hücrede: ilk satır — {primary}, ikinci — {secondary}.',

	// Counts / plurals (templates with {count})
	'count.shifts.one': '{count} vardiya',
	'count.shifts.few': '{count} vardiya',
	'count.shifts.many': '{count} vardiya',
	'count.shifts.other': '{count} vardiya',
	'count.hours.one': '{count} sa',
	'count.hours.few': '{count} sa',
	'count.hours.many': '{count} sa',
	'count.hours.other': '{count} sa',
	'count.daysOff.one': '{count} izin günü',
	'count.daysOff.few': '{count} izin günü',
	'count.daysOff.many': '{count} izin günü',
	'count.daysOff.other': '{count} izin günü',

	// A11y
	'a11y.previousMonth': 'Önceki ay',
	'a11y.nextMonth': 'Sonraki ay',
	'a11y.profileSwitcher': 'Program seçici',
	'a11y.openDay': '{date} gününü aç',

	// ---------------------------------------------------------------
	// Screen wiring — copy used directly by UI screens and components
	// ---------------------------------------------------------------

	// Shared helpers
	'common.tomorrow': 'Yarın',
	'common.saving': 'Kaydediliyor…',
	'common.wait': 'Lütfen bekleyin…',
	'common.reset': 'Sıfırla',
	'common.createScheduleFirst': 'Önce bir program oluşturun',
	'duration.hours': '{hours} sa',
	'duration.minutes': '{minutes} dk',
	'duration.hoursMinutes': '{hours} sa {minutes} dk',
	'count.days.one': '{count} gün',
	'count.days.few': '{count} gün',
	'count.days.many': '{count} gün',
	'count.days.other': '{count} gün',

	// Calendar extras
	'calendar.noWorkShifts': 'Geçerli döngüde çalışma vardiyası yok',
	'calendar.shareHintTitle': 'Programınızı paylaşın',
	'calendar.shareHintBody':
		'İstediğiniz ayı açın ve PDF kaydetmek ya da göndermek için “Paylaş” düğmesine dokunun.',
	'calendar.shareUnavailable': 'Paylaşım menüsü açılamadı',
	'calendar.pdfFailed': 'PDF oluşturulamadı',
	'calendar.creatingPdf': 'PDF oluşturuluyor…',
	'calendar.backToToday': 'Geçerli aya dön',
	'calendar.sharePdfA11y': 'Programı PDF olarak paylaş',
	'calendar.scheduleOf': 'Program: {name}',
	'calendar.combined': 'Ortak',
	'calendar.combinedA11y': 'Ortak takvim',
	'calendar.commonDaysOff': 'Ortak izin günleri: {count}',

	// Day details
	'day.edit': 'Günü düzenle',
	'day.restore': 'Programa geri dön',
	'day.worked': '{duration} çalışma',
	'day.breakLine': 'Mola: {duration}',
	'day.overtimeLine': 'Fazla mesai: {duration}',
	'day.overridden': 'Elle değiştirildi',
	'day.overriddenA11y': 'elle değiştirildi',

	// Short codes for one-day override types (calendar cells)
	'override.vacationShort': 'Yİ',
	'override.sickShort': 'HST',
	'override.dayOffShort': 'SG',
	'override.extraShiftShort': 'EK',
	'override.overtimeShort': 'FM',
	'override.customShort': 'ÖZ',

	// Today extras
	'today.createSchedule': 'Program oluştur',
	'today.openCalendar': 'Takvimde aç',
	'today.editToday': 'Bugünü düzenle',
	'today.vacation': 'Bugün: yıllık izin',
	'today.sick': 'Bugün: hastalık izni',
	'today.leave': 'Bugün: serbest gün',
	'today.extraShift': 'Bugün: ek vardiya',
	'today.completed': 'Bugünkü vardiya sona erdi',
	'today.now': 'Şu an: {name}',
	'today.countdownStart': 'Başlamasına: {duration}',
	'today.countdownEnd': 'Bitmesine: {duration}',

	// Stats extras
	'stats.period.days7': '7 gün',
	'stats.period.days30': '30 gün',
	'stats.period.days90': '90 gün',
	'stats.period.all': 'Tümü',
	'stats.forPeriod': 'Dönem toplamı',
	'stats.dayShifts': 'Gündüz vardiyaları',
	'stats.otherShifts': 'Diğer',
	'stats.estimatedEarnings': 'Tahmini kazanç',
	'stats.setupSalary': 'Ücret tahminini ayarla',
	'stats.salaryPrimaryOnly':
		'Ücret tahmini yalnızca ana program için kullanılabilir',
	'stats.openCalendar': 'Takvimi aç',

	// About extras
	'about.description':
		'Vardiyalı çalışanlar için çalışma programı takvimi. Temel program verileri bu cihazda saklanır. Analiz ve reklamlar için üçüncü taraf SDK’lar kullanılır — ayrıntılar gizlilik politikasında.',
	'about.openDeveloperSite': 'Geliştirici sitesini aç',
	'about.openPrivacy': 'Gizlilik politikasını aç',
	'about.writeDeveloper': 'Geliştiriciye yaz',
	'about.otherApps': 'Diğer uygulamalarımız',

	// Profiles extras
	'profiles.deleteTitle': '“{name}” programı silinsin mi?',
	'profiles.deleteBody':
		'Bu programın vardiyaları ve gün değişiklikleri silinecek.',
	'profiles.primary': 'Ana',
	'profiles.todayLine': 'Bugün: {short} · {name}',
	'profiles.renameTitle': 'Program adı',
	'profiles.fieldName': 'Ad',

	// My schedule extras
	'mySchedule.schedule': 'Program',
	'mySchedule.type': 'Tür',
	'mySchedule.customType': 'Özel program',
	'mySchedule.resetPrimary': 'Ana programı sıfırla',
	'mySchedule.resetTitle': 'Ana program sıfırlansın mı?',
	'mySchedule.resetBody':
		'Ana program silinecek. Daha sonra yeniden oluşturabilirsiniz.',
	'mySchedule.resetHint':
		'Ana programı sıfırlamak için önce “Programlarım” bölümündeki diğerlerini silin.',

	// Notifications extras
	'notifications.lead':
		'Hatırlatmalar ana program için geçerlidir: {name}',
	'notifications.permissionGranted': 'Bildirimler açık',
	'notifications.permissionPending':
		'İzin, hatırlatmaları açtığınızda istenecek.',
	'notifications.when': 'Ne zaman hatırlatılsın',
	'notifications.maxTwo': 'En fazla iki aralık seçebilirsiniz.',
	'notifications.custom': 'Özel',
	'notifications.customAmount': 'Sayı',
	'notifications.unit.minutes': 'dakika',
	'notifications.unit.hours': 'saat',
	'notifications.errorCustomRange':
		'Özel aralık: 15 dakikadan 7 güne kadar.',
	'notifications.errorNone': 'En az bir hatırlatma seçin.',
	'notifications.errorSave':
		'Bildirim ayarları kaydedilemedi.',
	'notifications.reminderLine': 'Hatırlatma: {when}',
	'notifications.reminderPast':
		'Bu vardiya için hatırlatma zamanı geçti.',
	'notifications.noUpcoming': 'Yaklaşan çalışma vardiyası yok',
	'notifications.captionEnabled': 'Vardiya hatırlatmaları açık',
	'notifications.captionOne': 'Vardiyadan {offset} önce hatırlatma açık',
	'notifications.captionTwo':
		'Vardiyadan {first} ve {second} önce hatırlatmalar açık',

	// Backup extras
	'backup.lead':
		'Programlarınızı, ücret ve bildirim ayarlarınızı bu cihazdaki bir JSON dosyasına kaydedin ya da önceki bir yedekten geri yükleyin. Bulut kullanılmaz.',
	'backup.createSection': 'Oluşturma',
	'backup.createHelp':
		'Dosyayı sistemin Paylaş menüsüyle kaydedebilirsiniz.',
	'backup.create': 'Yedek oluştur',
	'backup.restoreSection': 'Geri yükleme',
	'backup.restoreHelp':
		'Bir JSON dosyası seçin. Mevcut veriler yalnızca onayladıktan sonra değiştirilir.',
	'backup.restoreFromFile': 'Dosyadan geri yükle',
	'backup.previewSection': 'Dosya kontrolü',
	'backup.previewFrom': '{date} tarihli yedek',
	'backup.previewProfiles': 'Program sayısı: {count}',
	'backup.previewPrimary': 'Ana program: {name}',
	'backup.previewSalary': 'Ücret: {value}',
	'backup.previewNotifications': 'Bildirimler: {value}',
	'backup.valueConfigured': 'ayarlı',
	'backup.valueNotConfigured': 'ayarlı değil',
	'backup.valueOn': 'açık',
	'backup.valueOff': 'kapalı',
	'backup.replaceWarning': 'Mevcut veriler değiştirilecek.',
	'backup.restore': 'Geri yükle',
	'backup.restoring': 'Geri yükleniyor…',
	'backup.createFirst': 'Önce en az bir program oluşturun.',
	'backup.fileReady': 'Dosya hazır: {fileName}',
	'backup.createFailed': 'Yedek oluşturulamadı.',
	'backup.restoredStatus': 'Veriler yedekten geri yüklendi.',
	'backup.restoreConfirmTitle': 'Veriler geri yüklensin mi?',
	'backup.restoreConfirmBody':
		'Mevcut veriler değiştirilecek. Bu işlem geri alınamaz.',
	'backup.error.not_backup':
		'Bu dosya uygulamanın yedeği değil',
	'backup.error.unsupported_version':
		'Bu yedek sürümü desteklenmiyor',
	'backup.error.corrupt': 'Dosya bozuk',
	'backup.error.restore_failed': 'Veriler geri yüklenemedi',

	// Salary extras
	'salary.owner': 'Program: {name}',
	'salary.intro':
		'Ücret ödeme biçimini seçin. Tahmin yaklaşıktır ve girdiğiniz verilere bağlıdır.',
	'salary.primaryOnly':
		'Ücret tahmini yalnızca ana program için hesaplanır.',
	'salary.estimated': 'Tahmini',
	'salary.basePay': 'Temel ücret',
	'salary.disclaimerPayslip':
		'Tahmin yaklaşıktır ve işverenin maaş bordrosu değildir.',
	'salary.disclaimerExclusions':
		'Ücretli izin, hastalık ödemesi, vergiler ve diğer ödemeler dahil değildir.',
	'salary.disclaimerLeave':
		'Yıllık izin ve hastalık izni hesaba dahil değildir.',
	'salary.disableTitle': 'Tahmin kapatılsın mı?',
	'salary.disableBody':
		'Ücret oranı saklanır, ancak tahmini kazanç gizlenir.',
	'salary.disableAction': 'Kapat',
	'salary.resetTitle': 'Ücret ayarları sıfırlansın mı?',
	'salary.resetBody':
		'Ücret oranı ve ek ödemeler silinecek. Vardiya programı değişmez.',
	'salary.method': 'Ücret yöntemi',
	'salary.overtimeEnabled': 'Fazla mesai ücreti',
	'salary.extraSection': 'Ek vardiya',
	'salary.disable': 'Ücret tahminini kapat',
	'salary.reset': 'Ücret ayarlarını sıfırla',
	'salary.preview.hourly': 'Saatlik {rate} ile 12 saatlik vardiya ≈ {amount}',
	'salary.preview.hourlyNight': '12 saatlik gece ≈ {amount}',
	'salary.preview.shift': 'Vardiya ≈ {amount}',
	'salary.preview.shiftNight': 'Gece vardiyası ≈ {amount}',
	'money.error.rateZero': 'Sıfırdan büyük bir ücret girin.',
	'money.error.percentInvalid': 'Geçersiz yüzde.',
	'money.error.percentTooLarge': 'Yüzde çok büyük.',
	'money.error.multiplierInvalid': 'Geçersiz katsayı.',

	// Edit day extras
	'editDay.scheduleLine': 'Programa göre: {title}',
	'editDay.kind.base': 'Programa göre bırak',
	'editDay.kind.extraShift': 'Ek vardiya',
	'editDay.kind.custom': 'Diğer',
	'editDay.startTime': 'Başlangıç saati',
	'editDay.endTime': 'Bitiş saati',
	'editDay.overtimeHours': 'Fazla mesai (saat)',
	'editDay.overtimeMinutes': 'Fazla mesai (dakika)',
	'editDay.customNamePlaceholder': 'Yerine bakma',
	'editDay.customShort': 'Kısaltma',
	'editDay.customShortPlaceholder': 'YB',
	'editDay.nonWork': 'Çalışma yok',
	'editDay.error.date': 'Geçersiz tarih.',
	'editDay.error.noteLength': 'Not en fazla {max} karakter olabilir.',
	'editDay.error.overtimeRequired': 'Fazla mesai süresini girin.',
	'editDay.error.overtimeMax': 'Fazla mesai 24 saati geçemez.',
	'editDay.error.nameRequired': 'Bir ad girin.',
	'editDay.error.nameLength': 'Ad en fazla {max} karakter olabilir.',
	'editDay.error.shortRequired': 'Bir kısaltma girin.',
	'editDay.error.shortLength':
		'Kısaltma {min}–{max} karakter olmalıdır.',
	'editDay.error.timesRequired': 'Başlangıç ve bitiş saatini girin.',
	'editDay.error.breakInvalid': 'Mola tam sayı dakika olmalıdır.',

	// Onboarding extras
	'onboarding.profileName.question': 'Bu program kimin için?',
	'onboarding.profileName.examples':
		'Örneğin: Eşim, Ek iş, İkinci iş.',
	'onboarding.profileName.fieldLabel': 'Ad',
	'onboarding.profileName.examplePlaceholder': 'Eşim',
	'onboarding.startDate.question': 'Döngünüz ne zaman başlıyor?',
	'onboarding.startDate.hintDayNight':
		'{cycle} programı için gündüz vardiyasının ilk gününü seçin.',
	'onboarding.startDate.firstElement': 'ilk öğe',
	'onboarding.combinedHint.title': 'Programlarınızı karşılaştırın',
	'onboarding.combinedHint.body':
		'Vardiyaları yan yana görmek ve ortak izin günlerini bulmak için “Takvim” → “Ortak” bölümünü açın.',
	'onboarding.nav.newSchedule': 'Yeni program',

	// Custom cycle builder
	'custom.title': 'Kendi döngünüzü oluşturun',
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
'preset.customCard': 'Özel program',
	'preset.customCardBody': 'Vardiya sırasını kendiniz oluşturun.',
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
	'preset.search': 'Vardiya ara',
	'preset.searchPlaceholder': 'Ad, takma ad veya desen…',
	'preset.category.all': 'Tümü',
	'preset.category.popular': 'Popüler',
	'preset.category.fixed': 'Sabit döngüler',
	'preset.category.rotating': 'Gündüz/gece rotasyonu',
	'preset.category.extended': 'Uzun nöbetler',
	'preset.category.weekly': 'Haftalık',
	'preset.cycleLength': '{count} günlük döngü',
	'preset.typicalHours': 'Tipik vardiya ~{hours} sa',
	'onboarding.cyclePosition.title': 'Başlangıç tarihi döngünün hangi günü?',
	'onboarding.cyclePosition.help': 'Desende başlangıç tarihinize uyan güne dokunun.',
	'onboarding.cyclePosition.day': 'Gün {index}: {label}',
	'shift.afternoon': 'İkindi',
	'shift.afternoonShort': 'İ',
	'shift.afternoonTitle': 'İkindi vardiyası',
	'shift.morningShort': 'S',
	'shift.morningTitle': 'Sabah vardiyası',
	'shift.duty24': '24 saat nöbet',
	'shift.duty24Short': '24',
	'shift.duty24Title': '24 saatlik nöbet',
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
	'widget.setupRequired': 'Vardiyanızı ayarlamak için uygulamayı açın',
	'widget.openApp': 'Uygulamayı aç',
	'widget.expired': 'Widget’ı yenilemek için uygulamayı açın',
	'widget.tomorrow': 'Yarın',
	'widget.today': 'Bugün',
	'widget.noProfile': 'Profil yok',
	'widget.profileDeleted': 'Profil silindi — widget ayarlarından başka birini seçin',
	'widget.picker.small': 'Vardiya — Bugün',
	'widget.picker.compact': 'Vardiya — Yaklaşan',
	'widget.picker.monthly': 'Vardiya — Ay',
	// End Phase 5.2 Android widgets

	// Phase 5.3 compare schedules
	'compare.title': 'Programları karşılaştır',
	'compare.scheduleDayDisclaimer':
		'Takvim günü karşılaştırması — dakika düzeyinde boş zaman değil. Gece veya uzun vardiyalar sivil gün sınırını aşabilir.',
	'compare.needTwoProfiles':
		'Karşılaştırma için iki program gerekir. Başka bir profil oluşturun — aynı döngüyü yeniden girmeniz gerekmez.',
	'compare.createProfile': 'Program oluştur',
	'compare.openProfiles': 'Programlarım',
	'compare.profileA': 'Birinci program',
	'compare.profileB': 'İkinci program',
	'compare.selectProfileA': 'Birinci programı seç: {name}',
	'compare.selectProfileB': 'İkinci programı seç: {name}',
	'compare.swap': 'Değiştir',
	'compare.pickTwo': 'İki farklı program seçin.',
	'compare.prevMonth': 'Önceki ay',
	'compare.nextMonth': 'Sonraki ay',
	'compare.today': 'Bu aya dön',
	'compare.legend': 'Hücre {a} / {b} vardiya kısaltmalarını gösterir',
	'compare.legendCommonOff':
		'Yeşil vurgu — ortak planlı izin günü (rapor değil).',
	'compare.statsTitle': 'Bu ay',
	'compare.stats.commonOff': 'Ortak planlı izin günleri: {count}',
	'compare.stats.bothWork': 'İkisi de çalışıyor: {count}',
	'compare.stats.onlyFirst': 'Yalnızca {name} çalışıyor: {count}',
	'compare.stats.onlySecond': 'Yalnızca {name} çalışıyor: {count}',
	'compare.stats.nextCommonOff': 'Sonraki ortak izin: {date}',
	'compare.stats.nextCommonOffNone':
		'Sonraki {days} gün içinde ortak izin yok',
	'compare.stats.nextBlock':
		'Sonraki ortak izin bloğu: {start}–{end} ({count} gün)',
	'compare.dayTitle': 'Gün {date}',
	'compare.category.bothOff': 'Ortak planlı izin günü',
	'compare.category.bothWork': 'İkisi de çalışıyor',
	'compare.category.onlyFirst': 'Yalnızca birinci program çalışıyor',
	'compare.category.onlySecond': 'Yalnızca ikinci program çalışıyor',
	'compare.category.mixed':
		'Karışık çalışmama durumları (ör. rapor ve izin)',
	'compare.overnight': 'Vardiya gece yarısını aşıyor',
	'compare.override': 'Manuel değişiklik: {type}',
	'compare.vacation': 'İzin',
	'compare.sick': 'Rapor (ortak izin sayılmaz)',
	// End Phase 5.3 compare schedules

	// End Phase 5.1 international templates

}
