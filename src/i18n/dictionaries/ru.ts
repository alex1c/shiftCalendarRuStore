/**
 * Russian message catalog — semantic baseline for all locales.
 * Keep keys stable; translate values in sibling catalogs.
 */
export const ru = {
	// Tabs
	'tabs.calendar': 'Календарь',
	'tabs.today': 'Сегодня',
	'tabs.stats': 'Статистика',
	'tabs.more': 'Ещё',

	// Common
	'common.back': 'Назад',
	'common.cancel': 'Отмена',
	'common.save': 'Сохранить',
	'common.delete': 'Удалить',
	'common.edit': 'Изменить',
	'common.close': 'Закрыть',
	'common.done': 'Готово',
	'common.yes': 'Да',
	'common.no': 'Нет',
	'common.loading': 'Загрузка…',
	'common.error': 'Ошибка',
	'common.retry': 'Повторить',
	'common.continue': 'Продолжить',
	'common.next': 'Далее',
	'common.skip': 'Пропустить',
	'common.clear': 'Очистить',
	'common.add': 'Добавить',
	'common.create': 'Создать',
	'common.share': 'Поделиться',
	'common.today': 'Сегодня',
	'common.version': 'Версия {version}',
	'common.ok': 'Понятно',
	'common.openSettings': 'Открыть настройки',

	// Language / preferences
	'language.title': 'Язык',
	'language.system': 'Как в системе',
	'language.section': 'Язык приложения',
	'language.help':
		'Язык интерфейса не влияет на регион рекламы и согласие.',
	'weekStart.title': 'Первый день недели',
	'weekStart.locale': 'По локали',
	'weekStart.monday': 'Понедельник',
	'weekStart.sunday': 'Воскресенье',
	'weekStart.help':
		'Меняет только отображение сетки. Цикл смен не сдвигается.',
	'currency.title': 'Валюта оценок',
	'currency.help':
		'Только отображение и ввод. Курсы не конвертируются; суммы не пересчитываются.',
	'currency.disclaimer':
		'Оценка заработка — не расчёт зарплаты и не бухгалтерский документ.',

	'currency.changeConfirmTitle': 'Сменить валюту?',
	'currency.changeConfirmBody': 'Суммы в настройках оплаты не конвертируются. Числа останутся теми же, но будут показаны как {code}.',
	// More menu
	'more.title': 'Ещё',
	'more.profiles': 'Мои графики',
	'more.mySchedule': 'Мой график',
	'more.compare': 'Сравнить графики',
	'more.salary': 'Оплата и зарплата',
	'more.notifications': 'Уведомления',
	'more.backup': 'Резервная копия',
	'more.learning': 'Обучение',
	'more.privacy': 'Конфиденциальность',
	'more.about': 'О приложении',
	'more.language': 'Язык и формат',

	// Calendar
	'calendar.share': 'Поделиться',
	'calendar.today': 'Сегодня',
	'calendar.nextShift': 'Следующая смена: {when}',
	'calendar.monthSummary': '{shifts} • {hours} • {daysOff}',
	'calendar.shareTitle': 'Поделиться графиком',
	'calendar.shareFormat': 'Выберите формат',
	'calendar.sharePdf': 'PDF',
	'calendar.shareImage': 'Изображение',
	'calendar.empty': 'Добавьте график, чтобы видеть смены.',
	'calendar.compareSchedules': 'Сравнить два графика',

	// Today
	'today.title': 'Сегодня',
	'today.dayOff': 'Сегодня — выходной',
	'today.prefix': 'Сегодня — {name}',
	'today.next': 'Следующая смена',
	'today.hours': 'Часы',
	'today.note': 'Заметка',

	// Stats
	'stats.title': 'Статистика',
	'stats.period.week': 'Неделя',
	'stats.period.month': 'Месяц',
	'stats.period.quarter': 'Квартал',
	'stats.period.year': 'Год',
	'stats.workDays': 'Рабочие дни',
	'stats.daysOff': 'Выходные',
	'stats.hours': 'Часы',
	'stats.nightShifts': 'Ночные',
	'stats.overtime': 'Переработки',
	'stats.extraShifts': 'Доп. смены',
	'stats.empty': 'Нет данных за период.',

	// Profiles
	'profiles.title': 'Мои графики',
	'profiles.add': 'Добавить график',
	'profiles.rename': 'Переименовать',
	'profiles.delete': 'Удалить график',
	'profiles.deleteConfirmTitle': 'Удалить график?',
	'profiles.deleteConfirmBody':
		'График и его исключения будут удалены с этого устройства.',
	'profiles.active': 'Активный',
	'profiles.empty': 'Пока один основной график.',
	'profiles.namePlaceholder': 'Имя графика',
	'profiles.limit': 'Достигнут лимит графиков.',

	// My schedule
	'mySchedule.title': 'Мой график',
	'mySchedule.cycle': 'Цикл',
	'mySchedule.startDate': 'Начало цикла',
	'mySchedule.editCycle': 'Изменить цикл',
	'mySchedule.rebuild': 'Собрать заново',

	// Edit day
	'editDay.title': 'День',
	'editDay.type': 'Тип дня',
	'editDay.note': 'Заметка',
	'editDay.notePlaceholder': 'Необязательно',
	'editDay.save': 'Сохранить день',
	'editDay.clearOverride': 'Сбросить к циклу',
	'editDay.overtime': 'Переработка (мин)',
	'editDay.customName': 'Название',
	'editDay.times': 'Время',
	'editDay.break': 'Перерыв (мин)',

	// Override types
	'override.work': 'Рабочий день',
	'override.off': 'Выходной',
	'override.vacation': 'Отпуск',
	'override.sick': 'Больничный',
	'override.dayOff': 'Отгул',
	'override.extraShift': 'Дополнительная смена',
	'override.overtime': 'Переработка',
	'override.custom': 'Свой день',

	// Shift kinds / defaults (display only; IDs stay language-neutral)
	'shift.day': 'Дневная',
	'shift.night': 'Ночная',
	'shift.off': 'Выходной',
	'shift.dayShort': 'Д',
	'shift.nightShort': 'Н',
	'shift.offShort': 'В',
	'shift.dayTitle': 'Дневная смена',
	'shift.nightTitle': 'Ночная смена',
	'shift.evening': 'Вечерняя',
	'shift.morning': 'Утренняя',
	'shift.custom': 'Своя смена',

	// Presets
	'preset.custom': 'Свой цикл',
	'preset.howYouWork': 'Как вы работаете?',
	'preset.choose': 'Выберите свой график. Его всегда можно изменить позже.',

	// Onboarding
	'onboarding.profileName.title': 'Имя графика',
	'onboarding.profileName.help': 'Например: «Я» или «Партнёр».',
	'onboarding.profileName.placeholder': 'Я',
	'onboarding.startDate.title': 'Начало цикла',
	'onboarding.startDate.help':
		'Выберите день, который соответствует первому элементу выбранного цикла.',
	'onboarding.startDate.hint':
		'Для графика {cycle} укажите день, который соответствует «{first}».',
	'onboarding.startDate.hint22':
		'Для графика {cycle} укажите первый день первой дневной смены.',
	'onboarding.startDate.change': 'Изменить дату',
	'onboarding.confirm.title': 'Подтверждение',
	'onboarding.confirm.schedule': 'Ваш график',
	'onboarding.confirm.start': 'Начало цикла: {date}',
	'onboarding.confirm.create': 'Создать календарь',
	'onboarding.done.title': 'Готово',
	'onboarding.done.body':
		'Другие возможности всегда доступны в «Ещё» → «Обучение».',
	'onboarding.custom.title': 'Свой цикл',
	'onboarding.custom.add': 'Добавить элемент',
	'onboarding.custom.editor': 'Смена',
	'onboarding.cycleItem.title': 'Элемент цикла',

	// Cycle item editor
	'onboarding.cycleItem.missing': 'Смена уже удалена.',
	'onboarding.cycleItem.back': 'Назад',
	'onboarding.cycleItem.step': 'Смена {index}',
	'onboarding.cycleItem.noHours': 'Без рабочего времени',
	'onboarding.cycleItem.replaceWith': 'Заменить на',
	'onboarding.cycleItem.day': 'Дневная',
	'onboarding.cycleItem.night': 'Ночная',
	'onboarding.cycleItem.off': 'Выходной',
	'onboarding.cycleItem.custom': 'Своя смена',
	'onboarding.cycleItem.editParams': 'Изменить параметры',
	'onboarding.cycleItem.delete': 'Удалить элемент',

	// Salary
	'salary.title': 'Оплата и зарплата',
	'salary.settings': 'Настройки оплаты',
	'salary.estimate': 'Оценка заработка',
	'salary.enabled': 'Показывать оценку',
	'salary.mode.hourly': 'Почасовая',
	'salary.mode.shift': 'За смену',
	'salary.hourlyRate': 'Ставка в час',
	'salary.shiftRate': 'Ставка за смену',
	'salary.nightBonus': 'Доплата за ночь',
	'salary.nightBonusPercent': 'Процент ночной доплаты',
	'salary.overtime': 'Переработка',
	'salary.overtimeMultiplier': 'Коэффициент переработки',
	'salary.overtimeHourly': 'Ставка переработки (час)',
	'salary.extraShiftMultiplier': 'Коэффициент доп. смены',
	'salary.regular': 'Основные смены',
	'salary.night': 'Ночные доплаты',
	'salary.overtimePay': 'Переработки',
	'salary.extra': 'Доп. смены',
	'salary.total': 'Итого (оценка)',
	'salary.empty': 'Включите оплату в настройках, чтобы видеть оценку.',
	'salary.save': 'Сохранить настройки',

	// Money validation
	'money.error.empty': 'Укажите сумму.',
	'money.error.invalid': 'Некорректная сумма.',
	'money.error.negative': 'Сумма не может быть отрицательной.',
	'money.error.tooLarge': 'Слишком большая сумма.',
	'money.error.percent': 'Укажите процент.',
	'money.error.multiplier': 'Коэффициент должен быть от 1 до 5.',

	// Notifications
	'notifications.title': 'Уведомления',
	'notifications.enable': 'Напоминания о сменах',
	'notifications.offsets': 'За сколько напоминать',
	'notifications.offset.24h': 'За 24 часа',
	'notifications.offset.12h': 'За 12 часов',
	'notifications.offset.2h': 'За 2 часа',
	'notifications.offset.1h': 'За 1 час',
	'notifications.permission': 'Разрешение на уведомления',
	'notifications.permissionDenied':
		'Разрешите уведомления в настройках системы.',
	'notifications.channelName': 'Напоминания о сменах',
	'notifications.channelDesc': 'Локальные напоминания перед началом смены.',
	'notifications.reminderTitle': 'Смена {when}',
	'notifications.reminderBody': '{shift} · начало в {time}',
	'notifications.upcoming': 'Ближайшие',
	'notifications.empty': 'Нет ближайших рабочих смен для напоминаний.',
	'notifications.save': 'Сохранить',

	// Backup
	'backup.title': 'Резервная копия',
	'backup.export': 'Экспортировать',
	'backup.import': 'Импортировать',
	'backup.exportDone': 'Копия сохранена.',
	'backup.importDone': 'Данные восстановлены.',
	'backup.importConfirmTitle': 'Заменить локальные данные?',
	'backup.importConfirmBody':
		'Текущие графики и настройки на устройстве будут заменены данными из файла.',
	'backup.error': 'Не удалось выполнить операцию с копией.',
	'backup.help':
		'Файл копии не зависит от языка интерфейса и переносится между устройствами.',

	// Learning / about
	'learning.title': 'Обучение',

	// Learning tutorial body
	'learning.lead': 'Краткий справочник по основным возможностям. Открывайте его в любое время — данные графика не меняются.',
	'learning.pathLabel': 'Путь: {path}',
	'learning.section.your_schedule.title': 'Ваш график',
	'learning.section.your_schedule.p1': 'Выберите готовый график или создайте свой цикл смен. Укажите дату начала — приложение автоматически рассчитает календарь вперёд и назад.',
	'learning.section.your_schedule.p2': 'Цикл повторяется снова и снова: не нужно вводить каждый месяц вручную.',
	'learning.section.your_schedule.b1': 'Готовые варианты: 2/2, 3/3, 5/2, День → Ночь → 48',
	'learning.section.your_schedule.b2': 'Или свой цикл под вашу работу',
	'learning.section.calendar.title': 'Календарь',
	'learning.section.calendar.p1': 'На дне видно тип смены: Д — дневная, Н — ночная, В — выходной.',
	'learning.section.calendar.p2': 'Нажмите на день, чтобы увидеть смену, время работы и длительность.',
	'learning.section.calendar.b1': 'Стрелки меняют месяц, кнопка «Сегодня» возвращает к текущей дате',
	'learning.section.calendar.b2': 'Под календарём — карточка дня, следующая смена и итог месяца',
	'learning.section.edit_day.title': 'Изменить отдельный день',
	'learning.section.edit_day.p1': 'Изменение одного дня не сдвигает основной цикл.',
	'learning.section.edit_day.p2': '«Вернуть по графику» удаляет ручное изменение и снова показывает смену из цикла.',
	'learning.section.edit_day.b1': 'Дневная, ночная, выходной',
	'learning.section.edit_day.b2': 'Отпуск, больничный, отгул',
	'learning.section.edit_day.b3': 'Дополнительная смена, переработка, другой вариант',
	'learning.section.edit_day.b4': 'Можно добавить заметку',
	'learning.section.family_schedules.title': 'Графики семьи',
	'learning.section.family_schedules.p1': 'Добавьте график мужа, жены, другого близкого или второй работы. Каждый график хранится отдельно — со своим циклом и изменениями.',
	'learning.section.family_schedules.p2': 'Это несколько графиков внутри этого приложения на устройстве. Они не синхронизируются с другими телефонами.',
	'learning.section.family_schedules.b1': 'Примеры названий: Я, Марина, Подработка',
	'learning.section.combined_calendar.title': 'Совместный календарь',
	'learning.section.combined_calendar.p1': 'Сравните два графика на одном календаре и быстро найдите дни, когда вы оба свободны.',
	'learning.section.combined_calendar.p2': 'Сначала добавьте второй график. Затем откройте совместный режим в календаре.',
	'learning.section.combined_calendar.p3': 'В одной дате видны обе смены, есть легенда профилей, считаются общие выходные. Учитываются ручные изменения дней, включая отпуск и дополнительные смены.',
	'learning.section.share_schedule.title': 'Поделиться графиком',
	'learning.section.share_schedule.p1': 'Откройте нужный месяц и нажмите «Поделиться». Приложение создаст PDF, который можно сохранить или отправить через другое приложение.',
	'learning.section.share_schedule.p2': 'Экспортируется выбранный месяц, а не обязательно текущий. Ручные изменения учитываются.',
	'learning.section.share_schedule.p3': 'Можно поделиться графиком другого профиля. В режиме «Совместный» PDF включает два графика и общие выходные.',
	'learning.section.today.title': 'Сегодня',
	'learning.section.today.p1': 'Экран «Сегодня» показывает текущую смену, сколько осталось до начала или до конца, следующую смену и завтра.',
	'learning.section.today.p2': 'Отсюда можно изменить сегодняшний день или открыть его в календаре.',
	'learning.section.statistics.title': 'Статистика',
	'learning.section.statistics.p1': 'Выберите период и посмотрите, сколько смен и часов уже накопилось.',
	'learning.section.statistics.b1': 'Периоды: 7 дней, 30 дней, 90 дней, месяц, год, всё',
	'learning.section.statistics.b2': 'Считаются смены, часы, дневные и ночные, выходные',
	'learning.section.statistics.b3': 'Отдельно: отпуск, больничный, доп. смены, переработка',
	'learning.section.salary.title': 'Расчёт зарплаты',
	'learning.section.salary.p1': 'Укажите почасовую ставку или ставку за смену, ночную надбавку, переработку и дополнительную смену.',
	'learning.section.salary.p2': 'Расчёт ориентировочный и не является расчётным листком работодателя.',
	'learning.section.salary.p3': 'Отпускные, больничные выплаты и налоги приложение не считает.',
	'learning.section.notifications.title': 'Уведомления',
	'learning.section.notifications.p1': 'Можно выбрать время напоминания о смене — максимум два напоминания.',
	'learning.section.notifications.p2': 'Уведомления относятся к основному графику. Чтобы они работали, нужно разрешить их в Android.',
	'learning.section.backup.title': 'Резервная копия',
	'learning.section.backup.p1': 'Создайте резервную копию перед сменой телефона или важными изменениями.',
	'learning.section.backup.p2': 'Сохраняются графики, ручные изменения, зарплата и настройки уведомлений.',
	'learning.section.backup.p3': 'Восстановление заменяет текущие данные данными из резервной копии.',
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
	'about.title': 'О приложении',
	'about.name': 'Мой график смен',
	'about.tagline': 'Календарь смен для сменной работы.',
	'about.developer': 'Разработчик',
	'about.privacy': 'Политика конфиденциальности',
	'about.store': 'Страница приложения',

	// Privacy (folded from privacy/strings.ts)
	'privacy.settingsTitle': 'Конфиденциальность',
	'privacy.consentTitle': 'Реклама и аналитика',
	'privacy.consentBody':
		'Календарь смен работает офлайн без аккаунта. Приложение бесплатное. Аналитика AppMetrica включается отдельно по желанию.',
	'privacy.monetizationNotice':
		'Приложение предоставляется бесплатно благодаря показу рекламы.',
	'privacy.adsLabel': 'Персонализация рекламы (Yandex)',
	'privacy.adsHelp':
		'Разрешает обработку данных для более релевантной рекламы там, где это требует согласие. Отказ от персонализации не всегда означает отсутствие любой рекламы — зависит от региональной политики и возможностей SDK.',
	'privacy.analyticsLabel': 'Аналитика приложения (AppMetrica)',
	'privacy.analyticsHelp':
		'Технические события об использовании функций. Зарплата, заметки, имена профилей и точный график не отправляются.',
	'privacy.acceptAll': 'Разрешить оба',
	'privacy.declineOptional': 'Отклонить необязательное',
	'privacy.continueWithAds': 'Продолжить',
	'privacy.saveChoices': 'Сохранить выбор',
	'privacy.policy': 'Политика конфиденциальности',
	'privacy.changeConsent': 'Изменить выбор',
	'privacy.withdrawOptional': 'Отозвать необязательную обработку',
	'privacy.contact': 'Запрос по данным / удалению',
	'privacy.clearLocalData': 'Очистить локальные данные приложения',
	'privacy.clearConfirmTitle': 'Очистить локальные данные?',
	'privacy.clearConfirmBody':
		'Будут удалены графики, профили, настройки зарплаты, уведомления и сохранённый выбор согласия на этом устройстве. Уже экспортированные PDF/backup и данные на серверах Yandex этим действием не удаляются.',
	'privacy.clearConfirmAction': 'Очистить',
	'privacy.persistError': 'Не удалось сохранить выбор. Повторите попытку.',
	'privacy.vendorNote':
		'Отключение аналитики приложения не гарантирует полное отсутствие телеметрии внутри рекламного SDK Yandex.',
	'privacy.essentialWorks':
		'Основные функции календаря доступны без аналитики приложения.',

	// PDF
	'pdf.title': 'График смен',
	'pdf.legend': 'Обозначения',
	'pdf.legend.day': 'День',
	'pdf.legend.night': 'Ночь',
	'pdf.legend.off': 'Выходной',
	'pdf.legend.override': 'Изменение дня',
	'pdf.stats': 'Сводка',
	'pdf.salary': 'Оценка заработка',
	'pdf.footerDownload': 'Скачать приложение',
	'pdf.shareSubject': 'Мой график смен',

	// PDF summary semantics
	'pdf.summary.workShifts': 'Смен',
	'pdf.summary.workHours': 'Рабочих часов',
	'pdf.summary.offDays': 'Выходных',
	'pdf.summary.vacation': 'Отпуск',
	'pdf.summary.sick': 'Больничный',
	'pdf.summary.dayOff': 'Отгул',
	'pdf.summary.extraShifts': 'Доп. смены',
	'pdf.summary.overtime': 'Переработка',
	'pdf.commonOff': 'Общие выходные: {count}',
	'pdf.combinedHint': 'В каждой ячейке: первая строка — {primary}, вторая — {secondary}.',

	// Counts / plurals (templates with {count})
	'count.shifts.one': '{count} смена',
	'count.shifts.few': '{count} смены',
	'count.shifts.many': '{count} смен',
	'count.shifts.other': '{count} смен',
	'count.hours.one': '{count} ч',
	'count.hours.few': '{count} ч',
	'count.hours.many': '{count} ч',
	'count.hours.other': '{count} ч',
	'count.daysOff.one': '{count} выходной',
	'count.daysOff.few': '{count} выходных',
	'count.daysOff.many': '{count} выходных',
	'count.daysOff.other': '{count} выходных',

	// A11y
	'a11y.previousMonth': 'Предыдущий месяц',
	'a11y.nextMonth': 'Следующий месяц',
	'a11y.profileSwitcher': 'Выбор графика',
	'a11y.openDay': 'Открыть день {date}',

	// ---------------------------------------------------------------
	// Screen wiring — copy used directly by UI screens and components
	// ---------------------------------------------------------------

	// Shared helpers
	'common.tomorrow': 'Завтра',
	'common.saving': 'Сохранение…',
	'common.wait': 'Подождите…',
	'common.reset': 'Сбросить',
	'common.createScheduleFirst': 'Сначала создайте график',
	'duration.hours': '{hours} ч',
	'duration.minutes': '{minutes} мин',
	'duration.hoursMinutes': '{hours} ч {minutes} мин',
	'count.days.one': '{count} день',
	'count.days.few': '{count} дня',
	'count.days.many': '{count} дней',
	'count.days.other': '{count} дней',

	// Calendar extras
	'calendar.noWorkShifts': 'Рабочих смен в текущем цикле нет',
	'calendar.shareHintTitle': 'Поделитесь графиком',
	'calendar.shareHintBody':
		'Откройте нужный месяц и нажмите «Поделиться», чтобы сохранить или отправить PDF.',
	'calendar.shareUnavailable': 'Не удалось открыть меню «Поделиться»',
	'calendar.pdfFailed': 'Не удалось создать PDF',
	'calendar.creatingPdf': 'Создаём PDF…',
	'calendar.backToToday': 'Вернуться к текущему месяцу',
	'calendar.sharePdfA11y': 'Поделиться графиком PDF',
	'calendar.scheduleOf': 'График: {name}',
	'calendar.combined': 'Совместный',
	'calendar.combinedA11y': 'Совместный календарь',
	'calendar.commonDaysOff': 'Общие выходные: {count}',

	// Day details
	'day.edit': 'Изменить день',
	'day.restore': 'Вернуть по графику',
	'day.worked': '{duration} работы',
	'day.breakLine': 'Перерыв: {duration}',
	'day.overtimeLine': 'Переработка: {duration}',
	'day.overridden': 'Изменено вручную',
	'day.overriddenA11y': 'изменено вручную',

	// Short codes for one-day override types (calendar cells)
	'override.vacationShort': 'ОТП',
	'override.sickShort': 'Б',
	'override.dayOffShort': 'ОТГ',
	'override.extraShiftShort': 'ДС',
	'override.overtimeShort': 'ПР',
	'override.customShort': 'ДР',

	// Today extras
	'today.createSchedule': 'Создать график',
	'today.openCalendar': 'Открыть в календаре',
	'today.editToday': 'Изменить сегодня',
	'today.vacation': 'Сегодня — отпуск',
	'today.sick': 'Сегодня — больничный',
	'today.leave': 'Сегодня — отгул',
	'today.extraShift': 'Сегодня — дополнительная смена',
	'today.completed': 'Сегодня смена завершена',
	'today.now': 'Сейчас — {name}',
	'today.countdownStart': 'До начала: {duration}',
	'today.countdownEnd': 'До конца: {duration}',

	// Stats extras
	'stats.period.days7': '7 дней',
	'stats.period.days30': '30 дней',
	'stats.period.days90': '90 дней',
	'stats.period.all': 'Всё',
	'stats.forPeriod': 'За период',
	'stats.dayShifts': 'Дневные',
	'stats.otherShifts': 'Другие',
	'stats.estimatedEarnings': 'Расчётный заработок',
	'stats.setupSalary': 'Настроить расчёт зарплаты',
	'stats.salaryPrimaryOnly':
		'Расчёт зарплаты доступен для основного графика',
	'stats.openCalendar': 'Открыть календарь',

	// About extras
	'about.description':
		'Календарь рабочих графиков для сменной работы. Основные данные графика хранятся на этом устройстве. Для аналитики и рекламы используются сторонние SDK — подробности в политике конфиденциальности.',
	'about.openDeveloperSite': 'Открыть сайт разработчика',
	'about.openPrivacy': 'Открыть политику конфиденциальности',
	'about.writeDeveloper': 'Написать разработчику',
	'about.otherApps': 'Другие наши программы',

	// Profiles extras
	'profiles.deleteTitle': 'Удалить график «{name}»?',
	'profiles.deleteBody':
		'Смены и изменения этого графика будут удалены.',
	'profiles.primary': 'Основной',
	'profiles.todayLine': 'Сегодня: {short} · {name}',
	'profiles.renameTitle': 'Имя графика',
	'profiles.fieldName': 'Название',

	// My schedule extras
	'mySchedule.schedule': 'График',
	'mySchedule.type': 'Тип',
	'mySchedule.customType': 'Свой график',
	'mySchedule.resetPrimary': 'Сбросить основной график',
	'mySchedule.resetTitle': 'Сбросить основной график?',
	'mySchedule.resetBody':
		'Основной график будет удалён. Вы сможете создать его заново.',
	'mySchedule.resetHint':
		'Чтобы сбросить основной график, сначала удалите остальные в разделе «Мои графики».',

	// Notifications extras
	'notifications.lead':
		'Напоминания относятся к основному графику: {name}',
	'notifications.permissionGranted': 'Уведомления включены',
	'notifications.permissionPending':
		'Разрешение будет запрошено при включении напоминаний.',
	'notifications.when': 'Когда напоминать',
	'notifications.maxTwo': 'Можно выбрать до двух интервалов.',
	'notifications.custom': 'Свой вариант',
	'notifications.customAmount': 'Число',
	'notifications.unit.minutes': 'минуты',
	'notifications.unit.hours': 'часы',
	'notifications.errorCustomRange':
		'Свой интервал: от 15 минут до 7 дней.',
	'notifications.errorNone': 'Выберите хотя бы одно напоминание.',
	'notifications.errorSave':
		'Не удалось сохранить настройки уведомлений.',
	'notifications.reminderLine': 'Напоминание: {when}',
	'notifications.reminderPast':
		'Напоминание для этой смены уже в прошлом.',
	'notifications.noUpcoming': 'Предстоящих рабочих смен нет',
	'notifications.captionEnabled': 'Напоминания о сменах включены',
	'notifications.captionOne': 'Напоминание за {offset} включено',
	'notifications.captionTwo':
		'Напоминания за {first} и {second} включены',

	// Backup extras
	'backup.lead':
		'Сохраните графики, оплату и уведомления в JSON-файл на устройстве или восстановите их из ранее созданной копии. Облако не используется.',
	'backup.createSection': 'Создание',
	'backup.createHelp':
		'Файл можно сохранить через системное меню «Поделиться».',
	'backup.create': 'Создать резервную копию',
	'backup.restoreSection': 'Восстановление',
	'backup.restoreHelp':
		'Выберите JSON-файл. Текущие данные будут заменены только после подтверждения.',
	'backup.restoreFromFile': 'Восстановить из файла',
	'backup.previewSection': 'Проверка файла',
	'backup.previewFrom': 'Резервная копия от {date}',
	'backup.previewProfiles': 'Графиков: {count}',
	'backup.previewPrimary': 'Основной: {name}',
	'backup.previewSalary': 'Зарплата: {value}',
	'backup.previewNotifications': 'Уведомления: {value}',
	'backup.valueConfigured': 'настроена',
	'backup.valueNotConfigured': 'не настроена',
	'backup.valueOn': 'включены',
	'backup.valueOff': 'выключены',
	'backup.replaceWarning': 'Текущие данные будут заменены.',
	'backup.restore': 'Восстановить',
	'backup.restoring': 'Восстановление…',
	'backup.createFirst': 'Сначала создайте хотя бы один график.',
	'backup.fileReady': 'Файл готов: {fileName}',
	'backup.createFailed': 'Не удалось создать резервную копию.',
	'backup.restoredStatus': 'Данные восстановлены из резервной копии.',
	'backup.restoreConfirmTitle': 'Восстановить данные?',
	'backup.restoreConfirmBody':
		'Текущие данные будут заменены. Это действие нельзя отменить.',
	'backup.error.not_backup':
		'Файл не является резервной копией приложения',
	'backup.error.unsupported_version':
		'Версия резервной копии не поддерживается',
	'backup.error.corrupt': 'Файл повреждён',
	'backup.error.restore_failed': 'Не удалось восстановить данные',

	// Salary extras
	'salary.owner': 'График: {name}',
	'salary.intro':
		'Укажите способ оплаты. Расчёт является ориентировочным и зависит от введённых вами данных.',
	'salary.primaryOnly':
		'Расчёт зарплаты считается только для основного графика.',
	'salary.estimated': 'Расчётно',
	'salary.basePay': 'Основная оплата',
	'salary.disclaimerPayslip':
		'Расчёт ориентировочный и не является расчётным листком работодателя.',
	'salary.disclaimerExclusions':
		'Отпускные, больничные, налоги и другие начисления не учитываются.',
	'salary.disclaimerLeave': 'Отпускные и больничные в расчёт не входят.',
	'salary.disableTitle': 'Отключить расчёт?',
	'salary.disableBody':
		'Ставка сохранится, но расчётный заработок скрывается.',
	'salary.disableAction': 'Отключить',
	'salary.resetTitle': 'Сбросить настройки оплаты?',
	'salary.resetBody':
		'Ставка и надбавки будут удалены. График смен не изменится.',
	'salary.method': 'Способ оплаты',
	'salary.overtimeEnabled': 'Оплата переработки',
	'salary.extraSection': 'Дополнительная смена',
	'salary.disable': 'Отключить расчёт зарплаты',
	'salary.reset': 'Сбросить настройки оплаты',
	'salary.preview.hourly': 'При ставке {rate}/ч смена 12 ч ≈ {amount}',
	'salary.preview.hourlyNight': 'Ночная 12 ч ≈ {amount}',
	'salary.preview.shift': 'Смена ≈ {amount}',
	'salary.preview.shiftNight': 'Ночная смена ≈ {amount}',
	'money.error.rateZero': 'Укажите ставку больше нуля.',
	'money.error.percentInvalid': 'Некорректный процент.',
	'money.error.percentTooLarge': 'Процент слишком большой.',
	'money.error.multiplierInvalid': 'Некорректный коэффициент.',

	// Edit day extras
	'editDay.scheduleLine': 'По графику: {title}',
	'editDay.kind.base': 'Оставить по графику',
	'editDay.kind.extraShift': 'Доп. смена',
	'editDay.kind.custom': 'Другое',
	'editDay.startTime': 'Время начала',
	'editDay.endTime': 'Время окончания',
	'editDay.overtimeHours': 'Часы переработки',
	'editDay.overtimeMinutes': 'Минуты переработки',
	'editDay.customNamePlaceholder': 'Подмена',
	'editDay.customShort': 'Коротко',
	'editDay.customShortPlaceholder': 'ПД',
	'editDay.nonWork': 'Нерабочий',
	'editDay.error.date': 'Некорректная дата.',
	'editDay.error.noteLength': 'Заметка не длиннее {max} символов.',
	'editDay.error.overtimeRequired': 'Укажите длительность переработки.',
	'editDay.error.overtimeMax': 'Переработка не больше 24 часов.',
	'editDay.error.nameRequired': 'Укажите название.',
	'editDay.error.nameLength': 'Название не длиннее {max} символов.',
	'editDay.error.shortRequired': 'Укажите короткое обозначение.',
	'editDay.error.shortLength':
		'Короткое обозначение — от {min} до {max} символов.',
	'editDay.error.timesRequired': 'Укажите время начала и окончания.',
	'editDay.error.breakInvalid': 'Перерыв — целое число минут.',

	// Onboarding extras
	'onboarding.profileName.question': 'Для кого этот график?',
	'onboarding.profileName.examples':
		'Например: Жена, Муж, Подработка, Работа 2.',
	'onboarding.profileName.fieldLabel': 'Название',
	'onboarding.profileName.examplePlaceholder': 'Жена',
	'onboarding.startDate.question': 'Когда начинается ваш цикл?',
	'onboarding.startDate.hintDayNight':
		'Для графика {cycle} укажите первый день дневной смены.',
	'onboarding.startDate.firstElement': 'первого элемента',
	'onboarding.combinedHint.title': 'Сравните ваши графики',
	'onboarding.combinedHint.body':
		'Откройте «Календарь» → «Совместный», чтобы увидеть смены вместе и найти общие выходные.',
	'onboarding.nav.newSchedule': 'Новый график',

	// Custom cycle builder
	'custom.title': 'Создайте свой цикл',
	'custom.subtitle': 'Добавьте смены в том порядке, в котором они повторяются.',
	'custom.cycleMeta': 'Цикл: {count} · не больше {max}',
	'custom.empty': 'Пока пусто',
	'custom.addDay': '+ День',
	'custom.addNight': '+ Ночь',
	'custom.addOff': '+ Выходной',
	'custom.addCustom': '+ Своя смена',
	'custom.alertTitle': 'Цикл',
	'custom.shiftTitle': 'Своя смена',
	'custom.fieldName': 'Название',
	'custom.fieldShort': 'Коротко',
	'custom.startTime': 'Время начала',
	'custom.endTime': 'Время окончания',
	'custom.breakMinutes': 'Перерыв, минут',
	'custom.color': 'Цвет',
	'custom.namePlaceholder': 'Вечерняя',
	'custom.shortPlaceholder': 'Вч',
'preset.customCard': 'Свой график',
	'preset.customCardBody':
		'Собрать последовательность смен самостоятельно.',

	// Custom builder leftovers
	'custom.noHours': 'Без рабочего времени',
	'custom.editStepA11y': 'Изменить смену {index}, {name}',
	'custom.colorA11y': 'Цвет {token}',
	'custom.moveLeft': 'Сдвинуть влево',
	'custom.moveRight': 'Сдвинуть вправо',
	'custom.duplicate': 'Копия',
	'custom.duplicateA11y': 'Дублировать',
	'custom.deleteItem': 'Удалить',
	'custom.scheduleName': 'Название графика',
	'custom.schedulePlaceholder': 'Мой график',
	'onboarding.cycleItem.deleteTitle': 'Удалить смену?',
	'onboarding.cycleItem.deleteBody': 'Элемент будет убран из цикла.',

	// Phase 5.1 international templates
	'preset.search': 'Поиск графиков',
	'preset.searchPlaceholder': 'Название, алиас или схема…',
	'preset.category.all': 'Все',
	'preset.category.popular': 'Популярные',
	'preset.category.fixed': 'Фиксированные циклы',
	'preset.category.rotating': 'Ротация день/ночь',
	'preset.category.extended': 'Суточные смены',
	'preset.category.weekly': 'Недельные',
	'preset.cycleLength': 'Цикл {count} дн.',
	'preset.typicalHours': 'Обычно ~{hours} ч',
	'onboarding.cyclePosition.title': 'Какой день цикла совпадает с датой?',
	'onboarding.cyclePosition.help':
		'Нажмите день в схеме, который соответствует выбранной дате. Календарь выстроится от него.',
	'onboarding.cyclePosition.day': 'День {index}: {label}',
	'shift.afternoon': 'Дневная (2-я)',
	'shift.afternoonShort': 'А',
	'shift.afternoonTitle': 'Вторая дневная смена',
	'shift.morningShort': 'У',
	'shift.morningTitle': 'Утренняя смена',
	'shift.duty24': 'Сутки',
	'shift.duty24Short': 'С',
	'shift.duty24Title': 'Суточная смена',
	'preset.2-2.name': '2/2',
	'preset.2-2.desc': 'Два рабочих дня, затем два выходных.',
	'preset.2-2.detail':
		'Классический четырёхдневный цикл. Обычно около 12 часов, но часы задаёт работодатель.',
	'preset.1-1.name': '1/1 · 12/36',
	'preset.1-1.desc': 'Рабочий день через день (тот же цикл, что 12/36).',
	'preset.1-1.detail':
		'Один календарный день работы, следующий — выходной. Для 12-часовой смены это соответствует схеме 12 через 36.',
	'preset.3-3.name': '3/3',
	'preset.3-3.desc': 'Три рабочих дня, затем три выходных.',
	'preset.3-3.detail': 'Фиксированный цикл 3 через 3.',
	'preset.1-3.name': '1/3',
	'preset.1-3.desc': 'Один рабочий день и три выходных.',
	'preset.1-3.detail': 'Редкий график: один рабочий день из четырёх.',
	'preset.5-2.name': '5/2',
	'preset.5-2.desc': 'Пять рабочих дней и два выходных.',
	'preset.5-2.detail': 'Недельный график «будни / выходные».',
	'preset.day-night-48.name': 'День → Ночь → 48',
	'preset.day-night-48.desc': 'День, ночь, затем двое суток отдыха.',
	'preset.day-night-48.detail': 'Четырёхдневная ротация день/ночь с двумя выходными.',
	'preset.4-4.name': '4/4',
	'preset.4-4.desc': 'Четыре рабочих дня, затем четыре выходных.',
	'preset.4-4.detail': 'Восьмидневный фиксированный цикл.',
	'preset.7-7.name': '7/7',
	'preset.7-7.desc': 'Семь рабочих дней, затем семь выходных.',
	'preset.7-7.detail': 'Двухнедельный блок, часто на вахте.',
	'preset.24-48.name': '24/48',
	'preset.24-48.desc': 'Сутки через двое.',
	'preset.24-48.detail':
		'24 часа на смене, 48 часов отдыха. В движке сутки = одинаковое время начала и конца.',
	'preset.24-72.name': '24/72',
	'preset.24-72.desc': 'Сутки через трое.',
	'preset.24-72.detail': '24 часа на смене и трое суток отдыха.',
	'preset.pitman-223.name': 'Pitman 2-2-3 (дни)',
	'preset.pitman-223.desc': 'Фиксированные дни: 2–2–3 за 14 дней.',
	'preset.pitman-223.detail': 'Ритм 2 через 2 через 3 на дневной бригаде. Ночная бригада — отдельный шаблон.',
	'preset.pitman-223-night.name': 'Pitman 2-2-3 (ночи)',
	'preset.pitman-223-night.desc': 'Фиксированные ночи с тем же ритмом 2–2–3.',
	'preset.pitman-223-night.detail': 'Тот же on/off, все рабочие блоки — ночные.',
	'preset.panama-223.name': 'Panama 2-2-3',
	'preset.panama-223.desc': '2–2–3 со сменой дня и ночи каждые две недели.',
	'preset.panama-223.detail':
		'28 дней: 14 дневного 2–2–3, затем 14 ночного. Уточняйте у работодателя, ротируют ли туры.',
	'preset.dupont.name': 'DuPont',
	'preset.dupont.desc': '28-дневная ротация 12 ч с семью выходными подряд.',
	'preset.dupont.detail':
		'Классика: 4 ночи, 3 выходных, 3 дня, 1 выходной, 3 ночи, 3 выходных, 4 дня, 7 выходных.',
	'preset.continental-223.name': 'Continental 2-2-3',
	'preset.continental-223.desc': '8-часовая ротация утро / день / ночь за 28 дней.',
	'preset.continental-223.detail': 'Континентальная ротация (не путать с Panama 12 ч). Часы по умолчанию — ориентир.',
	'preset.4-4-dn.name': '4/4 день–ночь',
	'preset.4-4-dn.desc': 'Два дня, две ночи, четыре выходных.',
	'preset.4-4-dn.detail': 'Ротация день/ночь в формате 4 через 4.',
	// Phase 5.2 Android widgets
	'widget.setupRequired': 'Откройте приложение, чтобы настроить график',
	'widget.openApp': 'Открыть приложение',
	'widget.expired': 'Откройте приложение, чтобы обновить виджет',
	'widget.tomorrow': 'Завтра',
	'widget.today': 'Сегодня',
	'widget.noProfile': 'Нет профиля',
	'widget.profileDeleted': 'Профиль удалён — выберите другой в настройках виджета',
	'widget.picker.small': 'Смена — сегодня',
	'widget.picker.compact': 'Смена — ближайшие дни',
	'widget.picker.monthly': 'Смена — месяц',
	// End Phase 5.2 Android widgets

	// Phase 5.3 compare schedules
	'compare.title': 'Сравнение графиков',
	'compare.scheduleDayDisclaimer':
		'Сравнение по календарным дням расписания, а не по минутам свободного времени. Ночные и суточные смены могут пересекать сутки.',
	'compare.needTwoProfiles':
		'Для сравнения нужны два графика. Создайте второй профиль — данные вводить заново не нужно.',
	'compare.createProfile': 'Создать график',
	'compare.openProfiles': 'Мои графики',
	'compare.profileA': 'Первый график',
	'compare.profileB': 'Второй график',
	'compare.selectProfileA': 'Выбрать первый график: {name}',
	'compare.selectProfileB': 'Выбрать второй график: {name}',
	'compare.swap': 'Поменять местами',
	'compare.pickTwo': 'Выберите два разных графика.',
	'compare.prevMonth': 'Предыдущий месяц',
	'compare.nextMonth': 'Следующий месяц',
	'compare.today': 'К текущему месяцу',
	'compare.legend': 'В ячейке: {a} / {b} (сокращения смен)',
	'compare.legendCommonOff':
		'Зелёная подсветка — общий запланированный выходной (не больничный).',
	'compare.statsTitle': 'За месяц',
	'compare.stats.commonOff': 'Общих запланированных выходных: {count}',
	'compare.stats.bothWork': 'Оба работают: {count}',
	'compare.stats.onlyFirst': 'Только {name} работает: {count}',
	'compare.stats.onlySecond': 'Только {name} работает: {count}',
	'compare.stats.nextCommonOff': 'Ближайший общий выходной: {date}',
	'compare.stats.nextCommonOffNone':
		'Общего выходного в ближайшие {days} дн. не найдено',
	'compare.stats.nextBlock':
		'Ближайший блок общих выходных: {start}–{end} ({count} дн.)',
	'compare.dayTitle': 'День {date}',
	'compare.category.bothOff': 'Общий запланированный выходной',
	'compare.category.bothWork': 'Оба работают',
	'compare.category.onlyFirst': 'Работает только первый график',
	'compare.category.onlySecond': 'Работает только второй график',
	'compare.category.mixed':
		'Разные нерабочие статусы (например, больничный и выходной)',
	'compare.overnight': 'Смена пересекает полночь',
	'compare.override': 'Ручная правка: {type}',
	'compare.vacation': 'Отпуск',
	'compare.sick': 'Больничный (не считается общим выходным)',
	// End Phase 5.3 compare schedules

	// End Phase 5.1 international templates

} as const

export type MessageCatalog = { [K in keyof typeof ru]: string }
export type MessageKey = keyof typeof ru
