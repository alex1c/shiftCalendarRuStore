/**
 * Root stack — onboarding or main tabs, chosen from persisted schedule.
 */

import { useMemo } from 'react'
import {
	DarkTheme,
	DefaultTheme,
	NavigationContainer,
} from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import Constants from 'expo-constants'

import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import { useTheme } from '@/src/theme'
import { createRootLinking } from './linking'
import { MainTabNavigator } from './MainTabNavigator'
import { AddProfileNavigator, OnboardingNavigator } from './OnboardingNavigator'
import type { RootStackParamList } from './types'

const Stack = createNativeStackNavigator<RootStackParamList>()

export function RootNavigator () {
	const { colors, scheme } = useTheme()
	const { schedule } = useAppBootstrap()
	const hasSchedule = schedule != null

	const navTheme = {
		...(scheme === 'dark' ? DarkTheme : DefaultTheme),
		colors: {
			...(scheme === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
			background: colors.background,
			card: colors.surface,
			text: colors.textPrimary,
			border: colors.border,
			primary: colors.primary,
		},
	}

	// QA package uses shiftcalendarqa:// so widgets never collide with production.
	const linking = useMemo(() => {
		const variant = Constants.expoConfig?.extra?.appVariant
		const scheme = variant === 'qa' ? 'shiftcalendarqa' : 'shiftcalendar'
		return createRootLinking(scheme)
	}, [])

	return (
		<NavigationContainer
			key={hasSchedule ? 'main' : 'onboarding'}
			theme={navTheme}
			linking={linking}
		>
			<Stack.Navigator
				initialRouteName={hasSchedule ? 'Main' : 'Onboarding'}
				screenOptions={{ headerShown: false }}
			>
				<Stack.Screen
					name="Onboarding"
					component={OnboardingNavigator}
				/>
				<Stack.Screen name="Main" component={MainTabNavigator} />
				<Stack.Screen
					name="AddProfile"
					component={AddProfileNavigator}
				/>
			</Stack.Navigator>
		</NavigationContainer>
	)
}
