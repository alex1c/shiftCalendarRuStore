import type { MessageCatalog } from './ru'

/**
 * Indonesian message catalog.
 * Natural shift-work vocabulary (jadwal, shift, lembur, libur, cuti);
 * keys mirror the Russian baseline. Salary copy stays an estimate, not payroll.
 */
export const id: MessageCatalog = {
	// Tabs
	'tabs.calendar': 'Kalender',
	'tabs.today': 'Hari ini',
	'tabs.stats': 'Statistik',
	'tabs.more': 'Lainnya',

	// Common
	'common.back': 'Kembali',
	'common.cancel': 'Batal',
	'common.save': 'Simpan',
	'common.delete': 'Hapus',
	'common.edit': 'Ubah',
	'common.close': 'Tutup',
	'common.done': 'Selesai',
	'common.yes': 'Ya',
	'common.no': 'Tidak',
	'common.loading': 'Memuat…',
	'common.error': 'Kesalahan',
	'common.retry': 'Coba lagi',
	'common.continue': 'Lanjutkan',
	'common.next': 'Berikutnya',
	'common.skip': 'Lewati',
	'common.clear': 'Bersihkan',
	'common.add': 'Tambah',
	'common.create': 'Buat',
	'common.share': 'Bagikan',
	'common.today': 'Hari ini',
	'common.version': 'Versi {version}',
	'common.ok': 'Mengerti',
	'common.openSettings': 'Buka pengaturan',

	// Language / preferences
	'language.title': 'Bahasa',
	'language.system': 'Ikuti sistem',
	'language.section': 'Bahasa aplikasi',
	'language.help':
		'Bahasa antarmuka tidak memengaruhi wilayah iklan maupun persetujuan Anda.',
	'weekStart.title': 'Hari pertama dalam seminggu',
	'weekStart.locale': 'Sesuai wilayah',
	'weekStart.monday': 'Senin',
	'weekStart.sunday': 'Minggu',
	'weekStart.help':
		'Hanya mengubah tampilan kisi. Siklus shift Anda tidak bergeser.',
	'currency.title': 'Mata uang estimasi',
	'currency.help':
		'Hanya untuk tampilan dan input. Kurs tidak diterapkan dan jumlah tidak dikonversi.',
	'currency.disclaimer':
		'Estimasi penghasilan bukan perhitungan gaji dan bukan dokumen akuntansi.',

	'currency.changeConfirmTitle': 'Ubah mata uang?',
	'currency.changeConfirmBody': 'Jumlah tidak dikonversi. Angka yang sama akan ditampilkan sebagai {code}.',
	// More menu
	'more.title': 'Lainnya',
	'more.profiles': 'Jadwal saya',
	'more.mySchedule': 'Jadwal kerja saya',
	'more.salary': 'Bayaran & penghasilan',
	'more.notifications': 'Notifikasi',
	'more.backup': 'Cadangan',
	'more.learning': 'Panduan',
	'more.privacy': 'Privasi',
	'more.about': 'Tentang aplikasi',
	'more.language': 'Bahasa & format',

	// Calendar
	'calendar.share': 'Bagikan',
	'calendar.today': 'Hari ini',
	'calendar.nextShift': 'Shift berikutnya: {when}',
	'calendar.monthSummary': '{shifts} • {hours} • {daysOff}',
	'calendar.shareTitle': 'Bagikan jadwal',
	'calendar.shareFormat': 'Pilih format',
	'calendar.sharePdf': 'PDF',
	'calendar.shareImage': 'Gambar',
	'calendar.empty': 'Tambahkan jadwal untuk melihat shift Anda.',

	// Today
	'today.title': 'Hari ini',
	'today.dayOff': 'Hari ini libur',
	'today.prefix': 'Hari ini: {name}',
	'today.next': 'Shift berikutnya',
	'today.hours': 'Jam',
	'today.note': 'Catatan',

	// Stats
	'stats.title': 'Statistik',
	'stats.period.week': 'Minggu',
	'stats.period.month': 'Bulan',
	'stats.period.quarter': 'Kuartal',
	'stats.period.year': 'Tahun',
	'stats.workDays': 'Hari kerja',
	'stats.daysOff': 'Hari libur',
	'stats.hours': 'Jam',
	'stats.nightShifts': 'Shift malam',
	'stats.overtime': 'Lembur',
	'stats.extraShifts': 'Shift tambahan',
	'stats.empty': 'Tidak ada data untuk periode ini.',

	// Profiles
	'profiles.title': 'Jadwal saya',
	'profiles.add': 'Tambah jadwal',
	'profiles.rename': 'Ganti nama',
	'profiles.delete': 'Hapus jadwal',
	'profiles.deleteConfirmTitle': 'Hapus jadwal?',
	'profiles.deleteConfirmBody':
		'Jadwal beserta perubahan harinya akan dihapus dari perangkat ini.',
	'profiles.active': 'Aktif',
	'profiles.empty': 'Untuk saat ini hanya ada satu jadwal utama.',
	'profiles.namePlaceholder': 'Nama jadwal',
	'profiles.limit': 'Batas jumlah jadwal telah tercapai.',

	// My schedule
	'mySchedule.title': 'Jadwal kerja saya',
	'mySchedule.cycle': 'Siklus',
	'mySchedule.startDate': 'Awal siklus',
	'mySchedule.editCycle': 'Ubah siklus',
	'mySchedule.rebuild': 'Susun ulang',

	// Edit day
	'editDay.title': 'Hari',
	'editDay.type': 'Jenis hari',
	'editDay.note': 'Catatan',
	'editDay.notePlaceholder': 'Opsional',
	'editDay.save': 'Simpan hari',
	'editDay.clearOverride': 'Kembalikan ke siklus',
	'editDay.overtime': 'Lembur (menit)',
	'editDay.customName': 'Nama',
	'editDay.times': 'Waktu',
	'editDay.break': 'Istirahat (menit)',

	// Override types
	'override.work': 'Hari kerja',
	'override.off': 'Libur',
	'override.vacation': 'Cuti',
	'override.sick': 'Cuti sakit',
	'override.dayOff': 'Izin libur',
	'override.extraShift': 'Shift tambahan',
	'override.overtime': 'Lembur',
	'override.custom': 'Hari khusus',

	// Shift kinds / defaults (display only; IDs stay language-neutral)
	'shift.day': 'Siang',
	'shift.night': 'Malam',
	'shift.off': 'Libur',
	'shift.dayShort': 'S',
	'shift.nightShort': 'M',
	'shift.offShort': 'L',
	'shift.dayTitle': 'Shift siang',
	'shift.nightTitle': 'Shift malam',
	'shift.evening': 'Sore',
	'shift.morning': 'Pagi',
	'shift.custom': 'Shift khusus',

	// Presets
	'preset.2-2.desc': 'Dua hari kerja, lalu dua hari libur.',
	'preset.1-1.desc': 'Satu hari kerja bergantian dengan satu hari libur.',
	'preset.3-3.desc': 'Tiga hari kerja, lalu tiga hari libur.',
	'preset.1-3.desc': 'Satu hari kerja dan tiga hari libur.',
	'preset.5-2.desc': 'Lima hari kerja dan dua hari libur.',
	'preset.day-night-48.name': 'Siang → Malam → libur 48 jam',
	'preset.day-night-48.desc':
		'Satu shift siang, satu shift malam, lalu istirahat 48 jam.',
	'preset.custom': 'Siklus khusus',
	'preset.howYouWork': 'Bagaimana pola kerja Anda?',
	'preset.choose':
		'Pilih jadwal kerja Anda. Anda bisa mengubahnya kapan saja.',

	// Onboarding
	'onboarding.profileName.title': 'Nama jadwal',
	'onboarding.profileName.help': 'Contoh: “Saya” atau “Pasangan”.',
	'onboarding.profileName.placeholder': 'Saya',
	'onboarding.startDate.title': 'Awal siklus',
	'onboarding.startDate.help':
		'Pilih hari yang sesuai dengan langkah pertama siklus yang dipilih.',
	'onboarding.startDate.hint':
		'Untuk jadwal {cycle}, pilih hari yang sesuai dengan “{first}”.',
	'onboarding.startDate.hint22':
		'Untuk jadwal {cycle}, pilih hari pertama dari shift siang pertama Anda.',
	'onboarding.startDate.change': 'Ubah tanggal',
	'onboarding.confirm.title': 'Konfirmasi',
	'onboarding.confirm.schedule': 'Jadwal Anda',
	'onboarding.confirm.start': 'Awal siklus: {date}',
	'onboarding.confirm.create': 'Buat kalender',
	'onboarding.done.title': 'Selesai',
	'onboarding.done.body':
		'Fitur lainnya selalu tersedia di “Lainnya” → “Panduan”.',
	'onboarding.custom.title': 'Siklus khusus',
	'onboarding.custom.add': 'Tambah langkah',
	'onboarding.custom.editor': 'Shift',
	'onboarding.cycleItem.title': 'Langkah siklus',

	// Cycle item editor
	'onboarding.cycleItem.missing': 'This shift was already removed.',
	'onboarding.cycleItem.back': 'Back',
	'onboarding.cycleItem.step': 'Shift {index}',
	'onboarding.cycleItem.noHours': 'No working hours',
	'onboarding.cycleItem.replaceWith': 'Ganti dengan',
	'onboarding.cycleItem.day': 'Day',
	'onboarding.cycleItem.night': 'Night',
	'onboarding.cycleItem.off': 'Day off',
	'onboarding.cycleItem.custom': 'Custom shift',
	'onboarding.cycleItem.editParams': 'Edit details',
	'onboarding.cycleItem.delete': 'Hapus langkah',

	// Salary
	'salary.title': 'Bayaran & penghasilan',
	'salary.settings': 'Pengaturan bayaran',
	'salary.estimate': 'Perkiraan penghasilan',
	'salary.enabled': 'Tampilkan estimasi',
	'salary.mode.hourly': 'Per jam',
	'salary.mode.shift': 'Per shift',
	'salary.hourlyRate': 'Tarif per jam',
	'salary.shiftRate': 'Tarif per shift',
	'salary.nightBonus': 'Tambahan shift malam',
	'salary.nightBonusPercent': 'Persentase tambahan malam',
	'salary.overtime': 'Lembur',
	'salary.overtimeMultiplier': 'Pengali lembur',
	'salary.overtimeHourly': 'Tarif lembur per jam',
	'salary.extraShiftMultiplier': 'Pengali shift tambahan',
	'salary.regular': 'Shift reguler',
	'salary.night': 'Tambahan malam',
	'salary.overtimePay': 'Lembur',
	'salary.extra': 'Shift tambahan',
	'salary.total': 'Total (estimasi)',
	'salary.empty':
		'Aktifkan bayaran di pengaturan untuk melihat estimasi.',
	'salary.save': 'Simpan pengaturan',

	// Money validation
	'money.error.empty': 'Masukkan jumlah.',
	'money.error.invalid': 'Jumlah tidak valid.',
	'money.error.negative': 'Jumlah tidak boleh negatif.',
	'money.error.tooLarge': 'Jumlah terlalu besar.',
	'money.error.percent': 'Masukkan persentase.',
	'money.error.multiplier': 'Pengali harus antara 1 dan 5.',

	// Notifications
	'notifications.title': 'Notifikasi',
	'notifications.enable': 'Pengingat shift',
	'notifications.offsets': 'Diingatkan berapa lama sebelumnya',
	'notifications.offset.24h': '24 jam sebelumnya',
	'notifications.offset.12h': '12 jam sebelumnya',
	'notifications.offset.2h': '2 jam sebelumnya',
	'notifications.offset.1h': '1 jam sebelumnya',
	'notifications.permission': 'Izin notifikasi',
	'notifications.permissionDenied':
		'Izinkan notifikasi di pengaturan sistem.',
	'notifications.channelName': 'Pengingat shift',
	'notifications.channelDesc': 'Pengingat lokal sebelum shift dimulai.',
	'notifications.reminderTitle': 'Shift {when}',
	'notifications.reminderBody': '{shift} · mulai pukul {time}',
	'notifications.upcoming': 'Mendatang',
	'notifications.empty': 'Tidak ada shift kerja mendatang untuk diingatkan.',
	'notifications.save': 'Simpan',

	// Backup
	'backup.title': 'Cadangan',
	'backup.export': 'Ekspor',
	'backup.import': 'Impor',
	'backup.exportDone': 'Cadangan tersimpan.',
	'backup.importDone': 'Data berhasil dipulihkan.',
	'backup.importConfirmTitle': 'Ganti data lokal?',
	'backup.importConfirmBody':
		'Jadwal dan pengaturan saat ini di perangkat ini akan diganti dengan data dari file.',
	'backup.error': 'Operasi cadangan gagal dilakukan.',
	'backup.help':
		'File cadangan tidak bergantung pada bahasa antarmuka dan bisa dipindahkan antarperangkat.',

	// Learning / about
	'learning.title': 'Panduan',

	// Learning tutorial body
	'learning.lead': 'A short guide to the main features. Open it anytime — your schedule data is never changed from here.',
	'learning.pathLabel': 'Path: {path}',
	'learning.section.your_schedule.title': 'Jadwal Anda',
	'learning.section.your_schedule.p1': 'Pick a ready-made schedule or create your own shift cycle. Set a start date — the app calculates the calendar forward and back automatically.',
	'learning.section.your_schedule.p2': 'The cycle repeats forever: you do not need to enter each month by hand.',
	'learning.section.your_schedule.b1': 'Presets: 2/2, 3/3, 5/2, Day → Night → 48',
	'learning.section.your_schedule.b2': 'Or a custom cycle for your job',
	'learning.section.calendar.title': 'Kalender',
	'learning.section.calendar.p1': 'Each day shows the shift type: D — day, N — night, O — day off.',
	'learning.section.calendar.p2': 'Tap a day to see the shift, working hours and duration.',
	'learning.section.calendar.b1': 'Arrows change the month; Today jumps to the current date',
	'learning.section.calendar.b2': 'Below the grid: day card, next shift and month totals',
	'learning.section.edit_day.title': 'Ubah satu hari',
	'learning.section.edit_day.p1': 'Changing one day does not shift the main cycle.',
	'learning.section.edit_day.p2': '“Reset to schedule” removes the manual change and shows the cycle shift again.',
	'learning.section.edit_day.b1': 'Day, night, day off',
	'learning.section.edit_day.b2': 'Vacation, sick leave, time off',
	'learning.section.edit_day.b3': 'Extra shift, overtime, other',
	'learning.section.edit_day.b4': 'You can add a note',
	'learning.section.family_schedules.title': 'Jadwal keluarga',
	'learning.section.family_schedules.p1': 'Add a partner’s schedule, a relative, or a second job. Each schedule is stored separately with its own cycle and overrides.',
	'learning.section.family_schedules.p2': 'Beberapa jadwal di aplikasi ini pada perangkat ini. Tidak disinkronkan ke ponsel lain.',
	'learning.section.family_schedules.b1': 'Example names: Me, Marina, Side job',
	'learning.section.combined_calendar.title': 'Kalender bersama',
	'learning.section.combined_calendar.p1': 'Compare two schedules on one calendar and quickly find days when you are both free.',
	'learning.section.combined_calendar.p2': 'Tambahkan jadwal kedua dulu. Lalu buka mode bersama di kalender.',
	'learning.section.combined_calendar.p3': 'One date shows both shifts, a profile legend and shared days off. Manual day changes including vacation and extra shifts are included.',
	'learning.section.share_schedule.title': 'Bagikan jadwal',
	'learning.section.share_schedule.p1': 'Open the month you need and tap Share. The app builds a PDF you can save or send with another app.',
	'learning.section.share_schedule.p2': 'Bulan yang dipilih diekspor — tidak harus bulan saat ini. Perubahan manual ikut disertakan.',
	'learning.section.share_schedule.p3': 'You can share another profile’s schedule. In Combined mode the PDF includes both schedules and shared days off.',
	'learning.section.today.title': 'Hari ini',
	'learning.section.today.p1': 'Today shows the current shift, time left until start or end, the next shift and tomorrow.',
	'learning.section.today.p2': 'From here you can edit today or open it in the calendar.',
	'learning.section.statistics.title': 'Statistik',
	'learning.section.statistics.p1': 'Pick a period and see how many shifts and hours you have accumulated.',
	'learning.section.statistics.b1': 'Periods: 7 days, 30 days, 90 days, month, year, all',
	'learning.section.statistics.b2': 'Counts shifts, hours, day and night work, days off',
	'learning.section.statistics.b3': 'Separate: vacation, sick leave, extra shifts, overtime',
	'learning.section.salary.title': 'Perkiraan gaji',
	'learning.section.salary.p1': 'Enter an hourly or per-shift rate, night premium, overtime and extra-shift pay.',
	'learning.section.salary.p2': 'Perkiraan bersifat perkiraan dan bukan slip gaji pemberi kerja.',
	'learning.section.salary.p3': 'The app does not calculate vacation pay, sick pay or taxes.',
	'learning.section.notifications.title': 'Notifikasi',
	'learning.section.notifications.p1': 'Choose when to be reminded about a shift — up to two reminders.',
	'learning.section.notifications.p2': 'Reminders follow the primary schedule. Android must allow notifications for them to fire.',
	'learning.section.backup.title': 'Cadangan',
	'learning.section.backup.p1': 'Create a backup before changing phones or making major edits.',
	'learning.section.backup.p2': 'Schedules, manual changes, pay settings and notification settings are saved.',
	'learning.section.backup.p3': 'Restore replaces current data with the backup contents.',
	'learning.route.calendar': 'Kalender',
	'learning.route.pickDay': 'Pick a day',
	'learning.route.editDay': 'Edit day',
	'learning.route.more': 'Lainnya',
	'learning.route.mySchedules': 'My schedules',
	'learning.route.addSchedule': 'Add schedule',
	'learning.route.moreMySchedules': 'More → My schedules',
	'learning.route.calendarCombined': 'Calendar → Combined',
	'learning.route.targetMonth': 'Target month',
	'learning.route.share': 'Share',
	'learning.route.pdf': 'PDF',
	'learning.route.today': 'Hari ini',
	'learning.route.statistics': 'Statistics',
	'learning.route.salary': 'Pay & salary',
	'learning.route.notifications': 'Notifications',
	'learning.route.backup': 'Backup',
	'about.title': 'Tentang aplikasi',
	'about.name': 'Kalender Shift Saya',
	'about.tagline': 'Kalender shift untuk pekerja shift.',
	'about.developer': 'Pengembang',
	'about.privacy': 'Kebijakan privasi',
	'about.store': 'Halaman aplikasi',

	// Privacy (folded from privacy/strings.ts)
	'privacy.settingsTitle': 'Privasi',
	'privacy.consentTitle': 'Iklan dan analitik',
	'privacy.consentBody':
		'Kalender shift berjalan offline tanpa akun. Aplikasi ini gratis. Analitik AppMetrica diaktifkan secara terpisah, hanya jika Anda mau.',
	'privacy.monetizationNotice':
		'Aplikasi ini gratis berkat iklan yang ditampilkan.',
	'privacy.adsLabel': 'Personalisasi iklan (Yandex)',
	'privacy.adsHelp':
		'Mengizinkan pemrosesan data untuk iklan yang lebih relevan di tempat yang mensyaratkan persetujuan. Menolak personalisasi tidak selalu berarti tanpa iklan sama sekali — tergantung kebijakan regional dan kemampuan SDK.',
	'privacy.analyticsLabel': 'Analitik aplikasi (AppMetrica)',
	'privacy.analyticsHelp':
		'Peristiwa teknis tentang penggunaan fitur. Data bayaran, catatan, nama jadwal, dan jadwal persis Anda tidak dikirim.',
	'privacy.acceptAll': 'Izinkan keduanya',
	'privacy.declineOptional': 'Tolak yang opsional',
	'privacy.continueWithAds': 'Lanjutkan',
	'privacy.saveChoices': 'Simpan pilihan',
	'privacy.policy': 'Kebijakan privasi',
	'privacy.changeConsent': 'Ubah pilihan',
	'privacy.withdrawOptional': 'Cabut pemrosesan opsional',
	'privacy.contact': 'Permintaan data / penghapusan',
	'privacy.clearLocalData': 'Hapus data lokal aplikasi',
	'privacy.clearConfirmTitle': 'Hapus data lokal?',
	'privacy.clearConfirmBody':
		'Jadwal, profil, pengaturan bayaran, notifikasi, dan pilihan persetujuan yang tersimpan di perangkat ini akan dihapus. PDF/cadangan yang sudah diekspor dan data di server Yandex tidak ikut terhapus oleh tindakan ini.',
	'privacy.clearConfirmAction': 'Hapus',
	'privacy.persistError': 'Pilihan tidak dapat disimpan. Coba lagi.',
	'privacy.vendorNote':
		'Menonaktifkan analitik aplikasi tidak menjamin tidak adanya telemetri di dalam SDK iklan Yandex.',
	'privacy.essentialWorks':
		'Fitur utama kalender tetap tersedia tanpa analitik aplikasi.',

	// PDF
	'pdf.title': 'Jadwal shift',
	'pdf.legend': 'Keterangan',
	'pdf.legend.day': 'Siang',
	'pdf.legend.night': 'Malam',
	'pdf.legend.off': 'Libur',
	'pdf.legend.override': 'Perubahan hari',
	'pdf.stats': 'Ringkasan',
	'pdf.salary': 'Perkiraan penghasilan',
	'pdf.footerDownload': 'Unduh aplikasi',
	'pdf.shareSubject': 'Jadwal shift saya',

	// PDF summary semantics
	'pdf.summary.workShifts': 'Shift',
	'pdf.summary.workHours': 'Jam kerja',
	'pdf.summary.offDays': 'Hari libur',
	'pdf.summary.vacation': 'Cuti',
	'pdf.summary.sick': 'Sakit',
	'pdf.summary.dayOff': 'Libur tambahan',
	'pdf.summary.extraShifts': 'Shift tambahan',
	'pdf.summary.overtime': 'Lembur',
	'pdf.commonOff': 'Hari libur bersama: {count}',
	'pdf.combinedHint': 'Di setiap sel: baris pertama — {primary}, kedua — {secondary}.',

	// Counts / plurals (templates with {count})
	'count.shifts.one': '{count} shift',
	'count.shifts.few': '{count} shift',
	'count.shifts.many': '{count} shift',
	'count.shifts.other': '{count} shift',
	'count.hours.one': '{count} jam',
	'count.hours.few': '{count} jam',
	'count.hours.many': '{count} jam',
	'count.hours.other': '{count} jam',
	'count.daysOff.one': '{count} hari libur',
	'count.daysOff.few': '{count} hari libur',
	'count.daysOff.many': '{count} hari libur',
	'count.daysOff.other': '{count} hari libur',

	// A11y
	'a11y.previousMonth': 'Bulan sebelumnya',
	'a11y.nextMonth': 'Bulan berikutnya',
	'a11y.profileSwitcher': 'Pilih jadwal',
	'a11y.openDay': 'Buka hari {date}',

	// ---------------------------------------------------------------
	// Screen wiring — copy used directly by UI screens and components
	// ---------------------------------------------------------------

	// Shared helpers
	'common.tomorrow': 'Besok',
	'common.saving': 'Menyimpan…',
	'common.wait': 'Mohon tunggu…',
	'common.reset': 'Atur ulang',
	'common.createScheduleFirst': 'Buat jadwal terlebih dahulu',
	'duration.hours': '{hours} jam',
	'duration.minutes': '{minutes} mnt',
	'duration.hoursMinutes': '{hours} jam {minutes} mnt',
	'count.days.one': '{count} hari',
	'count.days.few': '{count} hari',
	'count.days.many': '{count} hari',
	'count.days.other': '{count} hari',

	// Calendar extras
	'calendar.noWorkShifts': 'Tidak ada shift kerja dalam siklus saat ini',
	'calendar.shareHintTitle': 'Bagikan jadwal Anda',
	'calendar.shareHintBody':
		'Buka bulan yang diinginkan lalu ketuk “Bagikan” untuk menyimpan atau mengirim PDF.',
	'calendar.shareUnavailable': 'Tidak dapat membuka menu berbagi',
	'calendar.pdfFailed': 'Tidak dapat membuat PDF',
	'calendar.creatingPdf': 'Membuat PDF…',
	'calendar.backToToday': 'Kembali ke bulan ini',
	'calendar.sharePdfA11y': 'Bagikan jadwal sebagai PDF',
	'calendar.scheduleOf': 'Jadwal: {name}',
	'calendar.combined': 'Gabungan',
	'calendar.combinedA11y': 'Kalender gabungan',
	'calendar.commonDaysOff': 'Hari libur bersama: {count}',

	// Day details
	'day.edit': 'Ubah hari',
	'day.restore': 'Kembali ke jadwal',
	'day.worked': '{duration} kerja',
	'day.breakLine': 'Istirahat: {duration}',
	'day.overtimeLine': 'Lembur: {duration}',
	'day.overridden': 'Diubah manual',
	'day.overriddenA11y': 'diubah manual',

	// Short codes for one-day override types (calendar cells)
	'override.vacationShort': 'CUT',
	'override.sickShort': 'SKT',
	'override.dayOffShort': 'IZN',
	'override.extraShiftShort': 'ST',
	'override.overtimeShort': 'LB',
	'override.customShort': 'KH',

	// Today extras
	'today.createSchedule': 'Buat jadwal',
	'today.openCalendar': 'Buka di kalender',
	'today.editToday': 'Ubah hari ini',
	'today.vacation': 'Hari ini: cuti',
	'today.sick': 'Hari ini: cuti sakit',
	'today.leave': 'Hari ini: izin libur',
	'today.extraShift': 'Hari ini: shift tambahan',
	'today.completed': 'Shift hari ini sudah selesai',
	'today.now': 'Sekarang: {name}',
	'today.countdownStart': 'Mulai dalam: {duration}',
	'today.countdownEnd': 'Selesai dalam: {duration}',

	// Stats extras
	'stats.period.days7': '7 hari',
	'stats.period.days30': '30 hari',
	'stats.period.days90': '90 hari',
	'stats.period.all': 'Semua',
	'stats.forPeriod': 'Dalam periode',
	'stats.dayShifts': 'Shift siang',
	'stats.otherShifts': 'Lainnya',
	'stats.estimatedEarnings': 'Perkiraan penghasilan',
	'stats.setupSalary': 'Atur perkiraan gaji',
	'stats.salaryPrimaryOnly':
		'Perkiraan gaji hanya tersedia untuk jadwal utama',
	'stats.openCalendar': 'Buka kalender',

	// About extras
	'about.description':
		'Kalender jadwal kerja untuk pekerja shift. Data jadwal utama disimpan di perangkat ini. SDK pihak ketiga digunakan untuk analitik dan iklan — lihat rinciannya di kebijakan privasi.',
	'about.openDeveloperSite': 'Buka situs pengembang',
	'about.openPrivacy': 'Buka kebijakan privasi',
	'about.writeDeveloper': 'Hubungi pengembang',
	'about.otherApps': 'Aplikasi kami lainnya',

	// Profiles extras
	'profiles.deleteTitle': 'Hapus jadwal “{name}”?',
	'profiles.deleteBody':
		'Shift dan perubahan hari pada jadwal ini akan dihapus.',
	'profiles.primary': 'Utama',
	'profiles.todayLine': 'Hari ini: {short} · {name}',
	'profiles.renameTitle': 'Nama jadwal',
	'profiles.fieldName': 'Nama',

	// My schedule extras
	'mySchedule.schedule': 'Jadwal',
	'mySchedule.type': 'Jenis',
	'mySchedule.customType': 'Jadwal kustom',
	'mySchedule.resetPrimary': 'Atur ulang jadwal utama',
	'mySchedule.resetTitle': 'Atur ulang jadwal utama?',
	'mySchedule.resetBody':
		'Jadwal utama akan dihapus. Anda dapat membuatnya lagi.',
	'mySchedule.resetHint':
		'Untuk mengatur ulang jadwal utama, hapus dulu jadwal lainnya di “Jadwal saya”.',

	// Notifications extras
	'notifications.lead':
		'Pengingat berlaku untuk jadwal utama: {name}',
	'notifications.permissionGranted': 'Notifikasi aktif',
	'notifications.permissionPending':
		'Izin akan diminta saat Anda mengaktifkan pengingat.',
	'notifications.when': 'Kapan mengingatkan',
	'notifications.maxTwo': 'Anda dapat memilih hingga dua interval.',
	'notifications.custom': 'Kustom',
	'notifications.customAmount': 'Angka',
	'notifications.unit.minutes': 'menit',
	'notifications.unit.hours': 'jam',
	'notifications.errorCustomRange':
		'Interval kustom: dari 15 menit hingga 7 hari.',
	'notifications.errorNone': 'Pilih setidaknya satu pengingat.',
	'notifications.errorSave':
		'Tidak dapat menyimpan pengaturan notifikasi.',
	'notifications.reminderLine': 'Pengingat: {when}',
	'notifications.reminderPast':
		'Pengingat untuk shift ini sudah lewat.',
	'notifications.noUpcoming': 'Tidak ada shift kerja mendatang',
	'notifications.captionEnabled': 'Pengingat shift aktif',
	'notifications.captionOne': 'Pengingat {offset} sebelum shift aktif',
	'notifications.captionTwo':
		'Pengingat {first} dan {second} sebelum shift aktif',

	// Backup extras
	'backup.lead':
		'Simpan jadwal, gaji, dan notifikasi Anda ke file JSON di perangkat ini, atau pulihkan dari cadangan sebelumnya. Tidak menggunakan cloud.',
	'backup.createSection': 'Membuat',
	'backup.createHelp':
		'File dapat disimpan melalui menu Bagikan di sistem.',
	'backup.create': 'Buat cadangan',
	'backup.restoreSection': 'Memulihkan',
	'backup.restoreHelp':
		'Pilih file JSON. Data saat ini hanya diganti setelah Anda mengonfirmasi.',
	'backup.restoreFromFile': 'Pulihkan dari file',
	'backup.previewSection': 'Pemeriksaan file',
	'backup.previewFrom': 'Cadangan tanggal {date}',
	'backup.previewProfiles': 'Jadwal: {count}',
	'backup.previewPrimary': 'Utama: {name}',
	'backup.previewSalary': 'Gaji: {value}',
	'backup.previewNotifications': 'Notifikasi: {value}',
	'backup.valueConfigured': 'sudah diatur',
	'backup.valueNotConfigured': 'belum diatur',
	'backup.valueOn': 'aktif',
	'backup.valueOff': 'nonaktif',
	'backup.replaceWarning': 'Data saat ini akan diganti.',
	'backup.restore': 'Pulihkan',
	'backup.restoring': 'Memulihkan…',
	'backup.createFirst': 'Buat setidaknya satu jadwal terlebih dahulu.',
	'backup.fileReady': 'File siap: {fileName}',
	'backup.createFailed': 'Tidak dapat membuat cadangan.',
	'backup.restoredStatus': 'Data dipulihkan dari cadangan.',
	'backup.restoreConfirmTitle': 'Pulihkan data?',
	'backup.restoreConfirmBody':
		'Data saat ini akan diganti. Tindakan ini tidak dapat dibatalkan.',
	'backup.error.not_backup':
		'File ini bukan cadangan aplikasi ini',
	'backup.error.unsupported_version':
		'Versi cadangan ini tidak didukung',
	'backup.error.corrupt': 'File rusak',
	'backup.error.restore_failed': 'Tidak dapat memulihkan data',

	// Salary extras
	'salary.owner': 'Jadwal: {name}',
	'salary.intro':
		'Pilih cara pembayaran Anda. Perkiraan ini bersifat kasar dan bergantung pada data yang Anda masukkan.',
	'salary.primaryOnly':
		'Perkiraan gaji hanya dihitung untuk jadwal utama.',
	'salary.estimated': 'Perkiraan',
	'salary.basePay': 'Gaji pokok',
	'salary.disclaimerPayslip':
		'Perkiraan ini bersifat kasar dan bukan slip gaji dari pemberi kerja.',
	'salary.disclaimerExclusions':
		'Cuti berbayar, tunjangan sakit, pajak, dan pembayaran lain tidak dihitung.',
	'salary.disclaimerLeave':
		'Cuti dan cuti sakit tidak termasuk dalam perhitungan.',
	'salary.disableTitle': 'Nonaktifkan perkiraan?',
	'salary.disableBody':
		'Tarif tetap tersimpan, tetapi perkiraan penghasilan disembunyikan.',
	'salary.disableAction': 'Nonaktifkan',
	'salary.resetTitle': 'Atur ulang pengaturan gaji?',
	'salary.resetBody':
		'Tarif dan tambahan akan dihapus. Jadwal shift tidak berubah.',
	'salary.method': 'Cara pembayaran',
	'salary.overtimeEnabled': 'Bayaran lembur',
	'salary.extraSection': 'Shift tambahan',
	'salary.disable': 'Nonaktifkan perkiraan gaji',
	'salary.reset': 'Atur ulang pengaturan gaji',
	'salary.preview.hourly': 'Dengan tarif {rate}/jam, shift 12 jam ≈ {amount}',
	'salary.preview.hourlyNight': 'Malam 12 jam ≈ {amount}',
	'salary.preview.shift': 'Shift ≈ {amount}',
	'salary.preview.shiftNight': 'Shift malam ≈ {amount}',
	'money.error.rateZero': 'Masukkan tarif lebih dari nol.',
	'money.error.percentInvalid': 'Persentase tidak valid.',
	'money.error.percentTooLarge': 'Persentase terlalu besar.',
	'money.error.multiplierInvalid': 'Pengali tidak valid.',

	// Edit day extras
	'editDay.scheduleLine': 'Sesuai jadwal: {title}',
	'editDay.kind.base': 'Biarkan sesuai jadwal',
	'editDay.kind.extraShift': 'Shift tambahan',
	'editDay.kind.custom': 'Lainnya',
	'editDay.startTime': 'Jam mulai',
	'editDay.endTime': 'Jam selesai',
	'editDay.overtimeHours': 'Lembur (jam)',
	'editDay.overtimeMinutes': 'Lembur (menit)',
	'editDay.customNamePlaceholder': 'Pengganti',
	'editDay.customShort': 'Singkatan',
	'editDay.customShortPlaceholder': 'PG',
	'editDay.nonWork': 'Tidak bekerja',
	'editDay.error.date': 'Tanggal tidak valid.',
	'editDay.error.noteLength': 'Catatan maksimal {max} karakter.',
	'editDay.error.overtimeRequired': 'Masukkan durasi lembur.',
	'editDay.error.overtimeMax': 'Lembur tidak boleh lebih dari 24 jam.',
	'editDay.error.nameRequired': 'Masukkan nama.',
	'editDay.error.nameLength': 'Nama maksimal {max} karakter.',
	'editDay.error.shortRequired': 'Masukkan singkatan.',
	'editDay.error.shortLength':
		'Singkatan harus {min}–{max} karakter.',
	'editDay.error.timesRequired': 'Masukkan jam mulai dan jam selesai.',
	'editDay.error.breakInvalid': 'Istirahat harus berupa bilangan bulat menit.',

	// Onboarding extras
	'onboarding.profileName.question': 'Jadwal ini untuk siapa?',
	'onboarding.profileName.examples':
		'Contoh: Pasangan, Kerja sampingan, Pekerjaan kedua.',
	'onboarding.profileName.fieldLabel': 'Nama',
	'onboarding.profileName.examplePlaceholder': 'Pasangan',
	'onboarding.startDate.question': 'Kapan siklus Anda dimulai?',
	'onboarding.startDate.hintDayNight':
		'Untuk jadwal {cycle}, pilih hari pertama shift siang.',
	'onboarding.startDate.firstElement': 'item pertama',
	'onboarding.combinedHint.title': 'Bandingkan jadwal Anda',
	'onboarding.combinedHint.body':
		'Buka “Kalender” → “Gabungan” untuk melihat shift berdampingan dan menemukan hari libur bersama.',
	'onboarding.nav.newSchedule': 'Jadwal baru',

	// Custom cycle builder
	'custom.title': 'Buat siklus Anda',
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
'preset.customCard': 'Jadwal kustom',
	'preset.customCardBody': 'Susun sendiri urutan shift Anda.',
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

}
