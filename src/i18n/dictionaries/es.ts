import type { MessageCatalog } from './ru'

/**
 * Spanish message catalog.
 * Neutral Spanish for shift workers (turnos rotativos, horas extra);
 * keys mirror the Russian baseline. Salary copy stays an estimate, not payroll.
 */
export const es: MessageCatalog = {
	// Tabs
	'tabs.calendar': 'Calendario',
	'tabs.today': 'Hoy',
	'tabs.stats': 'Estadísticas',
	'tabs.more': 'Más',

	// Common
	'common.back': 'Atrás',
	'common.cancel': 'Cancelar',
	'common.save': 'Guardar',
	'common.delete': 'Eliminar',
	'common.edit': 'Editar',
	'common.close': 'Cerrar',
	'common.done': 'Listo',
	'common.yes': 'Sí',
	'common.no': 'No',
	'common.loading': 'Cargando…',
	'common.error': 'Error',
	'common.retry': 'Reintentar',
	'common.continue': 'Continuar',
	'common.next': 'Siguiente',
	'common.skip': 'Omitir',
	'common.clear': 'Borrar',
	'common.add': 'Añadir',
	'common.create': 'Crear',
	'common.share': 'Compartir',
	'common.today': 'Hoy',
	'common.version': 'Versión {version}',
	'common.ok': 'Entendido',
	'common.openSettings': 'Abrir ajustes',

	// Language / preferences
	'language.title': 'Idioma',
	'language.system': 'Predeterminado del sistema',
	'language.section': 'Idioma de la app',
	'language.help':
		'El idioma de la interfaz no afecta a la región de los anuncios ni al consentimiento.',
	'weekStart.title': 'Primer día de la semana',
	'weekStart.locale': 'Según la región',
	'weekStart.monday': 'Lunes',
	'weekStart.sunday': 'Domingo',
	'weekStart.help':
		'Solo cambia cómo se muestra la cuadrícula. El ciclo de turnos no se desplaza.',
	'currency.title': 'Moneda de las estimaciones',
	'currency.help':
		'Solo para mostrar e introducir importes. No se aplican tipos de cambio ni se convierten cantidades.',
	'currency.disclaimer':
		'La estimación de ingresos no es un cálculo de nómina ni un documento contable.',

	'currency.changeConfirmTitle': '¿Cambiar moneda?',
	'currency.changeConfirmBody': 'Los importes no se convierten. Los mismos números se mostrarán como {code}.',
	// More menu
	'more.title': 'Más',
	'more.profiles': 'Mis horarios',
	'more.mySchedule': 'Mi horario',
	'more.compare': 'Comparar horarios',
	'more.salary': 'Pago e ingresos',
	'more.notifications': 'Notificaciones',
	'more.backup': 'Copia de seguridad',
	'more.learning': 'Guía de uso',
	'more.privacy': 'Privacidad',
	'more.about': 'Acerca de la app',
	'more.language': 'Idioma y formato',

	// Calendar
	'calendar.share': 'Compartir',
	'calendar.today': 'Hoy',
	'calendar.nextShift': 'Próximo turno: {when}',
	'calendar.monthSummary': '{shifts} • {hours} • {daysOff}',
	'calendar.shareTitle': 'Compartir horario',
	'calendar.shareFormat': 'Elige un formato',
	'calendar.sharePdf': 'PDF',
	'calendar.shareImage': 'Imagen',
	'calendar.empty': 'Añade un horario para ver tus turnos.',
	'calendar.compareSchedules': 'Comparar dos horarios',

	// Today
	'today.title': 'Hoy',
	'today.dayOff': 'Hoy es tu día libre',
	'today.prefix': 'Hoy: {name}',
	'today.next': 'Próximo turno',
	'today.hours': 'Horas',
	'today.note': 'Nota',

	// Stats
	'stats.title': 'Estadísticas',
	'stats.period.week': 'Semana',
	'stats.period.month': 'Mes',
	'stats.period.quarter': 'Trimestre',
	'stats.period.year': 'Año',
	'stats.workDays': 'Días de trabajo',
	'stats.daysOff': 'Días libres',
	'stats.hours': 'Horas',
	'stats.nightShifts': 'Turnos de noche',
	'stats.overtime': 'Horas extra',
	'stats.extraShifts': 'Turnos extra',
	'stats.empty': 'No hay datos para este periodo.',

	// Profiles
	'profiles.title': 'Mis horarios',
	'profiles.add': 'Añadir horario',
	'profiles.rename': 'Renombrar',
	'profiles.delete': 'Eliminar horario',
	'profiles.deleteConfirmTitle': '¿Eliminar el horario?',
	'profiles.deleteConfirmBody':
		'El horario y sus cambios de día se eliminarán de este dispositivo.',
	'profiles.active': 'Activo',
	'profiles.empty': 'Por ahora solo tienes un horario principal.',
	'profiles.namePlaceholder': 'Nombre del horario',
	'profiles.limit': 'Has alcanzado el límite de horarios.',

	// My schedule
	'mySchedule.title': 'Mi horario',
	'mySchedule.cycle': 'Ciclo',
	'mySchedule.startDate': 'Inicio del ciclo',
	'mySchedule.editCycle': 'Editar ciclo',
	'mySchedule.rebuild': 'Reconstruir',

	// Edit day
	'editDay.title': 'Día',
	'editDay.type': 'Tipo de día',
	'editDay.note': 'Nota',
	'editDay.notePlaceholder': 'Opcional',
	'editDay.save': 'Guardar día',
	'editDay.clearOverride': 'Restablecer al ciclo',
	'editDay.overtime': 'Horas extra (min)',
	'editDay.customName': 'Nombre',
	'editDay.times': 'Horario',
	'editDay.break': 'Descanso (min)',

	// Override types
	'override.work': 'Día de trabajo',
	'override.off': 'Día libre',
	'override.vacation': 'Vacaciones',
	'override.sick': 'Baja por enfermedad',
	'override.dayOff': 'Permiso',
	'override.extraShift': 'Turno extra',
	'override.overtime': 'Horas extra',
	'override.custom': 'Día personalizado',

	// Shift kinds / defaults (display only; IDs stay language-neutral)
	'shift.day': 'Día',
	'shift.night': 'Noche',
	'shift.off': 'Libre',
	'shift.dayShort': 'D',
	'shift.nightShort': 'N',
	'shift.offShort': 'L',
	'shift.dayTitle': 'Turno de día',
	'shift.nightTitle': 'Turno de noche',
	'shift.evening': 'Tarde',
	'shift.morning': 'Mañana',
	'shift.custom': 'Turno personalizado',

	// Presets
	'preset.custom': 'Ciclo personalizado',
	'preset.howYouWork': '¿Cómo trabajas?',
	'preset.choose': 'Elige tu horario. Podrás cambiarlo cuando quieras.',

	// Onboarding
	'onboarding.profileName.title': 'Nombre del horario',
	'onboarding.profileName.help': 'Por ejemplo: «Yo» o «Pareja».',
	'onboarding.profileName.placeholder': 'Yo',
	'onboarding.startDate.title': 'Inicio del ciclo',
	'onboarding.startDate.help':
		'Elige el día que corresponde al primer paso del ciclo seleccionado.',
	'onboarding.startDate.hint':
		'Para {cycle}, elige el día que corresponde a «{first}».',
	'onboarding.startDate.hint22':
		'Para {cycle}, elige el primer día de tu primer turno de día.',
	'onboarding.startDate.change': 'Cambiar fecha',
	'onboarding.confirm.title': 'Confirmación',
	'onboarding.confirm.schedule': 'Tu horario',
	'onboarding.confirm.start': 'Inicio del ciclo: {date}',
	'onboarding.confirm.create': 'Crear calendario',
	'onboarding.done.title': 'Todo listo',
	'onboarding.done.body':
		'Encontrarás más funciones en cualquier momento en «Más» → «Guía de uso».',
	'onboarding.custom.title': 'Ciclo personalizado',
	'onboarding.custom.add': 'Añadir paso',
	'onboarding.custom.editor': 'Turno',
	'onboarding.cycleItem.title': 'Paso del ciclo',

	// Cycle item editor
	'onboarding.cycleItem.missing': 'This shift was already removed.',
	'onboarding.cycleItem.back': 'Back',
	'onboarding.cycleItem.step': 'Shift {index}',
	'onboarding.cycleItem.noHours': 'No working hours',
	'onboarding.cycleItem.replaceWith': 'Reemplazar por',
	'onboarding.cycleItem.day': 'Day',
	'onboarding.cycleItem.night': 'Night',
	'onboarding.cycleItem.off': 'Day off',
	'onboarding.cycleItem.custom': 'Custom shift',
	'onboarding.cycleItem.editParams': 'Edit details',
	'onboarding.cycleItem.delete': 'Remove step',

	// Salary
	'salary.title': 'Pago e ingresos',
	'salary.settings': 'Ajustes de pago',
	'salary.estimate': 'Ingresos estimados',
	'salary.enabled': 'Mostrar estimación',
	'salary.mode.hourly': 'Por hora',
	'salary.mode.shift': 'Por turno',
	'salary.hourlyRate': 'Tarifa por hora',
	'salary.shiftRate': 'Tarifa por turno',
	'salary.nightBonus': 'Plus de nocturnidad',
	'salary.nightBonusPercent': 'Porcentaje de nocturnidad',
	'salary.overtime': 'Horas extra',
	'salary.overtimeMultiplier': 'Coeficiente de horas extra',
	'salary.overtimeHourly': 'Tarifa de hora extra',
	'salary.extraShiftMultiplier': 'Coeficiente de turno extra',
	'salary.regular': 'Turnos habituales',
	'salary.night': 'Plus de nocturnidad',
	'salary.overtimePay': 'Horas extra',
	'salary.extra': 'Turnos extra',
	'salary.total': 'Total (estimación)',
	'salary.empty': 'Activa el pago en los ajustes para ver una estimación.',
	'salary.save': 'Guardar ajustes',

	// Money validation
	'money.error.empty': 'Introduce un importe.',
	'money.error.invalid': 'Importe no válido.',
	'money.error.negative': 'El importe no puede ser negativo.',
	'money.error.tooLarge': 'El importe es demasiado alto.',
	'money.error.percent': 'Introduce un porcentaje.',
	'money.error.multiplier': 'El coeficiente debe estar entre 1 y 5.',

	// Notifications
	'notifications.title': 'Notificaciones',
	'notifications.enable': 'Recordatorios de turnos',
	'notifications.offsets': 'Con cuánta antelación avisar',
	'notifications.offset.24h': '24 horas antes',
	'notifications.offset.12h': '12 horas antes',
	'notifications.offset.2h': '2 horas antes',
	'notifications.offset.1h': '1 hora antes',
	'notifications.permission': 'Permiso de notificaciones',
	'notifications.permissionDenied':
		'Permite las notificaciones en los ajustes del sistema.',
	'notifications.channelName': 'Recordatorios de turnos',
	'notifications.channelDesc': 'Recordatorios locales antes de que empiece tu turno.',
	'notifications.reminderTitle': 'Turno {when}',
	'notifications.reminderBody': '{shift} · empieza a las {time}',
	'notifications.upcoming': 'Próximos',
	'notifications.empty': 'No hay próximos turnos de trabajo para recordar.',
	'notifications.save': 'Guardar',

	// Backup
	'backup.title': 'Copia de seguridad',
	'backup.export': 'Exportar',
	'backup.import': 'Importar',
	'backup.exportDone': 'Copia guardada.',
	'backup.importDone': 'Datos restaurados.',
	'backup.importConfirmTitle': '¿Reemplazar los datos locales?',
	'backup.importConfirmBody':
		'Los horarios y ajustes actuales de este dispositivo se reemplazarán por los datos del archivo.',
	'backup.error': 'No se pudo completar la operación con la copia.',
	'backup.help':
		'El archivo de copia no depende del idioma de la app y se puede pasar de un dispositivo a otro.',

	// Learning / about
	'learning.title': 'Guía de uso',

	// Learning tutorial body
	'learning.lead': 'A short guide to the main features. Open it anytime — your schedule data is never changed from here.',
	'learning.pathLabel': 'Path: {path}',
	'learning.section.your_schedule.title': 'Tu horario',
	'learning.section.your_schedule.p1': 'Pick a ready-made schedule or create your own shift cycle. Set a start date — the app calculates the calendar forward and back automatically.',
	'learning.section.your_schedule.p2': 'The cycle repeats forever: you do not need to enter each month by hand.',
	'learning.section.your_schedule.b1': 'Presets: 2/2, 3/3, 5/2, Day → Night → 48',
	'learning.section.your_schedule.b2': 'Or a custom cycle for your job',
	'learning.section.calendar.title': 'Calendario',
	'learning.section.calendar.p1': 'Each day shows the shift type: D — day, N — night, O — day off.',
	'learning.section.calendar.p2': 'Tap a day to see the shift, working hours and duration.',
	'learning.section.calendar.b1': 'Arrows change the month; Today jumps to the current date',
	'learning.section.calendar.b2': 'Below the grid: day card, next shift and month totals',
	'learning.section.edit_day.title': 'Editar un día',
	'learning.section.edit_day.p1': 'Changing one day does not shift the main cycle.',
	'learning.section.edit_day.p2': '“Reset to schedule” removes the manual change and shows the cycle shift again.',
	'learning.section.edit_day.b1': 'Day, night, day off',
	'learning.section.edit_day.b2': 'Vacation, sick leave, time off',
	'learning.section.edit_day.b3': 'Extra shift, overtime, other',
	'learning.section.edit_day.b4': 'You can add a note',
	'learning.section.family_schedules.title': 'Horarios familiares',
	'learning.section.family_schedules.p1': 'Add a partner’s schedule, a relative, or a second job. Each schedule is stored separately with its own cycle and overrides.',
	'learning.section.family_schedules.p2': 'Son varios horarios dentro de esta app en este dispositivo. No se sincronizan con otros teléfonos.',
	'learning.section.family_schedules.b1': 'Example names: Me, Marina, Side job',
	'learning.section.combined_calendar.title': 'Calendario conjunto',
	'learning.section.combined_calendar.p1': 'Compare two schedules on one calendar and quickly find days when you are both free.',
	'learning.section.combined_calendar.p2': 'Primero añade un segundo horario. Luego abre el modo conjunto en el calendario.',
	'learning.section.combined_calendar.p3': 'One date shows both shifts, a profile legend and shared days off. Manual day changes including vacation and extra shifts are included.',
	'learning.section.share_schedule.title': 'Compartir horario',
	'learning.section.share_schedule.p1': 'Open the month you need and tap Share. The app builds a PDF you can save or send with another app.',
	'learning.section.share_schedule.p2': 'Se exporta el mes seleccionado, no necesariamente el actual. Se incluyen cambios manuales.',
	'learning.section.share_schedule.p3': 'You can share another profile’s schedule. In Combined mode the PDF includes both schedules and shared days off.',
	'learning.section.today.title': 'Hoy',
	'learning.section.today.p1': 'Today shows the current shift, time left until start or end, the next shift and tomorrow.',
	'learning.section.today.p2': 'From here you can edit today or open it in the calendar.',
	'learning.section.statistics.title': 'Estadísticas',
	'learning.section.statistics.p1': 'Pick a period and see how many shifts and hours you have accumulated.',
	'learning.section.statistics.b1': 'Periods: 7 days, 30 days, 90 days, month, year, all',
	'learning.section.statistics.b2': 'Counts shifts, hours, day and night work, days off',
	'learning.section.statistics.b3': 'Separate: vacation, sick leave, extra shifts, overtime',
	'learning.section.salary.title': 'Estimación de paga',
	'learning.section.salary.p1': 'Enter an hourly or per-shift rate, night premium, overtime and extra-shift pay.',
	'learning.section.salary.p2': 'El cálculo es orientativo y no es una nómina del empleador.',
	'learning.section.salary.p3': 'The app does not calculate vacation pay, sick pay or taxes.',
	'learning.section.notifications.title': 'Notificaciones',
	'learning.section.notifications.p1': 'Choose when to be reminded about a shift — up to two reminders.',
	'learning.section.notifications.p2': 'Reminders follow the primary schedule. Android must allow notifications for them to fire.',
	'learning.section.backup.title': 'Copia de seguridad',
	'learning.section.backup.p1': 'Create a backup before changing phones or making major edits.',
	'learning.section.backup.p2': 'Schedules, manual changes, pay settings and notification settings are saved.',
	'learning.section.backup.p3': 'Restore replaces current data with the backup contents.',
	'learning.route.calendar': 'Calendario',
	'learning.route.pickDay': 'Pick a day',
	'learning.route.editDay': 'Edit day',
	'learning.route.more': 'Más',
	'learning.route.mySchedules': 'My schedules',
	'learning.route.addSchedule': 'Add schedule',
	'learning.route.moreMySchedules': 'More → My schedules',
	'learning.route.calendarCombined': 'Calendar → Combined',
	'learning.route.targetMonth': 'Target month',
	'learning.route.share': 'Share',
	'learning.route.pdf': 'PDF',
	'learning.route.today': 'Hoy',
	'learning.route.statistics': 'Statistics',
	'learning.route.salary': 'Pay & salary',
	'learning.route.notifications': 'Notifications',
	'learning.route.backup': 'Backup',
	'about.title': 'Acerca de la app',
	'about.name': 'Mi calendario de turnos',
	'about.tagline': 'Calendario de turnos para el trabajo a turnos.',
	'about.developer': 'Desarrollador',
	'about.privacy': 'Política de privacidad',
	'about.store': 'Página de la app',

	// Privacy (folded from privacy/strings.ts)
	'privacy.settingsTitle': 'Privacidad',
	'privacy.consentTitle': 'Publicidad y analítica',
	'privacy.consentBody':
		'El calendario de turnos funciona sin conexión y sin cuenta. La app es gratuita. La analítica de AppMetrica se activa por separado y solo si tú quieres.',
	'privacy.monetizationNotice':
		'La app es gratuita gracias a los anuncios que muestra.',
	'privacy.adsLabel': 'Personalización de anuncios (Yandex)',
	'privacy.adsHelp':
		'Permite el tratamiento de datos para mostrar anuncios más relevantes donde se requiere consentimiento. Rechazar la personalización no siempre significa que no haya ningún anuncio: depende de la normativa regional y de las capacidades del SDK.',
	'privacy.analyticsLabel': 'Analítica de la app (AppMetrica)',
	'privacy.analyticsHelp':
		'Eventos técnicos sobre el uso de funciones. No se envían datos de pago, notas, nombres de horarios ni tu horario exacto.',
	'privacy.acceptAll': 'Permitir ambos',
	'privacy.declineOptional': 'Rechazar lo opcional',
	'privacy.continueWithAds': 'Continuar',
	'privacy.saveChoices': 'Guardar elección',
	'privacy.policy': 'Política de privacidad',
	'privacy.changeConsent': 'Cambiar elección',
	'privacy.withdrawOptional': 'Retirar el tratamiento opcional',
	'privacy.contact': 'Solicitud de datos / eliminación',
	'privacy.clearLocalData': 'Borrar los datos locales de la app',
	'privacy.clearConfirmTitle': '¿Borrar los datos locales?',
	'privacy.clearConfirmBody':
		'Se eliminarán en este dispositivo los horarios, perfiles, ajustes de pago, notificaciones y la elección de consentimiento guardada. Los PDF y copias ya exportados y los datos en los servidores de Yandex no se borran con esta acción.',
	'privacy.clearConfirmAction': 'Borrar',
	'privacy.persistError': 'No se pudo guardar la elección. Inténtalo de nuevo.',
	'privacy.vendorNote':
		'Desactivar la analítica de la app no garantiza que no haya telemetría dentro del SDK publicitario de Yandex.',
	'privacy.essentialWorks':
		'Las funciones principales del calendario están disponibles sin la analítica de la app.',

	// PDF
	'pdf.title': 'Horario de turnos',
	'pdf.legend': 'Leyenda',
	'pdf.legend.day': 'Día',
	'pdf.legend.night': 'Noche',
	'pdf.legend.off': 'Libre',
	'pdf.legend.override': 'Cambio de día',
	'pdf.stats': 'Resumen',
	'pdf.salary': 'Ingresos estimados',
	'pdf.footerDownload': 'Descargar la app',
	'pdf.shareSubject': 'Mi horario de turnos',

	// PDF summary semantics
	'pdf.summary.workShifts': 'Turnos',
	'pdf.summary.workHours': 'Horas de trabajo',
	'pdf.summary.offDays': 'Días libres',
	'pdf.summary.vacation': 'Vacaciones',
	'pdf.summary.sick': 'Baja',
	'pdf.summary.dayOff': 'Asueto',
	'pdf.summary.extraShifts': 'Turnos extra',
	'pdf.summary.overtime': 'Horas extra',
	'pdf.commonOff': 'Días libres comunes: {count}',
	'pdf.combinedHint': 'En cada celda: primera línea — {primary}, segunda — {secondary}.',

	// Counts / plurals (templates with {count})
	'count.shifts.one': '{count} turno',
	'count.shifts.few': '{count} turnos',
	'count.shifts.many': '{count} turnos',
	'count.shifts.other': '{count} turnos',
	'count.hours.one': '{count} h',
	'count.hours.few': '{count} h',
	'count.hours.many': '{count} h',
	'count.hours.other': '{count} h',
	'count.daysOff.one': '{count} día libre',
	'count.daysOff.few': '{count} días libres',
	'count.daysOff.many': '{count} días libres',
	'count.daysOff.other': '{count} días libres',

	// A11y
	'a11y.previousMonth': 'Mes anterior',
	'a11y.nextMonth': 'Mes siguiente',
	'a11y.profileSwitcher': 'Selector de horario',
	'a11y.openDay': 'Abrir el día {date}',

	// ---------------------------------------------------------------
	// Screen wiring — copy used directly by UI screens and components
	// ---------------------------------------------------------------

	// Shared helpers
	'common.tomorrow': 'Mañana',
	'common.saving': 'Guardando…',
	'common.wait': 'Espera…',
	'common.reset': 'Restablecer',
	'common.createScheduleFirst': 'Crea primero un horario',
	'duration.hours': '{hours} h',
	'duration.minutes': '{minutes} min',
	'duration.hoursMinutes': '{hours} h {minutes} min',
	'count.days.one': '{count} día',
	'count.days.few': '{count} días',
	'count.days.many': '{count} días',
	'count.days.other': '{count} días',

	// Calendar extras
	'calendar.noWorkShifts': 'No hay turnos de trabajo en el ciclo actual',
	'calendar.shareHintTitle': 'Comparte tu horario',
	'calendar.shareHintBody':
		'Abre el mes que quieras y pulsa «Compartir» para guardar o enviar un PDF.',
	'calendar.shareUnavailable': 'No se pudo abrir el menú de compartir',
	'calendar.pdfFailed': 'No se pudo crear el PDF',
	'calendar.creatingPdf': 'Creando PDF…',
	'calendar.backToToday': 'Volver al mes actual',
	'calendar.sharePdfA11y': 'Compartir horario en PDF',
	'calendar.scheduleOf': 'Horario: {name}',
	'calendar.combined': 'Conjunto',
	'calendar.combinedA11y': 'Calendario conjunto',
	'calendar.commonDaysOff': 'Días libres en común: {count}',

	// Day details
	'day.edit': 'Editar día',
	'day.restore': 'Volver al horario',
	'day.worked': '{duration} trabajadas',
	'day.breakLine': 'Descanso: {duration}',
	'day.overtimeLine': 'Horas extra: {duration}',
	'day.overridden': 'Cambiado manualmente',
	'day.overriddenA11y': 'cambiado manualmente',

	// Short codes for one-day override types (calendar cells)
	'override.vacationShort': 'VAC',
	'override.sickShort': 'BAJ',
	'override.dayOffShort': 'PER',
	'override.extraShiftShort': 'TE',
	'override.overtimeShort': 'HE',
	'override.customShort': 'PE',

	// Today extras
	'today.createSchedule': 'Crear horario',
	'today.openCalendar': 'Abrir en el calendario',
	'today.editToday': 'Editar hoy',
	'today.vacation': 'Hoy: vacaciones',
	'today.sick': 'Hoy: baja por enfermedad',
	'today.leave': 'Hoy: permiso',
	'today.extraShift': 'Hoy: turno extra',
	'today.completed': 'El turno de hoy ha terminado',
	'today.now': 'Ahora: {name}',
	'today.countdownStart': 'Empieza en: {duration}',
	'today.countdownEnd': 'Termina en: {duration}',

	// Stats extras
	'stats.period.days7': '7 días',
	'stats.period.days30': '30 días',
	'stats.period.days90': '90 días',
	'stats.period.all': 'Todo',
	'stats.forPeriod': 'En el periodo',
	'stats.dayShifts': 'Turnos de día',
	'stats.otherShifts': 'Otros',
	'stats.estimatedEarnings': 'Ingresos estimados',
	'stats.setupSalary': 'Configurar la estimación de pago',
	'stats.salaryPrimaryOnly':
		'La estimación de pago está disponible para el horario principal',
	'stats.openCalendar': 'Abrir calendario',

	// About extras
	'about.description':
		'Calendario de horarios para trabajo por turnos. Los datos principales del horario se guardan en este dispositivo. Para analítica y publicidad se usan SDK de terceros: consulta los detalles en la política de privacidad.',
	'about.openDeveloperSite': 'Abrir el sitio del desarrollador',
	'about.openPrivacy': 'Abrir la política de privacidad',
	'about.writeDeveloper': 'Escribir al desarrollador',
	'about.otherApps': 'Nuestras otras apps',

	// Profiles extras
	'profiles.deleteTitle': '¿Eliminar el horario «{name}»?',
	'profiles.deleteBody':
		'Se eliminarán los turnos y los cambios de días de este horario.',
	'profiles.primary': 'Principal',
	'profiles.todayLine': 'Hoy: {short} · {name}',
	'profiles.renameTitle': 'Nombre del horario',
	'profiles.fieldName': 'Nombre',

	// My schedule extras
	'mySchedule.schedule': 'Horario',
	'mySchedule.type': 'Tipo',
	'mySchedule.customType': 'Horario personalizado',
	'mySchedule.resetPrimary': 'Restablecer horario principal',
	'mySchedule.resetTitle': '¿Restablecer el horario principal?',
	'mySchedule.resetBody':
		'Se eliminará el horario principal. Podrás crearlo de nuevo.',
	'mySchedule.resetHint':
		'Para restablecer el horario principal, elimina primero los demás en «Mis horarios».',

	// Notifications extras
	'notifications.lead':
		'Los recordatorios se aplican al horario principal: {name}',
	'notifications.permissionGranted': 'Las notificaciones están activadas',
	'notifications.permissionPending':
		'El permiso se solicitará al activar los recordatorios.',
	'notifications.when': 'Cuándo recordar',
	'notifications.maxTwo': 'Puedes elegir hasta dos intervalos.',
	'notifications.custom': 'Personalizado',
	'notifications.customAmount': 'Cantidad',
	'notifications.unit.minutes': 'minutos',
	'notifications.unit.hours': 'horas',
	'notifications.errorCustomRange':
		'Intervalo personalizado: de 15 minutos a 7 días.',
	'notifications.errorNone': 'Elige al menos un recordatorio.',
	'notifications.errorSave':
		'No se pudo guardar la configuración de notificaciones.',
	'notifications.reminderLine': 'Recordatorio: {when}',
	'notifications.reminderPast':
		'El recordatorio de este turno ya ha pasado.',
	'notifications.noUpcoming': 'No hay próximos turnos de trabajo',
	'notifications.captionEnabled': 'Los recordatorios de turnos están activados',
	'notifications.captionOne': 'Recordatorio {offset} antes del turno activado',
	'notifications.captionTwo':
		'Recordatorios {first} y {second} antes del turno activados',

	// Backup extras
	'backup.lead':
		'Guarda tus horarios, el pago y las notificaciones en un archivo JSON en este dispositivo o restáuralos desde una copia anterior. No se usa la nube.',
	'backup.createSection': 'Crear',
	'backup.createHelp':
		'Puedes guardar el archivo con el menú Compartir del sistema.',
	'backup.create': 'Crear copia de seguridad',
	'backup.restoreSection': 'Restaurar',
	'backup.restoreHelp':
		'Elige un archivo JSON. Los datos actuales solo se reemplazan tras confirmar.',
	'backup.restoreFromFile': 'Restaurar desde archivo',
	'backup.previewSection': 'Revisión del archivo',
	'backup.previewFrom': 'Copia del {date}',
	'backup.previewProfiles': 'Horarios: {count}',
	'backup.previewPrimary': 'Principal: {name}',
	'backup.previewSalary': 'Pago: {value}',
	'backup.previewNotifications': 'Notificaciones: {value}',
	'backup.valueConfigured': 'configurado',
	'backup.valueNotConfigured': 'sin configurar',
	'backup.valueOn': 'activadas',
	'backup.valueOff': 'desactivadas',
	'backup.replaceWarning': 'Se reemplazarán los datos actuales.',
	'backup.restore': 'Restaurar',
	'backup.restoring': 'Restaurando…',
	'backup.createFirst': 'Crea primero al menos un horario.',
	'backup.fileReady': 'Archivo listo: {fileName}',
	'backup.createFailed': 'No se pudo crear la copia de seguridad.',
	'backup.restoredStatus': 'Datos restaurados desde la copia de seguridad.',
	'backup.restoreConfirmTitle': '¿Restaurar los datos?',
	'backup.restoreConfirmBody':
		'Se reemplazarán los datos actuales. Esta acción no se puede deshacer.',
	'backup.error.not_backup':
		'Este archivo no es una copia de seguridad de la app',
	'backup.error.unsupported_version':
		'Esta versión de copia de seguridad no es compatible',
	'backup.error.corrupt': 'El archivo está dañado',
	'backup.error.restore_failed': 'No se pudieron restaurar los datos',

	// Salary extras
	'salary.owner': 'Horario: {name}',
	'salary.intro':
		'Indica cómo te pagan. La estimación es orientativa y depende de los datos que introduzcas.',
	'salary.primaryOnly':
		'La estimación de pago solo se calcula para el horario principal.',
	'salary.estimated': 'Estimado',
	'salary.basePay': 'Pago base',
	'salary.disclaimerPayslip':
		'La estimación es orientativa y no es una nómina del empleador.',
	'salary.disclaimerExclusions':
		'No se incluyen vacaciones pagadas, bajas, impuestos ni otros pagos.',
	'salary.disclaimerLeave':
		'Las vacaciones y las bajas por enfermedad no se incluyen.',
	'salary.disableTitle': '¿Desactivar la estimación?',
	'salary.disableBody':
		'Se conserva la tarifa, pero se ocultan los ingresos estimados.',
	'salary.disableAction': 'Desactivar',
	'salary.resetTitle': '¿Restablecer la configuración de pago?',
	'salary.resetBody':
		'Se eliminarán la tarifa y los pluses. El horario de turnos no cambia.',
	'salary.method': 'Forma de pago',
	'salary.overtimeEnabled': 'Pago de horas extra',
	'salary.extraSection': 'Turno extra',
	'salary.disable': 'Desactivar la estimación de pago',
	'salary.reset': 'Restablecer la configuración de pago',
	'salary.preview.hourly': 'Con {rate}/h, un turno de 12 h ≈ {amount}',
	'salary.preview.hourlyNight': 'Nocturno de 12 h ≈ {amount}',
	'salary.preview.shift': 'Turno ≈ {amount}',
	'salary.preview.shiftNight': 'Turno nocturno ≈ {amount}',
	'money.error.rateZero': 'Indica una tarifa mayor que cero.',
	'money.error.percentInvalid': 'Porcentaje no válido.',
	'money.error.percentTooLarge': 'El porcentaje es demasiado grande.',
	'money.error.multiplierInvalid': 'Coeficiente no válido.',

	// Edit day extras
	'editDay.scheduleLine': 'Según el horario: {title}',
	'editDay.kind.base': 'Mantener según el horario',
	'editDay.kind.extraShift': 'Turno extra',
	'editDay.kind.custom': 'Otro',
	'editDay.startTime': 'Hora de inicio',
	'editDay.endTime': 'Hora de fin',
	'editDay.overtimeHours': 'Horas extra (horas)',
	'editDay.overtimeMinutes': 'Horas extra (minutos)',
	'editDay.customNamePlaceholder': 'Sustitución',
	'editDay.customShort': 'Abreviatura',
	'editDay.customShortPlaceholder': 'SU',
	'editDay.nonWork': 'No laborable',
	'editDay.error.date': 'Fecha no válida.',
	'editDay.error.noteLength': 'La nota no puede superar los {max} caracteres.',
	'editDay.error.overtimeRequired': 'Indica la duración de las horas extra.',
	'editDay.error.overtimeMax': 'Las horas extra no pueden superar las 24 horas.',
	'editDay.error.nameRequired': 'Indica un nombre.',
	'editDay.error.nameLength': 'El nombre no puede superar los {max} caracteres.',
	'editDay.error.shortRequired': 'Indica una abreviatura.',
	'editDay.error.shortLength':
		'La abreviatura debe tener entre {min} y {max} caracteres.',
	'editDay.error.timesRequired': 'Indica la hora de inicio y de fin.',
	'editDay.error.breakInvalid': 'El descanso debe ser un número entero de minutos.',

	// Onboarding extras
	'onboarding.profileName.question': '¿Para quién es este horario?',
	'onboarding.profileName.examples':
		'Por ejemplo: Pareja, Trabajo extra, Segundo empleo.',
	'onboarding.profileName.fieldLabel': 'Nombre',
	'onboarding.profileName.examplePlaceholder': 'Pareja',
	'onboarding.startDate.question': '¿Cuándo empieza tu ciclo?',
	'onboarding.startDate.hintDayNight':
		'Para el horario {cycle}, indica el primer día del turno de día.',
	'onboarding.startDate.firstElement': 'el primer elemento',
	'onboarding.combinedHint.title': 'Compara vuestros horarios',
	'onboarding.combinedHint.body':
		'Abre «Calendario» → «Conjunto» para ver los turnos juntos y encontrar días libres en común.',
	'onboarding.nav.newSchedule': 'Nuevo horario',

	// Custom cycle builder
	'custom.title': 'Crea tu ciclo',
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
'preset.customCard': 'Horario personalizado',
	'preset.customCardBody': 'Crea tu propia secuencia de turnos.',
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
	'preset.search': 'Buscar turnos',
	'preset.searchPlaceholder': 'Nombre, alias o patrón…',
	'preset.category.all': 'Todos',
	'preset.category.popular': 'Populares',
	'preset.category.fixed': 'Ciclos fijos',
	'preset.category.rotating': 'Rotación día/noche',
	'preset.category.extended': 'Guardias largas',
	'preset.category.weekly': 'Semanales',
	'preset.cycleLength': 'Ciclo de {count} días',
	'preset.typicalHours': 'Turno típico ~{hours} h',
	'onboarding.cyclePosition.title': '¿Qué día del ciclo es tu fecha de inicio?',
	'onboarding.cyclePosition.help': 'Toca el día del patrón que coincide con tu fecha de inicio.',
	'onboarding.cyclePosition.day': 'Día {index}: {label}',
	'shift.afternoon': 'Tarde',
	'shift.afternoonShort': 'T',
	'shift.afternoonTitle': 'Turno de tarde',
	'shift.morningShort': 'M',
	'shift.morningTitle': 'Turno de mañana',
	'shift.duty24': 'Guardia 24 h',
	'shift.duty24Short': '24',
	'shift.duty24Title': 'Guardia de 24 horas',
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
	'widget.setupRequired': 'Abre la app para configurar tu horario',
	'widget.openApp': 'Abrir app',
	'widget.expired': 'Abre la app para actualizar el widget',
	'widget.tomorrow': 'Mañana',
	'widget.today': 'Hoy',
	'widget.noProfile': 'Sin perfil',
	'widget.profileDeleted': 'Perfil eliminado — elige otro en ajustes del widget',
	'widget.picker.small': 'Turno — Hoy',
	'widget.picker.compact': 'Turno — Próximos',
	'widget.picker.monthly': 'Turno — Mes',
	// End Phase 5.2 Android widgets

	// Phase 5.3 compare schedules
	'compare.title': 'Comparar horarios',
	'compare.scheduleDayDisclaimer':
		'Comparación por días del calendario del horario, no por minutos libres. Los turnos nocturnos o largos pueden cruzar el día civil.',
	'compare.needTwoProfiles':
		'Para comparar hacen falta dos horarios. Crea otro perfil: no hace falta volver a introducir el mismo ciclo.',
	'compare.createProfile': 'Crear horario',
	'compare.openProfiles': 'Mis horarios',
	'compare.profileA': 'Primer horario',
	'compare.profileB': 'Segundo horario',
	'compare.selectProfileA': 'Elegir primer horario: {name}',
	'compare.selectProfileB': 'Elegir segundo horario: {name}',
	'compare.swap': 'Intercambiar',
	'compare.pickTwo': 'Elige dos horarios distintos.',
	'compare.prevMonth': 'Mes anterior',
	'compare.nextMonth': 'Mes siguiente',
	'compare.today': 'Volver a este mes',
	'compare.legend': 'La celda muestra {a} / {b} (abreviaturas)',
	'compare.legendCommonOff':
		'Resaltado verde: día libre programado en común (no baja médica).',
	'compare.statsTitle': 'Este mes',
	'compare.stats.commonOff': 'Días libres programados en común: {count}',
	'compare.stats.bothWork': 'Ambos trabajan: {count}',
	'compare.stats.onlyFirst': 'Solo trabaja {name}: {count}',
	'compare.stats.onlySecond': 'Solo trabaja {name}: {count}',
	'compare.stats.nextCommonOff': 'Próximo día libre en común: {date}',
	'compare.stats.nextCommonOffNone':
		'No hay día libre en común en los próximos {days} días',
	'compare.stats.nextBlock':
		'Próximo bloque de días libres en común: {start}–{end} ({count} días)',
	'compare.dayTitle': 'Día {date}',
	'compare.category.bothOff': 'Día libre programado en común',
	'compare.category.bothWork': 'Ambos trabajan',
	'compare.category.onlyFirst': 'Solo trabaja el primer horario',
	'compare.category.onlySecond': 'Solo trabaja el segundo horario',
	'compare.category.mixed':
		'Estados no laborales distintos (p. ej. baja y día libre)',
	'compare.overnight': 'El turno cruza la medianoche',
	'compare.override': 'Cambio manual: {type}',
	'compare.vacation': 'Vacaciones',
	'compare.sick': 'Baja médica (no cuenta como día libre en común)',
	// End Phase 5.3 compare schedules

	// End Phase 5.1 international templates

}
