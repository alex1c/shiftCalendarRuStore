/**
 * Privacy UI copy — RU + EN scaffolding for the upcoming ten-locale pack.
 * Locale is an explicit UI preference input, never a jurisdiction proof.
 *
 * Phase 3.2: monetization notice for STANDARD_AD_SUPPORTED; avoid inviting
 * unnecessary advertising opt-out where not legally required.
 */

export type PrivacyUiLocale = 'ru' | 'en'

export type PrivacyUiStrings = {
	privacySettingsTitle: string
	consentTitle: string
	consentBody: string
	/** Revenue-first monetization notice (not an optional-ads invitation). */
	monetizationNotice: string
	adsLabel: string
	adsHelp: string
	analyticsLabel: string
	analyticsHelp: string
	acceptAll: string
	declineOptional: string
	/** STANDARD mode primary CTA — acknowledge ad-supported app. */
	continueWithAds: string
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
		'Календарь смен работает офлайн без аккаунта. Приложение бесплатное. Аналитика AppMetrica включается отдельно по желанию.',
	monetizationNotice:
		'Приложение предоставляется бесплатно благодаря показу рекламы.',
	adsLabel: 'Персонализация рекламы (Yandex)',
	adsHelp:
		'Разрешает обработку данных для более релевантной рекламы там, где это требует согласие. Отказ от персонализации не всегда означает отсутствие любой рекламы — зависит от региональной политики и возможностей SDK.',
	analyticsLabel: 'Аналитика приложения (AppMetrica)',
	analyticsHelp:
		'Технические события об использовании функций. Зарплата, заметки, имена профилей и точный график не отправляются.',
	acceptAll: 'Разрешить оба',
	declineOptional: 'Отклонить необязательное',
	continueWithAds: 'Продолжить',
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
		'Основные функции календаря доступны без аналитики приложения.',
}

const EN: PrivacyUiStrings = {
	privacySettingsTitle: 'Privacy',
	consentTitle: 'Ads and analytics',
	consentBody:
		'Shift Calendar works offline without an account. The app is free. AppMetrica analytics is optional and separate.',
	monetizationNotice: 'This free app is supported by advertising.',
	adsLabel: 'Ads personalization (Yandex)',
	adsHelp:
		'Allows data processing for more relevant ads where consent is required. Declining personalization does not always mean no ads — that depends on regional policy and verified SDK capabilities.',
	analyticsLabel: 'App analytics (AppMetrica)',
	analyticsHelp:
		'Technical feature-usage events. Salary amounts, notes, profile names, and exact schedules are not sent.',
	acceptAll: 'Allow both',
	declineOptional: 'Decline optional',
	continueWithAds: 'Continue',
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
		'Core calendar features work without app analytics.',
}

export function getPrivacyUiStrings (
	locale: PrivacyUiLocale = 'ru',
): PrivacyUiStrings {
	return locale === 'en' ? EN : RU
}
