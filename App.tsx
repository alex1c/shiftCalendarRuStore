/**
 * Root application entry — theme + i18n + privacy consent + ads + analytics + navigation.
 */

import { useCallback } from 'react'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { AdsLifecycleBridge, AdsProvider } from '@/src/ads'
import { AnalyticsProvider } from '@/src/analytics'
import { AppBootstrapProvider } from '@/src/features/bootstrap/AppBootstrap'
import { I18nProvider, type AppLocale } from '@/src/i18n'
import { RootNavigator } from '@/src/navigation'
import { refreshNotificationsForLocale } from '@/src/notifications/locale-refresh'
import {
	ConsentModal,
	PrivacyConsentProvider,
} from '@/src/privacy'
import { QaPlayFixtureBridge } from '@/src/qa/QaPlayFixtureBridge'
import { ThemeProvider } from '@/src/theme'

export default function App () {
	const onLocaleChanged = useCallback(async (locale: AppLocale) => {
		await refreshNotificationsForLocale(locale)
	}, [])

	return (
		<SafeAreaProvider>
			<ThemeProvider>
				<StatusBar style="auto" />
				<I18nProvider onLocaleChanged={onLocaleChanged}>
					<PrivacyConsentProvider>
						<AdsProvider>
							<AnalyticsProvider>
								<AppBootstrapProvider>
									<QaPlayFixtureBridge />
									<AdsLifecycleBridge />
									<RootNavigator />
									{/* No ads on consent surface — modal overlays navigation. */}
									<ConsentModal />
								</AppBootstrapProvider>
							</AnalyticsProvider>
						</AdsProvider>
					</PrivacyConsentProvider>
				</I18nProvider>
			</ThemeProvider>
		</SafeAreaProvider>
	)
}
