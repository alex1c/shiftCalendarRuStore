/**
 * Privacy UI copy — bridges into the typed i18n catalogs.
 * Locale is an explicit UI preference input, never a jurisdiction proof.
 */

import {
	createTranslator,
	resolveLocaleFromPreference,
	type AppLocale,
} from '@/src/i18n'

export type PrivacyUiLocale = AppLocale

export type PrivacyUiStrings = {
	privacySettingsTitle: string
	consentTitle: string
	consentBody: string
	monetizationNotice: string
	adsLabel: string
	adsHelp: string
	analyticsLabel: string
	analyticsHelp: string
	acceptAll: string
	declineOptional: string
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
	umpPrivacyOptions: string
	umpAdsManagedHelp: string
	umpAdmobIdMissing: string
}

export function getPrivacyUiStrings (
	locale: PrivacyUiLocale = resolveLocaleFromPreference('system'),
): PrivacyUiStrings {
	const t = createTranslator(locale)
	return {
		privacySettingsTitle: t('privacy.settingsTitle'),
		consentTitle: t('privacy.consentTitle'),
		consentBody: t('privacy.consentBody'),
		monetizationNotice: t('privacy.monetizationNotice'),
		adsLabel: t('privacy.adsLabel'),
		adsHelp: t('privacy.adsHelp'),
		analyticsLabel: t('privacy.analyticsLabel'),
		analyticsHelp: t('privacy.analyticsHelp'),
		acceptAll: t('privacy.acceptAll'),
		declineOptional: t('privacy.declineOptional'),
		continueWithAds: t('privacy.continueWithAds'),
		saveChoices: t('privacy.saveChoices'),
		privacyPolicy: t('privacy.policy'),
		changeConsent: t('privacy.changeConsent'),
		withdrawOptional: t('privacy.withdrawOptional'),
		contactPrivacy: t('privacy.contact'),
		clearLocalData: t('privacy.clearLocalData'),
		clearLocalDataConfirmTitle: t('privacy.clearConfirmTitle'),
		clearLocalDataConfirmBody: t('privacy.clearConfirmBody'),
		clearLocalDataConfirmAction: t('privacy.clearConfirmAction'),
		cancel: t('common.cancel'),
		persistError: t('privacy.persistError'),
		retry: t('common.retry'),
		vendorLimitationNote: t('privacy.vendorNote'),
		essentialWorksWithoutOptional: t('privacy.essentialWorks'),
		umpPrivacyOptions: t('privacy.umpPrivacyOptions'),
		umpAdsManagedHelp: t('privacy.umpAdsManagedHelp'),
		umpAdmobIdMissing: t('privacy.umpAdmobIdMissing'),
	}
}
