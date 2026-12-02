# -*- coding: utf-8 -*-
"""Canonical Google Play listing copy for Phase 8 (10 locales).

Limits verified 2026-12-02 against Play Console Help
https://support.google.com/googleplay/android-developer/answer/9859152
- App name: 30
- Short description: 80
- Full description: 4000
"""

from __future__ import annotations

# Locales match in-app / screenshot pack order.
LOCALES = [
	'en',
	'ru',
	'de',
	'es',
	'fr',
	'pt-BR',
	'it',
	'pl',
	'tr',
	'id',
]

# Ready-to-paste listing fields. Salary language always uses estimate wording.
LISTINGS: dict[str, dict[str, str]] = {
	'en': {
		'title': 'Shift Calendar: Work Schedule',
		'short': (
			'Rotating shift planner with calendar, widgets, compare, and pay estimate.'
		),
		'full': """Plan day, night, and rotating shifts on your phone — for healthcare, manufacturing, security, transport, retail, and other shift work.

Use international patterns (2/2, 3/3, 5/2, day–night cycles, and more) or build a custom schedule. Edit a single day without breaking the whole cycle. Keep multiple profiles, compare two schedules, and find common days off.

Three Android home-screen widgets show today, upcoming shifts, and the month. Estimate earnings with hourly or fixed rates, unpaid breaks, and night premiums — figures are estimates, not an employer payslip. Track work hours and shift statistics. Set local reminders before the next shift.

Export a month as PDF, PNG, or ICS. Back up and restore locally on this device. Works offline. No account required. Light and dark themes.

Optional analytics and ads may appear depending on the store and your privacy choices. This app does not calculate statutory taxes and is not an employer payroll system.""",
	},
	'ru': {
		'title': 'Мой график смен',
		'short': (
			'Календарь смен 2/2 и 3/3, сравнение графиков, виджеты и оценка оплаты.'
		),
		'full': """Планируйте дневные, ночные и скользящие смены на телефоне — для медицины, производства, охраны, транспорта, торговли и другой сменной работы.

Используйте готовые шаблоны (2 через 2, 3 через 3, 5/2, сутки–ночь и другие) или создайте свой цикл. Правите один день, не ломая весь график. Ведите несколько профилей, сравнивайте два графика и находите общие выходные.

Три виджета на домашнем экране показывают сегодня, ближайшие смены и месяц. Оценивайте оплату с почасовой или фиксированной ставкой, неоплачиваемыми перерывами и ночными надбавками — это ориентировочный расчёт, а не расчётный листок работодателя. Смотрите статистику часов и смен. Локальные напоминания помогают подготовиться к следующей смене.

Экспортируйте месяц в PDF, PNG или ICS. Локальное резервное копирование и восстановление на этом устройстве. Работает офлайн. Аккаунт не нужен. Светлая и тёмная темы.

В зависимости от магазина и настроек конфиденциальности могут показываться реклама и необязательная аналитика. Приложение не считает налоги и не заменяет официальный расчёт зарплаты.""",
	},
	'de': {
		'title': 'Schichtkalender: Dienstplan',
		'short': (
			'Wechselschichten planen: Kalender, Widgets, Vergleich und Lohnschätzung.'
		),
		'full': """Plane Tag-, Nacht- und Wechselschichten auf dem Handy — für Pflege, Produktion, Sicherheit, Transport, Handel und andere Schichtarbeit.

Nutze internationale Muster (2/2, 3/3, 5/2, Tag–Nacht-Zyklen und mehr) oder erstelle einen eigenen Plan. Ändere einzelne Tage, ohne den gesamten Zyklus zu zerstören. Führe mehrere Profile, vergleiche zwei Pläne und finde gemeinsame freie Tage.

Drei Android-Homescreen-Widgets zeigen heute, anstehende Schichten und den Monat. Schätze den Verdienst mit Stunden- oder Festlohn, unbezahlten Pausen und Nachtzuschlägen — Werte sind Schätzungen, kein Arbeitgeber-Lohnzettel. Verfolge Arbeitsstunden und Schichtstatistik. Lokale Erinnerungen helfen vor der nächsten Schicht.

Exportiere den Monat als PDF, PNG oder ICS. Lokales Backup und Wiederherstellen auf diesem Gerät. Funktioniert offline. Kein Konto nötig. Hell- und Dunkelmodus.

Je nach Store und Datenschutzeinstellungen können Werbung und optionale Analysen erscheinen. Die App berechnet keine gesetzlichen Steuern und ersetzt keine Gehaltsabrechnung.""",
	},
	'es': {
		'title': 'Calendario de turnos',
		'short': (
			'Turnos rotativos, widgets, comparación de horarios y estimación de paga.'
		),
		'full': """Planifica turnos de día, de noche y rotativos en el móvil — para sanidad, fábricas, seguridad, transporte, comercio y otros trabajos a turnos.

Usa patrones internacionales (2/2, 3/3, 5/2, ciclos día–noche y más) o crea un horario personalizado. Edita un solo día sin romper el ciclo. Mantén varios perfiles, compara dos horarios y encuentra días libres en común.

Tres widgets en la pantalla de inicio muestran hoy, los próximos turnos y el mes. Estima ingresos con tarifa por hora o fija, descansos no pagados y plus nocturno — son estimaciones, no una nómina del empleador. Sigue horas trabajadas y estadísticas de turnos. Recordatorios locales antes del siguiente turno.

Exporta el mes en PDF, PNG o ICS. Copia de seguridad y restauración locales en este dispositivo. Funciona sin conexión. No hace falta una cuenta. Temas claro y oscuro.

Según la tienda y tus opciones de privacidad, pueden aparecer anuncios y analítica opcional. La app no calcula impuestos legales ni garantiza la nómina.""",
	},
	'fr': {
		'title': 'Planning de travail',
		'short': (
			'Horaires rotatifs, widgets, comparaison de plannings et estimation de paie.'
		),
		'full': """Planifiez des horaires de jour, de nuit et en rotation sur le téléphone — pour la santé, l’industrie, la sécurité, le transport, le commerce et d’autres métiers en équipes.

Utilisez des cycles internationaux (2/2, 3/3, 5/2, jour–nuit et plus) ou créez un planning personnalisé. Modifiez un seul jour sans casser le cycle. Gérez plusieurs profils, comparez deux plannings et trouvez les jours de repos en commun.

Trois widgets Android affichent aujourd’hui, les prochains horaires et le mois. Estimez la rémunération avec un taux horaire ou fixe, des pauses non payées et des majorations de nuit — il s’agit d’une estimation, pas d’un bulletin de paie. Suivez les heures et les statistiques. Rappels locaux avant le prochain service.

Exportez le mois en PDF, PNG ou ICS. Sauvegarde et restauration locales sur cet appareil. Fonctionne hors ligne. Aucun compte requis. Thèmes clair et sombre.

Selon le magasin et vos choix de confidentialité, des publicités et une analytique optionnelle peuvent s’afficher. L’application ne calcule pas les impôts légaux et ne remplace pas la paie officielle.""",
	},
	'pt-BR': {
		'title': 'Escala de trabalho',
		'short': (
			'Escalas rotativas, widgets, comparação de plantões e estimativa de pagamento.'
		),
		'full': """Planeje plantões diurnos, noturnos e rotativos no celular — para saúde, indústria, segurança, transporte, varejo e outros trabalhos em escala.

Use padrões internacionais (2/2, 3/3, 5/2, ciclos dia–noite e mais) ou crie uma escala personalizada. Edite um único dia sem quebrar o ciclo. Mantenha vários perfis, compare duas escalas e encontre folgas em comum.

Três widgets na tela inicial mostram hoje, os próximos plantões e o mês. Estime ganhos com valor por hora ou fixo, intervalos não remunerados e adicional noturno — são estimativas, não um holerite. Acompanhe horas e estatísticas. Lembretes locais antes do próximo plantão.

Exporte o mês em PDF, PNG ou ICS. Backup e restauração locais neste dispositivo. Funciona offline. Não é necessária conta. Temas claro e escuro.

Dependendo da loja e das opções de privacidade, podem aparecer anúncios e analytics opcional. O app não calcula impostos legais nem substitui a folha de pagamento.""",
	},
	'it': {
		'title': 'Calendario turni',
		'short': (
			'Turni rotativi, widget, confronto orari e stima dello stipendio. Offline.'
		),
		'full': """Pianifica turni diurni, notturni e rotativi sul telefono — per sanità, produzione, sicurezza, trasporti, retail e altri lavori a turni.

Usa schemi internazionali (2/2, 3/3, 5/2, cicli giorno–notte e altri) o crea un orario personalizzato. Modifica un singolo giorno senza rompere il ciclo. Gestisci più profili, confronta due orari e trova i giorni liberi in comune.

Tre widget Android mostrano oggi, i prossimi turni e il mese. Stima i guadagni con tariffa oraria o fissa, pause non pagate e maggiorazioni notturne — sono stime, non una busta paga. Segui ore e statistiche. Promemoria locali prima del prossimo turno.

Esporta il mese in PDF, PNG o ICS. Backup e ripristino locali su questo dispositivo. Funziona offline. Nessun account richiesto. Temi chiaro e scuro.

In base allo store e alle scelte sulla privacy possono comparire annunci e analytics opzionale. L’app non calcola tasse di legge e non sostituisce lo stipendio ufficiale.""",
	},
	'pl': {
		'title': 'Kalendarz grafiku zmian',
		'short': (
			'Grafiki zmianowe, widżety, porównanie grafików i szacunek wypłaty.'
		),
		'full': """Planuj zmiany dzienne, nocne i rotacyjne na telefonie — dla służby zdrowia, produkcji, ochrony, transportu, handlu i innych prac zmianowych.

Korzystaj z międzynarodowych schematów (2/2, 3/3, 5/2, cykle dzień–noc i inne) lub stwórz własny grafik. Edytuj pojedynczy dzień bez psucia całego cyklu. Prowadź kilka profili, porównuj dwa grafiki i znajduj wspólne wolne.

Trzy widżety Androida pokazują dziś, nadchodzące zmiany i miesiąc. Szacuj zarobki stawką godzinową lub stałą, z niepłatnymi przerwami i dodatkami nocnymi — to szacunek, nie pasek wypłaty. Śledź godziny i statystyki. Lokalne przypomnienia przed kolejną zmianą.

Eksportuj miesiąc do PDF, PNG lub ICS. Lokalna kopia zapasowa i przywracanie na tym urządzeniu. Działa offline. Konto nie jest wymagane. Motyw jasny i ciemny.

W zależności od sklepu i ustawień prywatności mogą pojawiać się reklamy i opcjonalna analityka. Aplikacja nie liczy ustawowych podatków i nie zastępuje oficjalnej wypłaty.""",
	},
	'tr': {
		'title': 'Vardiya Takvimi',
		'short': (
			'Dönüşümlü vardiyalar, widget’lar, karşılaştırma ve ücret tahmini.'
		),
		'full': """Telefonda gündüz, gece ve dönüşümlü vardiyaları planlayın — sağlık, üretim, güvenlik, ulaşım, perakende ve diğer vardiyalı işler için.

Uluslararası döngüler (2/2, 3/3, 5/2, gündüz–gece ve daha fazlası) kullanın veya özel bir program oluşturun. Tüm döngüyü bozmadan tek günü düzenleyin. Birden fazla profil tutun, iki programı karşılaştırın ve ortak izin günlerini bulun.

Üç Android ana ekran widget’ı bugünü, yaklaşan vardiyaları ve ayı gösterir. Saatlik veya sabit ücret, ücretsiz molalar ve gece primleriyle tahmini kazanç hesaplayın — bunlar tahmindir, maaş bordrosu değildir. Çalışma saatlerini ve istatistikleri izleyin. Yerel hatırlatıcılar bir sonraki vardiyadan önce yardımcı olur.

Ayı PDF, PNG veya ICS olarak dışa aktarın. Bu cihazda yerel yedekleme ve geri yükleme. Çevrimdışı çalışır. Hesap gerekmez. Açık ve koyu temalar.

Mağazaya ve gizlilik tercihlerine bağlı olarak reklamlar ve isteğe bağlı analitik görünebilir. Uygulama yasal vergi hesaplamaz ve resmi maaşı değiştirmez.""",
	},
	'id': {
		'title': 'Kalender Shift Kerja',
		'short': (
			'Jadwal shift rotasi, widget, bandingkan jadwal, dan perkiraan gaji.'
		),
		'full': """Rencanakan shift siang, malam, dan rotasi di ponsel — untuk kesehatan, manufaktur, keamanan, transportasi, ritel, dan pekerjaan shift lainnya.

Gunakan pola internasional (2/2, 3/3, 5/2, siklus siang–malam, dan lainnya) atau buat jadwal khusus. Edit satu hari tanpa merusak seluruh siklus. Simpan beberapa profil, bandingkan dua jadwal, dan temukan hari libur bersama.

Tiga widget Android menampilkan hari ini, shift berikutnya, dan bulan. Perkirakan penghasilan dengan tarif per jam atau tetap, istirahat tidak dibayar, dan premi malam — ini perkiraan, bukan slip gaji. Lacak jam kerja dan statistik. Pengingat lokal sebelum shift berikutnya.

Ekspor bulan sebagai PDF, PNG, atau ICS. Cadangan dan pulihkan secara lokal di perangkat ini. Berfungsi offline. Tidak perlu akun. Tema terang dan gelap.

Tergantung toko dan pilihan privasi, iklan serta analitik opsional dapat muncul. Aplikasi tidak menghitung pajak hukum dan tidak menggantikan penggajian resmi.""",
	},
}

# Qualitative keyword targets (not measured volumes).
KEYWORDS: dict[str, dict[str, list[str]]] = {
	'en': {
		'primary': [
			'shift calendar',
			'work schedule',
			'rotating shifts',
			'shift planner',
		],
		'secondary': [
			'night shift',
			'rota calendar',
			'shift widgets',
			'work hours',
			'pay estimate',
		],
	},
	'ru': {
		'primary': [
			'график смен',
			'календарь смен',
			'скользящий график',
			'2 через 2',
		],
		'secondary': [
			'ночные смены',
			'виджет смен',
			'расчёт зарплаты',
			'сравнение графиков',
		],
	},
	'de': {
		'primary': [
			'Schichtkalender',
			'Dienstplan',
			'Wechselschicht',
			'Schichtplan',
		],
		'secondary': [
			'Nachtschicht',
			'Schicht Widget',
			'Lohnschätzung',
			'2/2 Schicht',
		],
	},
	'es': {
		'primary': [
			'calendario de turnos',
			'horario rotativo',
			'planificador de turnos',
			'turnos 2/2',
		],
		'secondary': [
			'turno de noche',
			'widget turnos',
			'estimación de paga',
			'días libres',
		],
	},
	'fr': {
		'primary': [
			'planning de travail',
			'horaires rotatifs',
			'calendrier de garde',
			'cycles 2/2',
		],
		'secondary': [
			'horaires de nuit',
			'widget planning',
			'estimation de paie',
			'jours de repos',
		],
	},
	'pt-BR': {
		'primary': [
			'escala de trabalho',
			'calendário de plantões',
			'escala rotativa',
			'plantão 2/2',
		],
		'secondary': [
			'plantão noturno',
			'widget plantão',
			'estimativa de pagamento',
			'folgas em comum',
		],
	},
	'it': {
		'primary': [
			'calendario turni',
			'turni rotativi',
			'pianificazione turni',
			'turni 2/2',
		],
		'secondary': [
			'turno di notte',
			'widget turni',
			'stima stipendio',
			'giorni liberi',
		],
	},
	'pl': {
		'primary': [
			'grafik zmianowy',
			'kalendarz zmian',
			'grafik rotacyjny',
			'zmiany 2/2',
		],
		'secondary': [
			'zmiana nocna',
			'widżet zmian',
			'szacunek wypłaty',
			'wspólne wolne',
		],
	},
	'tr': {
		'primary': [
			'vardiya takvimi',
			'dönüşümlü vardiya',
			'nöbet çizelgesi',
			'2/2 vardiya',
		],
		'secondary': [
			'gece vardiyası',
			'vardiya widget',
			'ücret tahmini',
			'ortak izin',
		],
	},
	'id': {
		'primary': [
			'kalender shift',
			'jadwal kerja shift',
			'jadwal rotasi',
			'shift 2/2',
		],
		'secondary': [
			'shift malam',
			'widget shift',
			'perkiraan gaji',
			'hari libur bersama',
		],
	},
}
