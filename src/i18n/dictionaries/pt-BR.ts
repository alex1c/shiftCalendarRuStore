import type { MessageCatalog } from './ru'

/**
 * Brazilian Portuguese message catalog.
 * Natural shift-work vocabulary (escala, plantão, folga, hora extra);
 * keys mirror the Russian baseline. Salary copy stays an estimate, not payroll.
 */
export const ptBR: MessageCatalog = {
	// Tabs
	'tabs.calendar': 'Calendário',
	'tabs.today': 'Hoje',
	'tabs.stats': 'Estatísticas',
	'tabs.more': 'Mais',

	// Common
	'common.back': 'Voltar',
	'common.cancel': 'Cancelar',
	'common.save': 'Salvar',
	'common.delete': 'Excluir',
	'common.edit': 'Editar',
	'common.close': 'Fechar',
	'common.done': 'Concluído',
	'common.yes': 'Sim',
	'common.no': 'Não',
	'common.loading': 'Carregando…',
	'common.error': 'Erro',
	'common.retry': 'Tentar novamente',
	'common.continue': 'Continuar',
	'common.next': 'Avançar',
	'common.skip': 'Pular',
	'common.clear': 'Limpar',
	'common.add': 'Adicionar',
	'common.create': 'Criar',
	'common.share': 'Compartilhar',
	'common.today': 'Hoje',
	'common.version': 'Versão {version}',
	'common.ok': 'Entendi',
	'common.openSettings': 'Abrir configurações',

	// Language / preferences
	'language.title': 'Idioma',
	'language.system': 'Padrão do sistema',
	'language.section': 'Idioma do app',
	'language.help':
		'O idioma da interface não afeta a região dos anúncios nem o consentimento.',
	'weekStart.title': 'Primeiro dia da semana',
	'weekStart.locale': 'Conforme a região',
	'weekStart.monday': 'Segunda-feira',
	'weekStart.sunday': 'Domingo',
	'weekStart.help':
		'Altera apenas a exibição da grade. O ciclo de turnos não se desloca.',
	'currency.title': 'Moeda das estimativas',
	'currency.help':
		'Somente exibição e entrada. Nenhuma taxa de câmbio é aplicada e os valores não são convertidos.',
	'currency.disclaimer':
		'A estimativa de ganhos não é um cálculo de folha de pagamento nem um documento contábil.',

	'currency.changeConfirmTitle': 'Alterar moeda?',
	'currency.changeConfirmBody': 'Os valores não são convertidos. Os mesmos números serão exibidos como {code}.',
	// More menu
	'more.title': 'Mais',
	'more.profiles': 'Minhas escalas',
	'more.mySchedule': 'Minha escala',
	'more.compare': 'Comparar escalas',
	'more.salary': 'Pagamento e ganhos',
	'more.notifications': 'Notificações',
	'more.backup': 'Backup',
	'more.learning': 'Tutorial',
	'more.privacy': 'Privacidade',
	'more.about': 'Sobre o app',
	'more.language': 'Idioma e formato',

	// Calendar
	'calendar.share': 'Compartilhar',
	'calendar.today': 'Hoje',
	'calendar.nextShift': 'Próximo turno: {when}',
	'calendar.monthSummary': '{shifts} • {hours} • {daysOff}',
	'calendar.shareTitle': 'Compartilhar escala',
	'calendar.shareFormat': 'Escolha o formato',
	'calendar.sharePdf': 'PDF',
	'calendar.shareImage': 'Imagem',
	'calendar.empty': 'Adicione uma escala para ver seus turnos.',
	'calendar.compareSchedules': 'Comparar duas escalas',

	// Today
	'today.title': 'Hoje',
	'today.dayOff': 'Hoje é folga',
	'today.prefix': 'Hoje: {name}',
	'today.next': 'Próximo turno',
	'today.hours': 'Horas',
	'today.note': 'Anotação',

	// Stats
	'stats.title': 'Estatísticas',
	'stats.period.week': 'Semana',
	'stats.period.month': 'Mês',
	'stats.period.quarter': 'Trimestre',
	'stats.period.year': 'Ano',
	'stats.workDays': 'Dias de trabalho',
	'stats.daysOff': 'Folgas',
	'stats.hours': 'Horas',
	'stats.nightShifts': 'Turnos noturnos',
	'stats.overtime': 'Horas extras',
	'stats.extraShifts': 'Turnos extras',
	'stats.empty': 'Sem dados para este período.',

	// Profiles
	'profiles.title': 'Minhas escalas',
	'profiles.add': 'Adicionar escala',
	'profiles.rename': 'Renomear',
	'profiles.delete': 'Excluir escala',
	'profiles.deleteConfirmTitle': 'Excluir escala?',
	'profiles.deleteConfirmBody':
		'A escala e as alterações de dias serão removidas deste dispositivo.',
	'profiles.active': 'Ativa',
	'profiles.empty': 'Por enquanto, só há uma escala principal.',
	'profiles.namePlaceholder': 'Nome da escala',
	'profiles.limit': 'Você atingiu o limite de escalas.',

	// My schedule
	'mySchedule.title': 'Minha escala',
	'mySchedule.cycle': 'Ciclo',
	'mySchedule.startDate': 'Início do ciclo',
	'mySchedule.editCycle': 'Editar ciclo',
	'mySchedule.rebuild': 'Refazer',

	// Edit day
	'editDay.title': 'Dia',
	'editDay.type': 'Tipo de dia',
	'editDay.note': 'Anotação',
	'editDay.notePlaceholder': 'Opcional',
	'editDay.save': 'Salvar dia',
	'editDay.clearOverride': 'Voltar ao ciclo',
	'editDay.overtime': 'Hora extra (min)',
	'editDay.customName': 'Nome',
	'editDay.times': 'Horário',
	'editDay.break': 'Intervalo (min)',

	// Override types
	'override.work': 'Dia de trabalho',
	'override.off': 'Folga',
	'override.vacation': 'Férias',
	'override.sick': 'Atestado médico',
	'override.dayOff': 'Folga compensatória',
	'override.extraShift': 'Turno extra',
	'override.overtime': 'Hora extra',
	'override.custom': 'Dia personalizado',

	// Shift kinds / defaults (display only; IDs stay language-neutral)
	'shift.day': 'Diurno',
	'shift.night': 'Noturno',
	'shift.off': 'Folga',
	'shift.dayShort': 'D',
	'shift.nightShort': 'N',
	'shift.offShort': 'F',
	'shift.dayTitle': 'Turno diurno',
	'shift.nightTitle': 'Turno noturno',
	'shift.evening': 'Tarde',
	'shift.morning': 'Manhã',
	'shift.custom': 'Turno personalizado',

	// Presets
	'preset.custom': 'Ciclo personalizado',
	'preset.howYouWork': 'Como é o seu trabalho?',
	'preset.choose': 'Escolha sua escala. Você pode mudar quando quiser.',

	// Onboarding
	'onboarding.profileName.title': 'Nome da escala',
	'onboarding.profileName.help': 'Por exemplo: “Eu” ou “Parceiro(a)”.',
	'onboarding.profileName.placeholder': 'Eu',
	'onboarding.startDate.title': 'Início do ciclo',
	'onboarding.startDate.help':
		'Escolha o dia que corresponde ao primeiro passo do ciclo selecionado.',
	'onboarding.startDate.hint':
		'Para {cycle}, escolha o dia que corresponde a “{first}”.',
	'onboarding.startDate.hint22':
		'Para {cycle}, escolha o primeiro dia do seu primeiro turno diurno.',
	'onboarding.startDate.change': 'Alterar data',
	'onboarding.confirm.title': 'Confirmação',
	'onboarding.confirm.schedule': 'Sua escala',
	'onboarding.confirm.start': 'Início do ciclo: {date}',
	'onboarding.confirm.create': 'Criar calendário',
	'onboarding.done.title': 'Tudo pronto',
	'onboarding.done.body':
		'Você encontra outros recursos quando quiser em “Mais” → “Tutorial”.',
	'onboarding.custom.title': 'Ciclo personalizado',
	'onboarding.custom.add': 'Adicionar passo',
	'onboarding.custom.editor': 'Turno',
	'onboarding.cycleItem.title': 'Passo do ciclo',

	// Cycle item editor
	'onboarding.cycleItem.missing': 'This shift was already removed.',
	'onboarding.cycleItem.back': 'Back',
	'onboarding.cycleItem.step': 'Shift {index}',
	'onboarding.cycleItem.noHours': 'No working hours',
	'onboarding.cycleItem.replaceWith': 'Substituir por',
	'onboarding.cycleItem.day': 'Day',
	'onboarding.cycleItem.night': 'Night',
	'onboarding.cycleItem.off': 'Day off',
	'onboarding.cycleItem.custom': 'Custom shift',
	'onboarding.cycleItem.editParams': 'Edit details',
	'onboarding.cycleItem.delete': 'Remove step',

	// Salary
	'salary.title': 'Pagamento e ganhos',
	'salary.settings': 'Configurações de pagamento',
	'salary.estimate': 'Ganhos estimados',
	'salary.enabled': 'Mostrar estimativa',
	'salary.mode.hourly': 'Por hora',
	'salary.mode.shift': 'Por turno',
	'salary.hourlyRate': 'Valor da hora',
	'salary.shiftRate': 'Valor por turno',
	'salary.nightBonus': 'Adicional noturno',
	'salary.nightBonusPercent': 'Percentual do adicional noturno',
	'salary.overtime': 'Hora extra',
	'salary.overtimeMultiplier': 'Multiplicador de hora extra',
	'salary.overtimeHourly': 'Valor da hora extra',
	'salary.extraShiftMultiplier': 'Multiplicador de turno extra',
	'salary.regular': 'Turnos regulares',
	'salary.night': 'Adicionais noturnos',
	'salary.overtimePay': 'Horas extras',
	'salary.extra': 'Turnos extras',
	'salary.total': 'Total (estimativa)',
	'salary.empty':
		'Ative o pagamento nas configurações para ver uma estimativa.',
	'salary.save': 'Salvar configurações',

	// Money validation
	'money.error.empty': 'Informe um valor.',
	'money.error.invalid': 'Valor inválido.',
	'money.error.negative': 'O valor não pode ser negativo.',
	'money.error.tooLarge': 'O valor é muito alto.',
	'money.error.percent': 'Informe um percentual.',
	'money.error.multiplier': 'O multiplicador deve estar entre 1 e 5.',

	// Notifications
	'notifications.title': 'Notificações',
	'notifications.enable': 'Lembretes de turnos',
	'notifications.offsets': 'Quando avisar',
	'notifications.offset.24h': '24 horas antes',
	'notifications.offset.12h': '12 horas antes',
	'notifications.offset.2h': '2 horas antes',
	'notifications.offset.1h': '1 hora antes',
	'notifications.permission': 'Permissão de notificações',
	'notifications.permissionDenied':
		'Permita as notificações nas configurações do sistema.',
	'notifications.channelName': 'Lembretes de turnos',
	'notifications.channelDesc': 'Lembretes locais antes do início do turno.',
	'notifications.reminderTitle': 'Turno {when}',
	'notifications.reminderBody': '{shift} · início às {time}',
	'notifications.upcoming': 'Próximos',
	'notifications.empty': 'Não há próximos turnos de trabalho para lembrar.',
	'notifications.save': 'Salvar',

	// Backup
	'backup.title': 'Backup',
	'backup.export': 'Exportar',
	'backup.import': 'Importar',
	'backup.exportDone': 'Backup salvo.',
	'backup.importDone': 'Dados restaurados.',
	'backup.importConfirmTitle': 'Substituir os dados locais?',
	'backup.importConfirmBody':
		'As escalas e configurações atuais deste dispositivo serão substituídas pelos dados do arquivo.',
	'backup.error': 'Não foi possível concluir a operação do backup.',
	'backup.help':
		'O arquivo de backup não depende do idioma da interface e pode ser levado para outros dispositivos.',

	// Learning / about
	'learning.title': 'Tutorial',

	// Learning tutorial body
	'learning.lead': 'A short guide to the main features. Open it anytime — your schedule data is never changed from here.',
	'learning.pathLabel': 'Path: {path}',
	'learning.section.your_schedule.title': 'Sua escala',
	'learning.section.your_schedule.p1': 'Pick a ready-made schedule or create your own shift cycle. Set a start date — the app calculates the calendar forward and back automatically.',
	'learning.section.your_schedule.p2': 'The cycle repeats forever: you do not need to enter each month by hand.',
	'learning.section.your_schedule.b1': 'Presets: 2/2, 3/3, 5/2, Day → Night → 48',
	'learning.section.your_schedule.b2': 'Or a custom cycle for your job',
	'learning.section.calendar.title': 'Calendário',
	'learning.section.calendar.p1': 'Each day shows the shift type: D — day, N — night, O — day off.',
	'learning.section.calendar.p2': 'Tap a day to see the shift, working hours and duration.',
	'learning.section.calendar.b1': 'Arrows change the month; Today jumps to the current date',
	'learning.section.calendar.b2': 'Below the grid: day card, next shift and month totals',
	'learning.section.edit_day.title': 'Editar um dia',
	'learning.section.edit_day.p1': 'Changing one day does not shift the main cycle.',
	'learning.section.edit_day.p2': '“Reset to schedule” removes the manual change and shows the cycle shift again.',
	'learning.section.edit_day.b1': 'Day, night, day off',
	'learning.section.edit_day.b2': 'Vacation, sick leave, time off',
	'learning.section.edit_day.b3': 'Extra shift, overtime, other',
	'learning.section.edit_day.b4': 'You can add a note',
	'learning.section.family_schedules.title': 'Escalas da família',
	'learning.section.family_schedules.p1': 'Add a partner’s schedule, a relative, or a second job. Each schedule is stored separately with its own cycle and overrides.',
	'learning.section.family_schedules.p2': 'São várias escalas neste app neste aparelho. Não sincronizam com outros telefones.',
	'learning.section.family_schedules.b1': 'Example names: Me, Marina, Side job',
	'learning.section.combined_calendar.title': 'Calendário conjunto',
	'learning.section.combined_calendar.p1': 'Compare two schedules on one calendar and quickly find days when you are both free.',
	'learning.section.combined_calendar.p2': 'Primeiro adicione uma segunda escala. Depois abra o modo conjunto no calendário.',
	'learning.section.combined_calendar.p3': 'One date shows both shifts, a profile legend and shared days off. Manual day changes including vacation and extra shifts are included.',
	'learning.section.share_schedule.title': 'Compartilhar escala',
	'learning.section.share_schedule.p1': 'Open the month you need and tap Share. The app builds a PDF you can save or send with another app.',
	'learning.section.share_schedule.p2': 'Exporta o mês selecionado — não necessariamente o atual. Mudanças manuais entram no PDF.',
	'learning.section.share_schedule.p3': 'You can share another profile’s schedule. In Combined mode the PDF includes both schedules and shared days off.',
	'learning.section.today.title': 'Hoje',
	'learning.section.today.p1': 'Today shows the current shift, time left until start or end, the next shift and tomorrow.',
	'learning.section.today.p2': 'From here you can edit today or open it in the calendar.',
	'learning.section.statistics.title': 'Estatísticas',
	'learning.section.statistics.p1': 'Pick a period and see how many shifts and hours you have accumulated.',
	'learning.section.statistics.b1': 'Periods: 7 days, 30 days, 90 days, month, year, all',
	'learning.section.statistics.b2': 'Counts shifts, hours, day and night work, days off',
	'learning.section.statistics.b3': 'Separate: vacation, sick leave, extra shifts, overtime',
	'learning.section.salary.title': 'Estimativa de pagamento',
	'learning.section.salary.p1': 'Enter an hourly or per-shift rate, night premium, overtime and extra-shift pay.',
	'learning.section.salary.p2': 'O cálculo é aproximado e não é um holerite do empregador.',
	'learning.section.salary.p3': 'The app does not calculate vacation pay, sick pay or taxes.',
	'learning.section.notifications.title': 'Notificações',
	'learning.section.notifications.p1': 'Choose when to be reminded about a shift — up to two reminders.',
	'learning.section.notifications.p2': 'Reminders follow the primary schedule. Android must allow notifications for them to fire.',
	'learning.section.backup.title': 'Backup',
	'learning.section.backup.p1': 'Create a backup before changing phones or making major edits.',
	'learning.section.backup.p2': 'Schedules, manual changes, pay settings and notification settings are saved.',
	'learning.section.backup.p3': 'Restore replaces current data with the backup contents.',
	'learning.route.calendar': 'Calendário',
	'learning.route.pickDay': 'Pick a day',
	'learning.route.editDay': 'Edit day',
	'learning.route.more': 'Mais',
	'learning.route.mySchedules': 'My schedules',
	'learning.route.addSchedule': 'Add schedule',
	'learning.route.moreMySchedules': 'More → My schedules',
	'learning.route.calendarCombined': 'Calendar → Combined',
	'learning.route.targetMonth': 'Target month',
	'learning.route.share': 'Share',
	'learning.route.pdf': 'PDF',
	'learning.route.today': 'Hoje',
	'learning.route.statistics': 'Statistics',
	'learning.route.salary': 'Pay & salary',
	'learning.route.notifications': 'Notifications',
	'learning.route.backup': 'Backup',
	'about.title': 'Sobre o app',
	'about.name': 'Minha Escala de Turnos',
	'about.tagline': 'Calendário de turnos para quem trabalha em escala.',
	'about.developer': 'Desenvolvedor',
	'about.privacy': 'Política de privacidade',
	'about.store': 'Página do app',

	// Privacy (folded from privacy/strings.ts)
	'privacy.settingsTitle': 'Privacidade',
	'privacy.consentTitle': 'Anúncios e análises',
	'privacy.consentBody':
		'O calendário de turnos funciona offline e sem conta. O app é gratuito. A análise do AppMetrica é ativada separadamente, só se você quiser.',
	'privacy.monetizationNotice':
		'O app é gratuito graças aos anúncios exibidos.',
	'privacy.adsLabel': 'Personalização de anúncios (Yandex)',
	'privacy.adsHelp':
		'Permite o tratamento de dados para anúncios mais relevantes onde o consentimento é exigido. Recusar a personalização nem sempre significa ficar sem anúncios: depende da política regional e dos recursos do SDK.',
	'privacy.analyticsLabel': 'Análises do app (AppMetrica)',
	'privacy.analyticsHelp':
		'Eventos técnicos sobre o uso dos recursos. Dados de pagamento, anotações, nomes de escalas e sua escala exata não são enviados.',
	'privacy.acceptAll': 'Permitir os dois',
	'privacy.declineOptional': 'Recusar o opcional',
	'privacy.continueWithAds': 'Continuar',
	'privacy.saveChoices': 'Salvar escolha',
	'privacy.policy': 'Política de privacidade',
	'privacy.changeConsent': 'Alterar escolha',
	'privacy.withdrawOptional': 'Revogar o tratamento opcional',
	'privacy.contact': 'Solicitação de dados / exclusão',
	'privacy.clearLocalData': 'Limpar dados locais do app',
	'privacy.clearConfirmTitle': 'Limpar dados locais?',
	'privacy.clearConfirmBody':
		'Serão removidos neste dispositivo: escalas, perfis, configurações de pagamento, notificações e a escolha de consentimento salva. PDFs/backups já exportados e dados nos servidores da Yandex não são apagados por esta ação.',
	'privacy.clearConfirmAction': 'Limpar',
	'privacy.persistError':
		'Não foi possível salvar a escolha. Tente novamente.',
	'privacy.vendorNote':
		'Desativar as análises do app não garante a ausência total de telemetria dentro do SDK de anúncios da Yandex.',
	'privacy.essentialWorks':
		'Os recursos principais do calendário funcionam sem as análises do app.',

	// PDF
	'pdf.title': 'Escala de turnos',
	'pdf.legend': 'Legenda',
	'pdf.legend.day': 'Dia',
	'pdf.legend.night': 'Noite',
	'pdf.legend.off': 'Folga',
	'pdf.legend.override': 'Alteração do dia',
	'pdf.stats': 'Resumo',
	'pdf.salary': 'Ganhos estimados',
	'pdf.footerDownload': 'Baixar o app',
	'pdf.shareSubject': 'Minha escala de turnos',

	// PDF summary semantics
	'pdf.summary.workShifts': 'Plantões',
	'pdf.summary.workHours': 'Horas de trabalho',
	'pdf.summary.offDays': 'Folgas',
	'pdf.summary.vacation': 'Férias',
	'pdf.summary.sick': 'Atestado',
	'pdf.summary.dayOff': 'Folga extra',
	'pdf.summary.extraShifts': 'Plantões extras',
	'pdf.summary.overtime': 'Hora extra',
	'pdf.commonOff': 'Folgas em comum: {count}',
	'pdf.combinedHint': 'Em cada célula: primeira linha — {primary}, segunda — {secondary}.',

	// Counts / plurals (templates with {count})
	'count.shifts.one': '{count} turno',
	'count.shifts.few': '{count} turnos',
	'count.shifts.many': '{count} turnos',
	'count.shifts.other': '{count} turnos',
	'count.hours.one': '{count} h',
	'count.hours.few': '{count} h',
	'count.hours.many': '{count} h',
	'count.hours.other': '{count} h',
	'count.daysOff.one': '{count} folga',
	'count.daysOff.few': '{count} folgas',
	'count.daysOff.many': '{count} folgas',
	'count.daysOff.other': '{count} folgas',

	// A11y
	'a11y.previousMonth': 'Mês anterior',
	'a11y.nextMonth': 'Próximo mês',
	'a11y.profileSwitcher': 'Seletor de escala',
	'a11y.openDay': 'Abrir o dia {date}',

	// ---------------------------------------------------------------
	// Screen wiring — copy used directly by UI screens and components
	// ---------------------------------------------------------------

	// Shared helpers
	'common.tomorrow': 'Amanhã',
	'common.saving': 'Salvando…',
	'common.wait': 'Aguarde…',
	'common.reset': 'Redefinir',
	'common.createScheduleFirst': 'Crie uma escala primeiro',
	'duration.hours': '{hours} h',
	'duration.minutes': '{minutes} min',
	'duration.hoursMinutes': '{hours} h {minutes} min',
	'count.days.one': '{count} dia',
	'count.days.few': '{count} dias',
	'count.days.many': '{count} dias',
	'count.days.other': '{count} dias',

	// Calendar extras
	'calendar.noWorkShifts': 'Não há turnos de trabalho no ciclo atual',
	'calendar.shareHintTitle': 'Compartilhe sua escala',
	'calendar.shareHintBody':
		'Abra o mês desejado e toque em “Compartilhar” para salvar ou enviar um PDF.',
	'calendar.shareUnavailable': 'Não foi possível abrir o menu de compartilhamento',
	'calendar.pdfFailed': 'Não foi possível criar o PDF',
	'calendar.creatingPdf': 'Criando PDF…',
	'calendar.backToToday': 'Voltar ao mês atual',
	'calendar.sharePdfA11y': 'Compartilhar escala em PDF',
	'calendar.scheduleOf': 'Escala: {name}',
	'calendar.combined': 'Conjunto',
	'calendar.combinedA11y': 'Calendário conjunto',
	'calendar.commonDaysOff': 'Folgas em comum: {count}',

	// Day details
	'day.edit': 'Editar dia',
	'day.restore': 'Voltar à escala',
	'day.worked': '{duration} trabalhadas',
	'day.breakLine': 'Intervalo: {duration}',
	'day.overtimeLine': 'Hora extra: {duration}',
	'day.overridden': 'Alterado manualmente',
	'day.overriddenA11y': 'alterado manualmente',

	// Short codes for one-day override types (calendar cells)
	'override.vacationShort': 'FÉR',
	'override.sickShort': 'ATE',
	'override.dayOffShort': 'FC',
	'override.extraShiftShort': 'TE',
	'override.overtimeShort': 'HE',
	'override.customShort': 'PE',

	// Today extras
	'today.createSchedule': 'Criar escala',
	'today.openCalendar': 'Abrir no calendário',
	'today.editToday': 'Editar hoje',
	'today.vacation': 'Hoje: férias',
	'today.sick': 'Hoje: atestado médico',
	'today.leave': 'Hoje: folga compensatória',
	'today.extraShift': 'Hoje: turno extra',
	'today.completed': 'O turno de hoje terminou',
	'today.now': 'Agora: {name}',
	'today.countdownStart': 'Começa em: {duration}',
	'today.countdownEnd': 'Termina em: {duration}',

	// Stats extras
	'stats.period.days7': '7 dias',
	'stats.period.days30': '30 dias',
	'stats.period.days90': '90 dias',
	'stats.period.all': 'Tudo',
	'stats.forPeriod': 'No período',
	'stats.dayShifts': 'Turnos diurnos',
	'stats.otherShifts': 'Outros',
	'stats.estimatedEarnings': 'Ganhos estimados',
	'stats.setupSalary': 'Configurar estimativa de pagamento',
	'stats.salaryPrimaryOnly':
		'A estimativa de pagamento está disponível para a escala principal',
	'stats.openCalendar': 'Abrir calendário',

	// About extras
	'about.description':
		'Calendário de escalas para trabalho em turnos. Os dados principais da escala ficam salvos neste dispositivo. SDKs de terceiros são usados para análises e anúncios — veja os detalhes na política de privacidade.',
	'about.openDeveloperSite': 'Abrir o site do desenvolvedor',
	'about.openPrivacy': 'Abrir a política de privacidade',
	'about.writeDeveloper': 'Escrever ao desenvolvedor',
	'about.otherApps': 'Nossos outros apps',

	// Profiles extras
	'profiles.deleteTitle': 'Excluir a escala “{name}”?',
	'profiles.deleteBody':
		'Os turnos e as alterações de dias desta escala serão excluídos.',
	'profiles.primary': 'Principal',
	'profiles.todayLine': 'Hoje: {short} · {name}',
	'profiles.renameTitle': 'Nome da escala',
	'profiles.fieldName': 'Nome',

	// My schedule extras
	'mySchedule.schedule': 'Escala',
	'mySchedule.type': 'Tipo',
	'mySchedule.customType': 'Escala personalizada',
	'mySchedule.resetPrimary': 'Redefinir escala principal',
	'mySchedule.resetTitle': 'Redefinir a escala principal?',
	'mySchedule.resetBody':
		'A escala principal será excluída. Você poderá criá-la de novo.',
	'mySchedule.resetHint':
		'Para redefinir a escala principal, primeiro exclua as outras em “Minhas escalas”.',

	// Notifications extras
	'notifications.lead':
		'Os lembretes valem para a escala principal: {name}',
	'notifications.permissionGranted': 'As notificações estão ativadas',
	'notifications.permissionPending':
		'A permissão será solicitada ao ativar os lembretes.',
	'notifications.when': 'Quando lembrar',
	'notifications.maxTwo': 'Você pode escolher até dois intervalos.',
	'notifications.custom': 'Personalizado',
	'notifications.customAmount': 'Número',
	'notifications.unit.minutes': 'minutos',
	'notifications.unit.hours': 'horas',
	'notifications.errorCustomRange':
		'Intervalo personalizado: de 15 minutos a 7 dias.',
	'notifications.errorNone': 'Escolha pelo menos um lembrete.',
	'notifications.errorSave':
		'Não foi possível salvar as configurações de notificações.',
	'notifications.reminderLine': 'Lembrete: {when}',
	'notifications.reminderPast':
		'O lembrete deste turno já passou.',
	'notifications.noUpcoming': 'Não há próximos turnos de trabalho',
	'notifications.captionEnabled': 'Os lembretes de turno estão ativados',
	'notifications.captionOne': 'Lembrete {offset} antes do turno ativado',
	'notifications.captionTwo':
		'Lembretes {first} e {second} antes do turno ativados',

	// Backup extras
	'backup.lead':
		'Salve suas escalas, pagamento e notificações em um arquivo JSON neste dispositivo ou restaure-os a partir de um backup anterior. Nenhuma nuvem é usada.',
	'backup.createSection': 'Criação',
	'backup.createHelp':
		'Você pode salvar o arquivo pelo menu Compartilhar do sistema.',
	'backup.create': 'Criar backup',
	'backup.restoreSection': 'Restauração',
	'backup.restoreHelp':
		'Escolha um arquivo JSON. Os dados atuais só são substituídos após a confirmação.',
	'backup.restoreFromFile': 'Restaurar de um arquivo',
	'backup.previewSection': 'Verificação do arquivo',
	'backup.previewFrom': 'Backup de {date}',
	'backup.previewProfiles': 'Escalas: {count}',
	'backup.previewPrimary': 'Principal: {name}',
	'backup.previewSalary': 'Pagamento: {value}',
	'backup.previewNotifications': 'Notificações: {value}',
	'backup.valueConfigured': 'configurado',
	'backup.valueNotConfigured': 'não configurado',
	'backup.valueOn': 'ativadas',
	'backup.valueOff': 'desativadas',
	'backup.replaceWarning': 'Os dados atuais serão substituídos.',
	'backup.restore': 'Restaurar',
	'backup.restoring': 'Restaurando…',
	'backup.createFirst': 'Crie pelo menos uma escala primeiro.',
	'backup.fileReady': 'Arquivo pronto: {fileName}',
	'backup.createFailed': 'Não foi possível criar o backup.',
	'backup.restoredStatus': 'Dados restaurados a partir do backup.',
	'backup.restoreConfirmTitle': 'Restaurar os dados?',
	'backup.restoreConfirmBody':
		'Os dados atuais serão substituídos. Esta ação não pode ser desfeita.',
	'backup.error.not_backup':
		'Este arquivo não é um backup do aplicativo',
	'backup.error.unsupported_version':
		'Esta versão de backup não é compatível',
	'backup.error.corrupt': 'O arquivo está corrompido',
	'backup.error.restore_failed': 'Não foi possível restaurar os dados',

	// Salary extras
	'salary.owner': 'Escala: {name}',
	'salary.intro':
		'Informe como você é pago. A estimativa é aproximada e depende dos dados que você inserir.',
	'salary.primaryOnly':
		'A estimativa de pagamento é calculada apenas para a escala principal.',
	'salary.estimated': 'Estimado',
	'salary.basePay': 'Pagamento base',
	'salary.disclaimerPayslip':
		'A estimativa é aproximada e não é um contracheque do empregador.',
	'salary.disclaimerExclusions':
		'Férias remuneradas, auxílio-doença, impostos e outros pagamentos não são considerados.',
	'salary.disclaimerLeave':
		'Férias e atestados médicos não entram no cálculo.',
	'salary.disableTitle': 'Desativar a estimativa?',
	'salary.disableBody':
		'O valor-base é mantido, mas os ganhos estimados ficam ocultos.',
	'salary.disableAction': 'Desativar',
	'salary.resetTitle': 'Redefinir configurações de pagamento?',
	'salary.resetBody':
		'O valor-base e os adicionais serão excluídos. A escala de turnos não muda.',
	'salary.method': 'Forma de pagamento',
	'salary.overtimeEnabled': 'Pagamento de hora extra',
	'salary.extraSection': 'Turno extra',
	'salary.disable': 'Desativar estimativa de pagamento',
	'salary.reset': 'Redefinir configurações de pagamento',
	'salary.preview.hourly': 'Com {rate}/h, um turno de 12 h ≈ {amount}',
	'salary.preview.hourlyNight': 'Noturno de 12 h ≈ {amount}',
	'salary.preview.shift': 'Turno ≈ {amount}',
	'salary.preview.shiftNight': 'Turno noturno ≈ {amount}',
	'money.error.rateZero': 'Informe um valor maior que zero.',
	'money.error.percentInvalid': 'Porcentagem inválida.',
	'money.error.percentTooLarge': 'A porcentagem é grande demais.',
	'money.error.multiplierInvalid': 'Coeficiente inválido.',

	// Edit day extras
	'editDay.scheduleLine': 'Pela escala: {title}',
	'editDay.kind.base': 'Manter conforme a escala',
	'editDay.kind.extraShift': 'Turno extra',
	'editDay.kind.custom': 'Outro',
	'editDay.startTime': 'Hora de início',
	'editDay.endTime': 'Hora de término',
	'editDay.overtimeHours': 'Hora extra (horas)',
	'editDay.overtimeMinutes': 'Hora extra (minutos)',
	'editDay.customNamePlaceholder': 'Cobertura',
	'editDay.customShort': 'Abreviação',
	'editDay.customShortPlaceholder': 'CB',
	'editDay.nonWork': 'Sem trabalho',
	'editDay.error.date': 'Data inválida.',
	'editDay.error.noteLength': 'A nota deve ter no máximo {max} caracteres.',
	'editDay.error.overtimeRequired': 'Informe a duração da hora extra.',
	'editDay.error.overtimeMax': 'A hora extra não pode passar de 24 horas.',
	'editDay.error.nameRequired': 'Informe um nome.',
	'editDay.error.nameLength': 'O nome deve ter no máximo {max} caracteres.',
	'editDay.error.shortRequired': 'Informe uma abreviação.',
	'editDay.error.shortLength':
		'A abreviação deve ter de {min} a {max} caracteres.',
	'editDay.error.timesRequired': 'Informe o horário de início e de término.',
	'editDay.error.breakInvalid': 'O intervalo deve ser um número inteiro de minutos.',

	// Onboarding extras
	'onboarding.profileName.question': 'Para quem é esta escala?',
	'onboarding.profileName.examples':
		'Por exemplo: Parceiro(a), Bico, Segundo emprego.',
	'onboarding.profileName.fieldLabel': 'Nome',
	'onboarding.profileName.examplePlaceholder': 'Parceiro(a)',
	'onboarding.startDate.question': 'Quando seu ciclo começa?',
	'onboarding.startDate.hintDayNight':
		'Para {cycle}, escolha o primeiro dia do turno diurno.',
	'onboarding.startDate.firstElement': 'o primeiro item',
	'onboarding.combinedHint.title': 'Compare as escalas',
	'onboarding.combinedHint.body':
		'Abra “Calendário” → “Conjunto” para ver os turnos lado a lado e encontrar folgas em comum.',
	'onboarding.nav.newSchedule': 'Nova escala',

	// Custom cycle builder
	'custom.title': 'Monte seu ciclo',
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
'preset.customCard': 'Escala personalizada',
	'preset.customCardBody': 'Monte você mesmo a sequência de turnos.',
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
	'preset.search': 'Buscar escalas',
	'preset.searchPlaceholder': 'Nome, alias ou padrão…',
	'preset.category.all': 'Todas',
	'preset.category.popular': 'Populares',
	'preset.category.fixed': 'Ciclos fixos',
	'preset.category.rotating': 'Rotação dia/noite',
	'preset.category.extended': 'Plantões longos',
	'preset.category.weekly': 'Semanais',
	'preset.cycleLength': 'Ciclo de {count} dias',
	'preset.typicalHours': 'Plantão típico ~{hours} h',
	'onboarding.cyclePosition.title': 'Qual dia do ciclo é a data de início?',
	'onboarding.cyclePosition.help': 'Toque no dia do padrão que corresponde à sua data de início.',
	'onboarding.cyclePosition.day': 'Dia {index}: {label}',
	'shift.afternoon': 'Tarde',
	'shift.afternoonShort': 'T',
	'shift.afternoonTitle': 'Turno da tarde',
	'shift.morningShort': 'M',
	'shift.morningTitle': 'Turno da manhã',
	'shift.duty24': 'Plantão 24 h',
	'shift.duty24Short': '24',
	'shift.duty24Title': 'Plantão de 24 horas',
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
	'widget.setupRequired': 'Abra o app para configurar sua escala',
	'widget.openApp': 'Abrir app',
	'widget.expired': 'Abra o app para atualizar o widget',
	'widget.tomorrow': 'Amanhã',
	'widget.today': 'Hoje',
	'widget.noProfile': 'Sem perfil',
	'widget.profileDeleted': 'Perfil removido — escolha outro nas configurações do widget',
	'widget.picker.small': 'Turno — Hoje',
	'widget.picker.compact': 'Turno — Próximos',
	'widget.picker.monthly': 'Turno — Mês',
	// End Phase 5.2 Android widgets

	// Phase 5.3 compare schedules
	'compare.title': 'Comparar escalas',
	'compare.scheduleDayDisclaimer':
		'Comparação por dias civis da escala — não por minutos livres. Turnos noturnos ou longos podem cruzar o dia civil.',
	'compare.needTwoProfiles':
		'É preciso ter duas escalas para comparar. Crie outro perfil — não é necessário digitar o mesmo ciclo de novo.',
	'compare.createProfile': 'Criar escala',
	'compare.openProfiles': 'Minhas escalas',
	'compare.profileA': 'Primeira escala',
	'compare.profileB': 'Segunda escala',
	'compare.selectProfileA': 'Selecionar primeira escala: {name}',
	'compare.selectProfileB': 'Selecionar segunda escala: {name}',
	'compare.swap': 'Trocar',
	'compare.pickTwo': 'Escolha duas escalas diferentes.',
	'compare.prevMonth': 'Mês anterior',
	'compare.nextMonth': 'Próximo mês',
	'compare.today': 'Voltar a este mês',
	'compare.legend': 'A célula mostra {a} / {b} (abreviações)',
	'compare.legendCommonOff':
		'Destaque verde — folga programada em comum (não atestado).',
	'compare.statsTitle': 'Este mês',
	'compare.stats.commonOff': 'Folgas programadas em comum: {count}',
	'compare.stats.bothWork': 'Ambos trabalham: {count}',
	'compare.stats.onlyFirst': 'Só {name} trabalha: {count}',
	'compare.stats.onlySecond': 'Só {name} trabalha: {count}',
	'compare.stats.nextCommonOff': 'Próxima folga em comum: {date}',
	'compare.stats.nextCommonOffNone':
		'Nenhuma folga em comum nos próximos {days} dias',
	'compare.stats.nextBlock':
		'Próximo bloco de folgas em comum: {start}–{end} ({count} dias)',
	'compare.dayTitle': 'Dia {date}',
	'compare.category.bothOff': 'Folga programada em comum',
	'compare.category.bothWork': 'Ambos trabalham',
	'compare.category.onlyFirst': 'Só a primeira escala trabalha',
	'compare.category.onlySecond': 'Só a segunda escala trabalha',
	'compare.category.mixed':
		'Status não trabalhados diferentes (ex.: atestado e folga)',
	'compare.overnight': 'O turno cruza a meia-noite',
	'compare.override': 'Alteração manual: {type}',
	'compare.vacation': 'Férias',
	'compare.sick': 'Atestado (não conta como folga em comum)',
	// End Phase 5.3 compare schedules

	// End Phase 5.1 international templates

}
