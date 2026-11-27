/**
 * Privacy UI copy — RU + EN scaffolding for the upcoming ten-locale pack.
 * Locale is an explicit UI preference input, never a jurisdiction proof.
 */

export type PrivacyUiLocale = 'ru' | 'en'

export type PrivacyUiStrings = {
	privacySettingsTitle: string
	consentTitle: string
	consentBody: string
	adsLabel: string
	adsHelp: string
	analyticsLabel: string
	analyticsHelp: string
	acceptAll: string
	declineOptional: string
	saveChoices: string
	privacyPolicy: string
	changeConsent: string
	withdrawOptional: string
	contactPrivacy: string
	clearLocalData: string
	clearLocalDataConfirmTitle: string
	clearLocalDataConfirmBody: string
	clearLocalDataConfirmAction: string
	cancel: string
	persistError: string
	retry: string
	vendorLimitationNote: string
	essentialWorksWithoutOptional: string
}

const RU: PrivacyUiStrings = {
	privacySettingsTitle: 'Конфиденциальность',
	consentTitle: 'Реклама и аналитика',
	consentBody:
		'Календарь смен работает офлайн без аккаунта. По желанию можно включить рекламу Yandex и техническую аналитику AppMetrica. Выбор независимый; отказ не блокирует график, PDF и резервные копии.',
	adsLabel: 'Реклама (Yandex Mobile Ads)',
	adsHelp:
		'Показ баннеров и редких interstitial. Отключение останавливает запросы рекламы в приложении. Рекламный SDK может иметь собственную телеметрию поставщика — это не то же самое, что аналитика приложения.',
	analyticsLabel: 'Аналитика приложения (AppMetrica)',
	analyticsHelp:
		'Технические события об использовании функций. Зарплата, заметки, имена профилей и точный график не отправляются.',
	acceptAll: 'Разрешить оба',
	declineOptional: 'Отклонить необязательное',
	saveChoices: 'Сохранить выбор',
	privacyPolicy: 'Политика конфиденциальности',
	changeConsent: 'Изменить выбор',
	withdrawOptional: 'Отозвать необязательную обработку',
	contactPrivacy: 'Запрос по данным / удалению',
	clearLocalData: 'Очистить локальные данные приложения',
	clearLocalDataConfirmTitle: 'Очистить локальные данные?',
	clearLocalDataConfirmBody:
		'Будут удалены графики, профили, настройки зарплаты, уведомления и сохранённый выбор согласия на этом устройстве. Уже экспортированные PDF/backup и данные на серверах Yandex этим действием не удаляются.',
	clearLocalDataConfirmAction: 'Очистить',
	cancel: 'Отмена',
	persistError: 'Не удалось сохранить выбор. Повторите попытку.',
	retry: 'Повторить',
	vendorLimitationNote:
		'Отключение аналитики приложения не гарантирует полное отсутствие телеметрии внутри рекламного SDK Yandex.',
	essentialWorksWithoutOptional:
		'Основные функции календаря доступны без рекламы и аналитики.',
}

const EN: PrivacyUiStrings = {
	privacySettingsTitle: 'Privacy',
	consentTitle: 'Ads and analytics',
	consentBody:
		'Shift Calendar works offline without an account. Optionally enable Yandex ads and AppMetrica technical analytics. Choices are independent; declining does not block schedules, PDF, or backups.',
	adsLabel: 'Advertising (Yandex Mobile Ads)',
	adsHelp:
		'Shows banners and occasional interstitials. Declining stops in-app ad requests. The ads SDK may still include vendor diagnostics — that is separate from app analytics.',
	analyticsLabel: 'App analytics (AppMetrica)',
	analyticsHelp:
		'Technical feature-usage events. Salary amounts, notes, profile names, and exact schedules are not sent.',
	acceptAll: 'Allow both',
	declineOptional: 'Decline optional',
	saveChoices: 'Save choices',
	privacyPolicy: 'Privacy policy',
	changeConsent: 'Change choices',
	withdrawOptional: 'Withdraw optional processing',
	contactPrivacy: 'Data / deletion request',
	clearLocalData: 'Clear local app data',
	clearLocalDataConfirmTitle: 'Clear local data?',
	clearLocalDataConfirmBody:
		'This removes schedules, profiles, salary settings, notifications, and saved consent on this device. Previously exported PDF/backup files and data held by Yandex are not deleted by this action.',
	clearLocalDataConfirmAction: 'Clear',
	cancel: 'Cancel',
	persistError: 'Could not save your choices. Please try again.',
	retry: 'Retry',
	vendorLimitationNote:
		'Disabling app analytics does not guarantee zero telemetry inside the Yandex ads SDK.',
	essentialWorksWithoutOptional:
		'Core calendar features work without ads or analytics.',
}

export function getPrivacyUiStrings (
	locale: PrivacyUiLocale = 'ru',
): PrivacyUiStrings {
	return locale === 'en' ? EN : RU
}
