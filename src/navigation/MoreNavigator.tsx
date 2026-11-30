/**
 * More tab nested stack — schedule, learning, language, about.
 */

import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { useI18n } from '@/src/i18n'
import { AboutScreen } from '@/src/screens/AboutScreen'
import { BackupScreen } from '@/src/screens/BackupScreen'
import { CompareSchedulesScreen } from '@/src/screens/CompareSchedulesScreen'
import { LanguageSettingsScreen } from '@/src/screens/LanguageSettingsScreen'
import { LearningScreen } from '@/src/screens/LearningScreen'
import { MoreScreen } from '@/src/screens/MoreScreen'
import { MyScheduleScreen } from '@/src/screens/MyScheduleScreen'
import { NotificationsScreen } from '@/src/screens/NotificationsScreen'
import { PrivacySettingsScreen } from '@/src/screens/PrivacySettingsScreen'
import { ProfilesScreen } from '@/src/screens/ProfilesScreen'
import { SalaryScreen } from '@/src/screens/SalaryScreen'
import { SalarySettingsScreen } from '@/src/screens/SalarySettingsScreen'
import { useTheme } from '@/src/theme'
import type { MoreStackParamList } from './types'

const Stack = createNativeStackNavigator<MoreStackParamList>()

export function MoreNavigator () {
	const { colors } = useTheme()
	const { t } = useI18n()

	return (
		<Stack.Navigator
			screenOptions={{
				headerStyle: { backgroundColor: colors.surface },
				headerTintColor: colors.primary,
				headerTitleStyle: { color: colors.textPrimary },
				contentStyle: { backgroundColor: colors.background },
				headerShadowVisible: false,
			}}
		>
			<Stack.Screen
				name="MoreHome"
				component={MoreScreen}
				options={{ headerShown: false }}
			/>
			<Stack.Screen
				name="MySchedules"
				component={ProfilesScreen}
				options={{ title: t('profiles.title') }}
			/>
			<Stack.Screen
				name="MySchedule"
				component={MyScheduleScreen}
				options={{ title: t('mySchedule.title') }}
			/>
			<Stack.Screen
				name="CompareSchedules"
				component={CompareSchedulesScreen}
				options={{ title: t('compare.title') }}
			/>
			<Stack.Screen
				name="Salary"
				component={SalaryScreen}
				options={{ title: t('salary.title') }}
			/>
			<Stack.Screen
				name="SalarySettings"
				component={SalarySettingsScreen}
				options={{ title: t('salary.settings') }}
			/>
			<Stack.Screen
				name="Notifications"
				component={NotificationsScreen}
				options={{ title: t('notifications.title') }}
			/>
			<Stack.Screen
				name="Backup"
				component={BackupScreen}
				options={{ title: t('backup.title') }}
			/>
			<Stack.Screen
				name="Learning"
				component={LearningScreen}
				options={{ title: t('learning.title') }}
			/>
			<Stack.Screen
				name="LanguageSettings"
				component={LanguageSettingsScreen}
				options={{ title: t('language.title') }}
			/>
			<Stack.Screen
				name="Privacy"
				component={PrivacySettingsScreen}
				options={{ title: t('privacy.settingsTitle') }}
			/>
			<Stack.Screen
				name="About"
				component={AboutScreen}
				options={{ title: t('about.title') }}
			/>
		</Stack.Navigator>
	)
}
