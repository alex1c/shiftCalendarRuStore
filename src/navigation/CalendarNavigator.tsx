/**
 * Calendar tab stack — month view, day editor, share export.
 */

import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { useI18n } from '@/src/i18n'
import { CalendarScreen } from '@/src/screens/CalendarScreen'
import { EditDayScreen } from '@/src/screens/EditDayScreen'
import { ShareExportScreen } from '@/src/screens/ShareExportScreen'
import { useTheme } from '@/src/theme'
import type { CalendarStackParamList } from './types'

const Stack = createNativeStackNavigator<CalendarStackParamList>()

export function CalendarNavigator () {
	const { colors } = useTheme()
	const { t } = useI18n()

	return (
		<Stack.Navigator
			screenOptions={{
				headerShown: false,
				contentStyle: { backgroundColor: colors.background },
			}}
		>
			<Stack.Screen name="CalendarHome" component={CalendarScreen} />
			<Stack.Screen name="EditDay" component={EditDayScreen} />
			<Stack.Screen
				name="ShareExport"
				component={ShareExportScreen}
				options={{
					headerShown: true,
					title: t('calendar.shareTitle'),
					headerStyle: { backgroundColor: colors.surface },
					headerTintColor: colors.primary,
					headerTitleStyle: { color: colors.textPrimary },
					headerShadowVisible: false,
				}}
			/>
		</Stack.Navigator>
	)
}
