/**
 * Root application entry — theme + privacy consent + ads + analytics + navigation.
 */

import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { AdsLifecycleBridge, AdsProvider } from '@/src/ads'
import { AnalyticsProvider } from '@/src/analytics'
import { AppBootstrapProvider } from '@/src/features/bootstrap/AppBootstrap'
import { RootNavigator } from '@/src/navigation'
import {
	ConsentModal,
	PrivacyConsentProvider,
} from '@/src/privacy'
import { ThemeProvider } from '@/src/theme'

export default function App () {
	return (
		<SafeAreaProvider>
			<ThemeProvider>
				<StatusBar style="auto" />
				<PrivacyConsentProvider>
					<AdsProvider>
						<AnalyticsProvider>
							<AppBootstrapProvider>
								<AdsLifecycleBridge />
								<RootNavigator />
								{/* No ads on consent surface — modal overlays navigation. */}
								<ConsentModal />
							</AppBootstrapProvider>
						</AnalyticsProvider>
					</AdsProvider>
				</PrivacyConsentProvider>
			</ThemeProvider>
		</SafeAreaProvider>
	)
}
