import type { MessageCatalog } from './ru'

/**
 * French message catalog.
 * Natural shift-work vocabulary (planning, poste de jour/nuit, heures sup.);
 * keys mirror the Russian baseline. Salary copy stays an estimate, not payroll.
 */
export const fr: MessageCatalog = {
	// Tabs
	'tabs.calendar': 'Calendrier',
	'tabs.today': 'Aujourd’hui',
	'tabs.stats': 'Statistiques',
	'tabs.more': 'Plus',

	// Common
	'common.back': 'Retour',
	'common.cancel': 'Annuler',
	'common.save': 'Enregistrer',
	'common.delete': 'Supprimer',
	'common.edit': 'Modifier',
	'common.close': 'Fermer',
	'common.done': 'Terminé',
	'common.yes': 'Oui',
	'common.no': 'Non',
	'common.loading': 'Chargement…',
	'common.error': 'Erreur',
	'common.retry': 'Réessayer',
	'common.continue': 'Continuer',
	'common.next': 'Suivant',
	'common.skip': 'Passer',
	'common.clear': 'Effacer',
	'common.add': 'Ajouter',
	'common.create': 'Créer',
	'common.share': 'Partager',
	'common.today': 'Aujourd’hui',
	'common.version': 'Version {version}',
	'common.ok': 'Compris',
	'common.openSettings': 'Ouvrir les réglages',

	// Language / preferences
	'language.title': 'Langue',
	'language.system': 'Langue du système',
	'language.section': 'Langue de l’application',
	'language.help':
		'La langue de l’interface n’a aucune incidence sur la région des publicités ni sur le consentement.',
	'weekStart.title': 'Premier jour de la semaine',
	'weekStart.locale': 'Selon la région',
	'weekStart.monday': 'Lundi',
	'weekStart.sunday': 'Dimanche',
	'weekStart.help':
		'Ne modifie que l’affichage de la grille. Votre cycle de postes ne se décale pas.',
	'currency.title': 'Devise des estimations',
	'currency.help':
		'Affichage et saisie uniquement. Aucun taux de change n’est appliqué et les montants ne sont pas convertis.',
	'currency.disclaimer':
		'L’estimation des gains n’est ni un calcul de paie ni un document comptable.',

	'currency.changeConfirmTitle': 'Changer de devise ?',
	'currency.changeConfirmBody': 'Les montants ne sont pas convertis. Les mêmes chiffres s’afficheront en {code}.',
	// More menu
	'more.title': 'Plus',
	'more.profiles': 'Mes plannings',
	'more.mySchedule': 'Mon planning',
	'more.compare': 'Comparer les plannings',
	'more.salary': 'Rémunération et gains',
	'more.notifications': 'Notifications',
	'more.backup': 'Sauvegarde',
	'more.learning': 'Guide de prise en main',
	'more.privacy': 'Confidentialité',
	'more.about': 'À propos',
	'more.language': 'Langue et format',

	// Calendar
	'calendar.share': 'Partager',
	'calendar.today': 'Aujourd’hui',
	'calendar.nextShift': 'Prochain poste : {when}',
	'calendar.monthSummary': '{shifts} • {hours} • {daysOff}',
	'calendar.shareTitle': 'Partager le planning',
	'calendar.shareFormat': 'Choisissez un format',
	'calendar.sharePdf': 'PDF',
	'calendar.shareImage': 'Image',
	'calendar.empty': 'Ajoutez un planning pour voir vos postes.',
	'calendar.compareSchedules': 'Comparer deux plannings',

	// Today
	'today.title': 'Aujourd’hui',
	'today.dayOff': 'Aujourd’hui, c’est repos',
	'today.prefix': 'Aujourd’hui : {name}',
	'today.next': 'Prochain poste',
	'today.hours': 'Heures',
	'today.note': 'Note',

	// Stats
	'stats.title': 'Statistiques',
	'stats.period.week': 'Semaine',
	'stats.period.month': 'Mois',
	'stats.period.quarter': 'Trimestre',
	'stats.period.year': 'Année',
	'stats.workDays': 'Jours travaillés',
	'stats.daysOff': 'Jours de repos',
	'stats.hours': 'Heures',
	'stats.nightShifts': 'Postes de nuit',
	'stats.overtime': 'Heures supplémentaires',
	'stats.extraShifts': 'Postes supplémentaires',
	'stats.empty': 'Aucune donnée pour cette période.',

	// Profiles
	'profiles.title': 'Mes plannings',
	'profiles.add': 'Ajouter un planning',
	'profiles.rename': 'Renommer',
	'profiles.delete': 'Supprimer le planning',
	'profiles.deleteConfirmTitle': 'Supprimer le planning ?',
	'profiles.deleteConfirmBody':
		'Le planning et ses modifications de jours seront supprimés de cet appareil.',
	'profiles.active': 'Actif',
	'profiles.empty': 'Pour l’instant, vous n’avez qu’un planning principal.',
	'profiles.namePlaceholder': 'Nom du planning',
	'profiles.limit': 'Vous avez atteint le nombre maximal de plannings.',

	// My schedule
	'mySchedule.title': 'Mon planning',
	'mySchedule.cycle': 'Cycle',
	'mySchedule.startDate': 'Début du cycle',
	'mySchedule.editCycle': 'Modifier le cycle',
	'mySchedule.rebuild': 'Reconstruire',

	// Edit day
	'editDay.title': 'Jour',
	'editDay.type': 'Type de jour',
	'editDay.note': 'Note',
	'editDay.notePlaceholder': 'Facultatif',
	'editDay.save': 'Enregistrer le jour',
	'editDay.clearOverride': 'Revenir au cycle',
	'editDay.overtime': 'Heures sup. (min)',
	'editDay.customName': 'Nom',
	'editDay.times': 'Horaires',
	'editDay.break': 'Pause (min)',

	// Override types
	'override.work': 'Jour travaillé',
	'override.off': 'Repos',
	'override.vacation': 'Congés',
	'override.sick': 'Arrêt maladie',
	'override.dayOff': 'Récupération',
	'override.extraShift': 'Poste supplémentaire',
	'override.overtime': 'Heures supplémentaires',
	'override.custom': 'Jour personnalisé',

	// Shift kinds / defaults (display only; IDs stay language-neutral)
	'shift.day': 'Jour',
	'shift.night': 'Nuit',
	'shift.off': 'Repos',
	'shift.dayShort': 'J',
	'shift.nightShort': 'N',
	'shift.offShort': 'R',
	'shift.dayTitle': 'Poste de jour',
	'shift.nightTitle': 'Poste de nuit',
	'shift.evening': 'Soir',
	'shift.morning': 'Matin',
	'shift.custom': 'Poste personnalisé',

	// Presets
	'preset.custom': 'Cycle personnalisé',
	'preset.howYouWork': 'Comment travaillez-vous ?',
	'preset.choose':
		'Choisissez votre planning. Vous pourrez le modifier à tout moment.',

	// Onboarding
	'onboarding.profileName.title': 'Nom du planning',
	'onboarding.profileName.help': 'Par exemple : « Moi » ou « Conjoint ».',
	'onboarding.profileName.placeholder': 'Moi',
	'onboarding.startDate.title': 'Début du cycle',
	'onboarding.startDate.help':
		'Choisissez le jour qui correspond à la première étape du cycle sélectionné.',
	'onboarding.startDate.hint':
		'Pour {cycle}, choisissez le jour qui correspond à « {first} ».',
	'onboarding.startDate.hint22':
		'Pour {cycle}, choisissez le premier jour de votre premier poste de jour.',
	'onboarding.startDate.change': 'Modifier la date',
	'onboarding.confirm.title': 'Confirmation',
	'onboarding.confirm.schedule': 'Votre planning',
	'onboarding.confirm.start': 'Début du cycle : {date}',
	'onboarding.confirm.create': 'Créer le calendrier',
	'onboarding.done.title': 'Terminé',
	'onboarding.done.body':
		'Retrouvez les autres fonctions à tout moment dans « Plus » → « Guide de prise en main ».',
	'onboarding.custom.title': 'Cycle personnalisé',
	'onboarding.custom.add': 'Ajouter une étape',
	'onboarding.custom.editor': 'Poste',
	'onboarding.cycleItem.title': 'Étape du cycle',

	// Cycle item editor
	'onboarding.cycleItem.missing': 'This shift was already removed.',
	'onboarding.cycleItem.back': 'Back',
	'onboarding.cycleItem.step': 'Shift {index}',
	'onboarding.cycleItem.noHours': 'No working hours',
	'onboarding.cycleItem.replaceWith': 'Remplacer par',
	'onboarding.cycleItem.day': 'Day',
	'onboarding.cycleItem.night': 'Night',
	'onboarding.cycleItem.off': 'Day off',
	'onboarding.cycleItem.custom': 'Custom shift',
	'onboarding.cycleItem.editParams': 'Edit details',
	'onboarding.cycleItem.delete': 'Remove step',

	// Salary
	'salary.title': 'Rémunération et gains',
	'salary.settings': 'Réglages de rémunération',
	'salary.estimate': 'Gains estimés',
	'salary.enabled': 'Afficher l’estimation',
	'salary.mode.hourly': 'Au taux horaire',
	'salary.mode.shift': 'Par poste',
	'salary.hourlyRate': 'Taux horaire',
	'salary.shiftRate': 'Tarif par poste',
	'salary.nightBonus': 'Majoration de nuit',
	'salary.nightBonusPercent': 'Pourcentage de majoration de nuit',
	'salary.overtime': 'Heures supplémentaires',
	'salary.overtimeMultiplier': 'Coefficient des heures sup.',
	'salary.overtimeHourly': 'Taux horaire des heures sup.',
	'salary.extraShiftMultiplier': 'Coefficient des postes supplémentaires',
	'salary.regular': 'Postes habituels',
	'salary.night': 'Majorations de nuit',
	'salary.overtimePay': 'Heures supplémentaires',
	'salary.extra': 'Postes supplémentaires',
	'salary.total': 'Total (estimation)',
	'salary.empty':
		'Activez la rémunération dans les réglages pour voir une estimation.',
	'salary.save': 'Enregistrer les réglages',

	// Money validation
	'money.error.empty': 'Saisissez un montant.',
	'money.error.invalid': 'Montant invalide.',
	'money.error.negative': 'Le montant ne peut pas être négatif.',
	'money.error.tooLarge': 'Le montant est trop élevé.',
	'money.error.percent': 'Saisissez un pourcentage.',
	'money.error.multiplier': 'Le coefficient doit être compris entre 1 et 5.',

	// Notifications
	'notifications.title': 'Notifications',
	'notifications.enable': 'Rappels de postes',
	'notifications.offsets': 'Délai du rappel',
	'notifications.offset.24h': '24 heures avant',
	'notifications.offset.12h': '12 heures avant',
	'notifications.offset.2h': '2 heures avant',
	'notifications.offset.1h': '1 heure avant',
	'notifications.permission': 'Autorisation de notification',
	'notifications.permissionDenied':
		'Autorisez les notifications dans les réglages du système.',
	'notifications.channelName': 'Rappels de postes',
	'notifications.channelDesc': 'Rappels locaux avant le début de votre poste.',
	'notifications.reminderTitle': 'Poste {when}',
	'notifications.reminderBody': '{shift} · début à {time}',
	'notifications.upcoming': 'À venir',
	'notifications.empty': 'Aucun poste à venir pour lequel envoyer un rappel.',
	'notifications.save': 'Enregistrer',

	// Backup
	'backup.title': 'Sauvegarde',
	'backup.export': 'Exporter',
	'backup.import': 'Importer',
	'backup.exportDone': 'Sauvegarde enregistrée.',
	'backup.importDone': 'Données restaurées.',
	'backup.importConfirmTitle': 'Remplacer les données locales ?',
	'backup.importConfirmBody':
		'Les plannings et réglages actuels de cet appareil seront remplacés par les données du fichier.',
	'backup.error': 'L’opération sur la sauvegarde a échoué.',
	'backup.help':
		'Le fichier de sauvegarde est indépendant de la langue de l’interface et peut être transféré d’un appareil à l’autre.',

	// Learning / about
	'learning.title': 'Guide de prise en main',

	// Learning tutorial body
	'learning.lead': 'A short guide to the main features. Open it anytime — your schedule data is never changed from here.',
	'learning.pathLabel': 'Path: {path}',
	'learning.section.your_schedule.title': 'Votre planning',
	'learning.section.your_schedule.p1': 'Pick a ready-made schedule or create your own shift cycle. Set a start date — the app calculates the calendar forward and back automatically.',
	'learning.section.your_schedule.p2': 'The cycle repeats forever: you do not need to enter each month by hand.',
	'learning.section.your_schedule.b1': 'Presets: 2/2, 3/3, 5/2, Day → Night → 48',
	'learning.section.your_schedule.b2': 'Or a custom cycle for your job',
	'learning.section.calendar.title': 'Calendrier',
	'learning.section.calendar.p1': 'Each day shows the shift type: D — day, N — night, O — day off.',
	'learning.section.calendar.p2': 'Tap a day to see the shift, working hours and duration.',
	'learning.section.calendar.b1': 'Arrows change the month; Today jumps to the current date',
	'learning.section.calendar.b2': 'Below the grid: day card, next shift and month totals',
	'learning.section.edit_day.title': 'Modifier un jour',
	'learning.section.edit_day.p1': 'Changing one day does not shift the main cycle.',
	'learning.section.edit_day.p2': '“Reset to schedule” removes the manual change and shows the cycle shift again.',
	'learning.section.edit_day.b1': 'Day, night, day off',
	'learning.section.edit_day.b2': 'Vacation, sick leave, time off',
	'learning.section.edit_day.b3': 'Extra shift, overtime, other',
	'learning.section.edit_day.b4': 'You can add a note',
	'learning.section.family_schedules.title': 'Plannings familiaux',
	'learning.section.family_schedules.p1': 'Add a partner’s schedule, a relative, or a second job. Each schedule is stored separately with its own cycle and overrides.',
	'learning.section.family_schedules.p2': 'Plusieurs plannings dans cette appli sur cet appareil. Pas de synchronisation avec d’autres téléphones.',
	'learning.section.family_schedules.b1': 'Example names: Me, Marina, Side job',
	'learning.section.combined_calendar.title': 'Calendrier partagé',
	'learning.section.combined_calendar.p1': 'Compare two schedules on one calendar and quickly find days when you are both free.',
	'learning.section.combined_calendar.p2': 'Ajoutez d\'abord un second planning. Puis ouvrez le mode partagé dans le calendrier.',
	'learning.section.combined_calendar.p3': 'One date shows both shifts, a profile legend and shared days off. Manual day changes including vacation and extra shifts are included.',
	'learning.section.share_schedule.title': 'Partager le planning',
	'learning.section.share_schedule.p1': 'Open the month you need and tap Share. The app builds a PDF you can save or send with another app.',
	'learning.section.share_schedule.p2': 'Le mois sélectionné est exporté — pas forcément le mois en cours. Les modifications manuelles sont incluses.',
	'learning.section.share_schedule.p3': 'You can share another profile’s schedule. In Combined mode the PDF includes both schedules and shared days off.',
	'learning.section.today.title': 'Aujourd\'hui',
	'learning.section.today.p1': 'Today shows the current shift, time left until start or end, the next shift and tomorrow.',
	'learning.section.today.p2': 'From here you can edit today or open it in the calendar.',
	'learning.section.statistics.title': 'Statistiques',
	'learning.section.statistics.p1': 'Pick a period and see how many shifts and hours you have accumulated.',
	'learning.section.statistics.b1': 'Periods: 7 days, 30 days, 90 days, month, year, all',
	'learning.section.statistics.b2': 'Counts shifts, hours, day and night work, days off',
	'learning.section.statistics.b3': 'Separate: vacation, sick leave, extra shifts, overtime',
	'learning.section.salary.title': 'Estimation de paie',
	'learning.section.salary.p1': 'Enter an hourly or per-shift rate, night premium, overtime and extra-shift pay.',
	'learning.section.salary.p2': 'Le calcul est indicatif et n\'est pas un bulletin de paie employeur.',
	'learning.section.salary.p3': 'The app does not calculate vacation pay, sick pay or taxes.',
	'learning.section.notifications.title': 'Notifications',
	'learning.section.notifications.p1': 'Choose when to be reminded about a shift — up to two reminders.',
	'learning.section.notifications.p2': 'Reminders follow the primary schedule. Android must allow notifications for them to fire.',
	'learning.section.backup.title': 'Sauvegarde',
	'learning.section.backup.p1': 'Create a backup before changing phones or making major edits.',
	'learning.section.backup.p2': 'Schedules, manual changes, pay settings and notification settings are saved.',
	'learning.section.backup.p3': 'Restore replaces current data with the backup contents.',
	'learning.route.calendar': 'Calendrier',
	'learning.route.pickDay': 'Pick a day',
	'learning.route.editDay': 'Edit day',
	'learning.route.more': 'Plus',
	'learning.route.mySchedules': 'My schedules',
	'learning.route.addSchedule': 'Add schedule',
	'learning.route.moreMySchedules': 'More → My schedules',
	'learning.route.calendarCombined': 'Calendar → Combined',
	'learning.route.targetMonth': 'Target month',
	'learning.route.share': 'Share',
	'learning.route.pdf': 'PDF',
	'learning.route.today': 'Aujourd\'hui',
	'learning.route.statistics': 'Statistics',
	'learning.route.salary': 'Pay & salary',
	'learning.route.notifications': 'Notifications',
	'learning.route.backup': 'Backup',
	'about.title': 'À propos',
	'about.name': 'Mon calendrier de postes',
	'about.tagline': 'Un calendrier pour le travail posté.',
	'about.developer': 'Développeur',
	'about.privacy': 'Politique de confidentialité',
	'about.store': 'Page de l’application',

	// Privacy (folded from privacy/strings.ts)
	'privacy.settingsTitle': 'Confidentialité',
	'privacy.consentTitle': 'Publicité et statistiques',
	'privacy.consentBody':
		'Le calendrier de postes fonctionne hors ligne et sans compte. L’application est gratuite. Les statistiques AppMetrica s’activent séparément, uniquement si vous le souhaitez.',
	'privacy.monetizationNotice':
		'L’application est gratuite grâce aux publicités qu’elle affiche.',
	'privacy.adsLabel': 'Personnalisation des publicités (Yandex)',
	'privacy.adsHelp':
		'Autorise le traitement des données pour des publicités plus pertinentes là où le consentement est requis. Refuser la personnalisation ne signifie pas toujours l’absence de toute publicité : cela dépend de la politique régionale et des capacités du SDK.',
	'privacy.analyticsLabel': 'Statistiques de l’application (AppMetrica)',
	'privacy.analyticsHelp':
		'Événements techniques sur l’utilisation des fonctions. La rémunération, les notes, les noms de plannings et votre planning exact ne sont pas envoyés.',
	'privacy.acceptAll': 'Autoriser les deux',
	'privacy.declineOptional': 'Refuser le facultatif',
	'privacy.continueWithAds': 'Continuer',
	'privacy.saveChoices': 'Enregistrer mon choix',
	'privacy.policy': 'Politique de confidentialité',
	'privacy.changeConsent': 'Modifier mon choix',
	'privacy.withdrawOptional': 'Retirer le traitement facultatif',
	'privacy.contact': 'Demande d’accès / de suppression des données',
	'privacy.clearLocalData': 'Effacer les données locales de l’application',
	'privacy.clearConfirmTitle': 'Effacer les données locales ?',
	'privacy.clearConfirmBody':
		'Seront supprimés de cet appareil : plannings, profils, réglages de rémunération, notifications et choix de consentement enregistré. Les PDF/sauvegardes déjà exportés et les données sur les serveurs Yandex ne sont pas supprimés par cette action.',
	'privacy.clearConfirmAction': 'Effacer',
	'privacy.persistError':
		'Impossible d’enregistrer votre choix. Veuillez réessayer.',
	'privacy.vendorNote':
		'Désactiver les statistiques de l’application ne garantit pas l’absence totale de télémétrie dans le SDK publicitaire de Yandex.',
	'privacy.essentialWorks':
		'Les fonctions principales du calendrier restent disponibles sans les statistiques de l’application.',

	// PDF
	'pdf.title': 'Planning de postes',
	'pdf.legend': 'Légende',
	'pdf.legend.day': 'Jour',
	'pdf.legend.night': 'Nuit',
	'pdf.legend.off': 'Repos',
	'pdf.legend.override': 'Modification du jour',
	'pdf.stats': 'Récapitulatif',
	'pdf.salary': 'Gains estimés',
	'pdf.footerDownload': 'Télécharger l’application',
	'pdf.shareSubject': 'Mon planning de postes',

	// PDF summary semantics
	'pdf.summary.workShifts': 'Shifts',
	'pdf.summary.workHours': 'Heures de travail',
	'pdf.summary.offDays': 'Jours de repos',
	'pdf.summary.vacation': 'Congés',
	'pdf.summary.sick': 'Arrêt maladie',
	'pdf.summary.dayOff': 'Repos',
	'pdf.summary.extraShifts': 'Shifts supplémentaires',
	'pdf.summary.overtime': 'Heures supplémentaires',
	'pdf.commonOff': 'Jours de repos communs : {count}',
	'pdf.combinedHint': 'Dans chaque case : première ligne — {primary}, seconde — {secondary}.',

	// Counts / plurals (templates with {count})
	'count.shifts.one': '{count} poste',
	'count.shifts.few': '{count} postes',
	'count.shifts.many': '{count} postes',
	'count.shifts.other': '{count} postes',
	'count.hours.one': '{count} h',
	'count.hours.few': '{count} h',
	'count.hours.many': '{count} h',
	'count.hours.other': '{count} h',
	'count.daysOff.one': '{count} jour de repos',
	'count.daysOff.few': '{count} jours de repos',
	'count.daysOff.many': '{count} jours de repos',
	'count.daysOff.other': '{count} jours de repos',

	// A11y
	'a11y.previousMonth': 'Mois précédent',
	'a11y.nextMonth': 'Mois suivant',
	'a11y.profileSwitcher': 'Sélecteur de planning',
	'a11y.openDay': 'Ouvrir le jour {date}',

	// ---------------------------------------------------------------
	// Screen wiring — copy used directly by UI screens and components
	// ---------------------------------------------------------------

	// Shared helpers
	'common.tomorrow': 'Demain',
	'common.saving': 'Enregistrement…',
	'common.wait': 'Veuillez patienter…',
	'common.reset': 'Réinitialiser',
	'common.createScheduleFirst': 'Créez d’abord un planning',
	'duration.hours': '{hours} h',
	'duration.minutes': '{minutes} min',
	'duration.hoursMinutes': '{hours} h {minutes} min',
	'count.days.one': '{count} jour',
	'count.days.few': '{count} jours',
	'count.days.many': '{count} jours',
	'count.days.other': '{count} jours',

	// Calendar extras
	'calendar.noWorkShifts': 'Aucun poste travaillé dans le cycle actuel',
	'calendar.shareHintTitle': 'Partagez votre planning',
	'calendar.shareHintBody':
		'Ouvrez le mois voulu et touchez « Partager » pour enregistrer ou envoyer un PDF.',
	'calendar.shareUnavailable': 'Impossible d’ouvrir le menu de partage',
	'calendar.pdfFailed': 'Impossible de créer le PDF',
	'calendar.creatingPdf': 'Création du PDF…',
	'calendar.backToToday': 'Revenir au mois en cours',
	'calendar.sharePdfA11y': 'Partager le planning en PDF',
	'calendar.scheduleOf': 'Planning : {name}',
	'calendar.combined': 'Commun',
	'calendar.combinedA11y': 'Calendrier commun',
	'calendar.commonDaysOff': 'Jours de repos communs : {count}',

	// Day details
	'day.edit': 'Modifier le jour',
	'day.restore': 'Revenir au planning',
	'day.worked': '{duration} travaillées',
	'day.breakLine': 'Pause : {duration}',
	'day.overtimeLine': 'Heures supplémentaires : {duration}',
	'day.overridden': 'Modifié manuellement',
	'day.overriddenA11y': 'modifié manuellement',

	// Short codes for one-day override types (calendar cells)
	'override.vacationShort': 'CP',
	'override.sickShort': 'MAL',
	'override.dayOffShort': 'REC',
	'override.extraShiftShort': 'PS',
	'override.overtimeShort': 'HS',
	'override.customShort': 'PE',

	// Today extras
	'today.createSchedule': 'Créer un planning',
	'today.openCalendar': 'Ouvrir dans le calendrier',
	'today.editToday': 'Modifier aujourd’hui',
	'today.vacation': 'Aujourd’hui : congés',
	'today.sick': 'Aujourd’hui : arrêt maladie',
	'today.leave': 'Aujourd’hui : récupération',
	'today.extraShift': 'Aujourd’hui : poste supplémentaire',
	'today.completed': 'Le poste d’aujourd’hui est terminé',
	'today.now': 'En ce moment : {name}',
	'today.countdownStart': 'Début dans : {duration}',
	'today.countdownEnd': 'Fin dans : {duration}',

	// Stats extras
	'stats.period.days7': '7 jours',
	'stats.period.days30': '30 jours',
	'stats.period.days90': '90 jours',
	'stats.period.all': 'Tout',
	'stats.forPeriod': 'Sur la période',
	'stats.dayShifts': 'Postes de jour',
	'stats.otherShifts': 'Autres',
	'stats.estimatedEarnings': 'Gains estimés',
	'stats.setupSalary': 'Configurer l’estimation de paie',
	'stats.salaryPrimaryOnly':
		'L’estimation de paie est disponible pour le planning principal',
	'stats.openCalendar': 'Ouvrir le calendrier',

	// About extras
	'about.description':
		'Calendrier de planning pour le travail posté. Les données principales du planning sont stockées sur cet appareil. Des SDK tiers sont utilisés pour les statistiques et la publicité — voir les détails dans la politique de confidentialité.',
	'about.openDeveloperSite': 'Ouvrir le site du développeur',
	'about.openPrivacy': 'Ouvrir la politique de confidentialité',
	'about.writeDeveloper': 'Écrire au développeur',
	'about.otherApps': 'Nos autres applications',

	// Profiles extras
	'profiles.deleteTitle': 'Supprimer le planning « {name} » ?',
	'profiles.deleteBody':
		'Les postes et les modifications de jours de ce planning seront supprimés.',
	'profiles.primary': 'Principal',
	'profiles.todayLine': 'Aujourd’hui : {short} · {name}',
	'profiles.renameTitle': 'Nom du planning',
	'profiles.fieldName': 'Nom',

	// My schedule extras
	'mySchedule.schedule': 'Planning',
	'mySchedule.type': 'Type',
	'mySchedule.customType': 'Planning personnalisé',
	'mySchedule.resetPrimary': 'Réinitialiser le planning principal',
	'mySchedule.resetTitle': 'Réinitialiser le planning principal ?',
	'mySchedule.resetBody':
		'Le planning principal sera supprimé. Vous pourrez le recréer.',
	'mySchedule.resetHint':
		'Pour réinitialiser le planning principal, supprimez d’abord les autres dans « Mes plannings ».',

	// Notifications extras
	'notifications.lead':
		'Les rappels concernent le planning principal : {name}',
	'notifications.permissionGranted': 'Les notifications sont activées',
	'notifications.permissionPending':
		'L’autorisation sera demandée lors de l’activation des rappels.',
	'notifications.when': 'Quand rappeler',
	'notifications.maxTwo': 'Vous pouvez choisir jusqu’à deux délais.',
	'notifications.custom': 'Personnalisé',
	'notifications.customAmount': 'Nombre',
	'notifications.unit.minutes': 'minutes',
	'notifications.unit.hours': 'heures',
	'notifications.errorCustomRange':
		'Délai personnalisé : de 15 minutes à 7 jours.',
	'notifications.errorNone': 'Choisissez au moins un rappel.',
	'notifications.errorSave':
		'Impossible d’enregistrer les réglages de notifications.',
	'notifications.reminderLine': 'Rappel : {when}',
	'notifications.reminderPast':
		'Le rappel de ce poste est déjà passé.',
	'notifications.noUpcoming': 'Aucun poste de travail à venir',
	'notifications.captionEnabled': 'Les rappels de postes sont activés',
	'notifications.captionOne': 'Rappel {offset} avant le poste activé',
	'notifications.captionTwo':
		'Rappels {first} et {second} avant le poste activés',

	// Backup extras
	'backup.lead':
		'Enregistrez vos plannings, votre paie et vos notifications dans un fichier JSON sur cet appareil, ou restaurez-les depuis une sauvegarde précédente. Aucun cloud n’est utilisé.',
	'backup.createSection': 'Création',
	'backup.createHelp':
		'Vous pouvez enregistrer le fichier via le menu Partager du système.',
	'backup.create': 'Créer une sauvegarde',
	'backup.restoreSection': 'Restauration',
	'backup.restoreHelp':
		'Choisissez un fichier JSON. Les données actuelles ne sont remplacées qu’après confirmation.',
	'backup.restoreFromFile': 'Restaurer depuis un fichier',
	'backup.previewSection': 'Vérification du fichier',
	'backup.previewFrom': 'Sauvegarde du {date}',
	'backup.previewProfiles': 'Plannings : {count}',
	'backup.previewPrimary': 'Principal : {name}',
	'backup.previewSalary': 'Paie : {value}',
	'backup.previewNotifications': 'Notifications : {value}',
	'backup.valueConfigured': 'configurée',
	'backup.valueNotConfigured': 'non configurée',
	'backup.valueOn': 'activées',
	'backup.valueOff': 'désactivées',
	'backup.replaceWarning': 'Les données actuelles seront remplacées.',
	'backup.restore': 'Restaurer',
	'backup.restoring': 'Restauration…',
	'backup.createFirst': 'Créez d’abord au moins un planning.',
	'backup.fileReady': 'Fichier prêt : {fileName}',
	'backup.createFailed': 'Impossible de créer la sauvegarde.',
	'backup.restoredStatus': 'Données restaurées depuis la sauvegarde.',
	'backup.restoreConfirmTitle': 'Restaurer les données ?',
	'backup.restoreConfirmBody':
		'Les données actuelles seront remplacées. Cette action est irréversible.',
	'backup.error.not_backup':
		'Ce fichier n’est pas une sauvegarde de l’application',
	'backup.error.unsupported_version':
		'Cette version de sauvegarde n’est pas prise en charge',
	'backup.error.corrupt': 'Le fichier est endommagé',
	'backup.error.restore_failed': 'Impossible de restaurer les données',

	// Salary extras
	'salary.owner': 'Planning : {name}',
	'salary.intro':
		'Indiquez votre mode de rémunération. L’estimation est indicative et dépend des données que vous saisissez.',
	'salary.primaryOnly':
		'L’estimation de paie n’est calculée que pour le planning principal.',
	'salary.estimated': 'Estimé',
	'salary.basePay': 'Rémunération de base',
	'salary.disclaimerPayslip':
		'L’estimation est indicative et ne remplace pas la fiche de paie de l’employeur.',
	'salary.disclaimerExclusions':
		'Les congés payés, indemnités maladie, impôts et autres versements ne sont pas pris en compte.',
	'salary.disclaimerLeave':
		'Les congés et arrêts maladie ne sont pas inclus.',
	'salary.disableTitle': 'Désactiver l’estimation ?',
	'salary.disableBody':
		'Votre taux est conservé, mais les gains estimés sont masqués.',
	'salary.disableAction': 'Désactiver',
	'salary.resetTitle': 'Réinitialiser les réglages de paie ?',
	'salary.resetBody':
		'Le taux et les majorations seront supprimés. Le planning des postes ne change pas.',
	'salary.method': 'Mode de rémunération',
	'salary.overtimeEnabled': 'Paiement des heures supplémentaires',
	'salary.extraSection': 'Poste supplémentaire',
	'salary.disable': 'Désactiver l’estimation de paie',
	'salary.reset': 'Réinitialiser les réglages de paie',
	'salary.preview.hourly': 'À {rate}/h, un poste de 12 h ≈ {amount}',
	'salary.preview.hourlyNight': 'Poste de nuit de 12 h ≈ {amount}',
	'salary.preview.shift': 'Poste ≈ {amount}',
	'salary.preview.shiftNight': 'Poste de nuit ≈ {amount}',
	'money.error.rateZero': 'Indiquez un taux supérieur à zéro.',
	'money.error.percentInvalid': 'Pourcentage invalide.',
	'money.error.percentTooLarge': 'Le pourcentage est trop élevé.',
	'money.error.multiplierInvalid': 'Coefficient invalide.',

	// Edit day extras
	'editDay.scheduleLine': 'Selon le planning : {title}',
	'editDay.kind.base': 'Conserver selon le planning',
	'editDay.kind.extraShift': 'Poste supplémentaire',
	'editDay.kind.custom': 'Autre',
	'editDay.startTime': 'Heure de début',
	'editDay.endTime': 'Heure de fin',
	'editDay.overtimeHours': 'Heures supplémentaires (heures)',
	'editDay.overtimeMinutes': 'Heures supplémentaires (minutes)',
	'editDay.customNamePlaceholder': 'Remplacement',
	'editDay.customShort': 'Abréviation',
	'editDay.customShortPlaceholder': 'RM',
	'editDay.nonWork': 'Non travaillé',
	'editDay.error.date': 'Date invalide.',
	'editDay.error.noteLength': 'La note ne doit pas dépasser {max} caractères.',
	'editDay.error.overtimeRequired': 'Indiquez la durée des heures supplémentaires.',
	'editDay.error.overtimeMax': 'Les heures supplémentaires ne peuvent pas dépasser 24 heures.',
	'editDay.error.nameRequired': 'Indiquez un nom.',
	'editDay.error.nameLength': 'Le nom ne doit pas dépasser {max} caractères.',
	'editDay.error.shortRequired': 'Indiquez une abréviation.',
	'editDay.error.shortLength':
		'L’abréviation doit comporter de {min} à {max} caractères.',
	'editDay.error.timesRequired': 'Indiquez l’heure de début et de fin.',
	'editDay.error.breakInvalid': 'La pause doit être un nombre entier de minutes.',

	// Onboarding extras
	'onboarding.profileName.question': 'Pour qui est ce planning ?',
	'onboarding.profileName.examples':
		'Par exemple : Conjoint, Extra, Second emploi.',
	'onboarding.profileName.fieldLabel': 'Nom',
	'onboarding.profileName.examplePlaceholder': 'Conjoint',
	'onboarding.startDate.question': 'Quand commence votre cycle ?',
	'onboarding.startDate.hintDayNight':
		'Pour le planning {cycle}, indiquez le premier jour du poste de jour.',
	'onboarding.startDate.firstElement': 'le premier élément',
	'onboarding.combinedHint.title': 'Comparez vos plannings',
	'onboarding.combinedHint.body':
		'Ouvrez « Calendrier » → « Commun » pour voir les postes côte à côte et trouver des jours de repos communs.',
	'onboarding.nav.newSchedule': 'Nouveau planning',

	// Custom cycle builder
	'custom.title': 'Créez votre cycle',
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
'preset.customCard': 'Planning personnalisé',
	'preset.customCardBody': 'Composez vous-même votre suite de postes.',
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
	'preset.search': 'Rechercher un rythme',
	'preset.searchPlaceholder': 'Nom, alias ou schéma…',
	'preset.category.all': 'Tous',
	'preset.category.popular': 'Populaires',
	'preset.category.fixed': 'Cycles fixes',
	'preset.category.rotating': 'Rotation jour/nuit',
	'preset.category.extended': 'Gardes longues',
	'preset.category.weekly': 'Hebdomadaires',
	'preset.cycleLength': 'Cycle de {count} jours',
	'preset.typicalHours': 'Poste typique ~{hours} h',
	'onboarding.cyclePosition.title': 'Quel jour du cycle est votre date de début ?',
	'onboarding.cyclePosition.help': 'Touchez le jour du schéma qui correspond à votre date de début.',
	'onboarding.cyclePosition.day': 'Jour {index} : {label}',
	'shift.afternoon': 'Après-midi',
	'shift.afternoonShort': 'A',
	'shift.afternoonTitle': 'Poste d’après-midi',
	'shift.morningShort': 'M',
	'shift.morningTitle': 'Poste du matin',
	'shift.duty24': 'Garde 24 h',
	'shift.duty24Short': '24',
	'shift.duty24Title': 'Garde de 24 heures',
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
	'widget.setupRequired': 'Ouvrez l’application pour configurer votre planning',
	'widget.openApp': 'Ouvrir l’app',
	'widget.expired': 'Ouvrez l’application pour actualiser le widget',
	'widget.tomorrow': 'Demain',
	'widget.today': 'Aujourd’hui',
	'widget.noProfile': 'Aucun profil',
	'widget.profileDeleted': 'Profil supprimé — choisissez-en un autre dans les réglages du widget',
	'widget.picker.small': 'Vacation — Aujourd’hui',
	'widget.picker.compact': 'Vacation — À venir',
	'widget.picker.monthly': 'Vacation — Mois',
	// End Phase 5.2 Android widgets

	// Phase 5.3 compare schedules
	'compare.title': 'Comparer les plannings',
	'compare.scheduleDayDisclaimer':
		'Comparaison par jours civils du planning — pas par minutes de temps libre. Les postes de nuit ou prolongés peuvent chevaucher deux jours.',
	'compare.needTwoProfiles':
		'Il faut deux plannings pour comparer. Créez un autre profil — inutile de ressaisir le même cycle.',
	'compare.createProfile': 'Créer un planning',
	'compare.openProfiles': 'Mes plannings',
	'compare.profileA': 'Premier planning',
	'compare.profileB': 'Deuxième planning',
	'compare.selectProfileA': 'Choisir le premier planning : {name}',
	'compare.selectProfileB': 'Choisir le deuxième planning : {name}',
	'compare.swap': 'Inverser',
	'compare.pickTwo': 'Choisissez deux plannings différents.',
	'compare.prevMonth': 'Mois précédent',
	'compare.nextMonth': 'Mois suivant',
	'compare.today': 'Revenir à ce mois',
	'compare.legend': 'La cellule affiche {a} / {b} (abréviations)',
	'compare.legendCommonOff':
		'Surlignage vert — jour de repos planifié commun (pas un arrêt maladie).',
	'compare.statsTitle': 'Ce mois-ci',
	'compare.stats.commonOff': 'Jours de repos planifiés communs : {count}',
	'compare.stats.bothWork': 'Les deux travaillent : {count}',
	'compare.stats.onlyFirst': 'Seul {name} travaille : {count}',
	'compare.stats.onlySecond': 'Seul {name} travaille : {count}',
	'compare.stats.nextCommonOff': 'Prochain jour de repos commun : {date}',
	'compare.stats.nextCommonOffNone':
		'Aucun jour de repos commun dans les {days} prochains jours',
	'compare.stats.nextBlock':
		'Prochain bloc de repos communs : {start}–{end} ({count} jours)',
	'compare.dayTitle': 'Jour {date}',
	'compare.category.bothOff': 'Jour de repos planifié commun',
	'compare.category.bothWork': 'Les deux travaillent',
	'compare.category.onlyFirst': 'Seul le premier planning travaille',
	'compare.category.onlySecond': 'Seul le deuxième planning travaille',
	'compare.category.mixed':
		'Statuts non travaillés différents (ex. maladie et repos)',
	'compare.overnight': 'Le poste chevauche minuit',
	'compare.override': 'Modification manuelle : {type}',
	'compare.vacation': 'Congés',
	'compare.sick': 'Arrêt maladie (non compté comme repos commun)',
	// End Phase 5.3 compare schedules

	// End Phase 5.1 international templates

}
