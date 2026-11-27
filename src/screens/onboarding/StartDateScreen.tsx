/**
 * Cycle start-date picker. Default is today; the chosen date is always visible.
 */

import { useState } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import DateTimePicker, {
	type DateTimePickerEvent,
} from '@react-native-community/datetimepicker'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { Screen } from '@/src/components/Screen'
import { AppButton, SurfaceCard } from '@/src/components/ui'
import {
	DEFAULT_SHIFT_TYPES,
	calendarDateFromDate,
	calendarDateToLocalDate,
	requireSchedulePreset,
	todayCalendarDate,
} from '@/src/domain'
import { useOnboardingDraft } from '@/src/features/onboarding/OnboardingDraft'
import { formatDayMonthYear, useI18n } from '@/src/i18n'
import { formatStartDateHint } from '@/src/i18n/ui-copy'
import type { OnboardingStackParamList } from '@/src/navigation/types'
import { spacing, typography, useTheme } from '@/src/theme'

type Props = NativeStackScreenProps<OnboardingStackParamList, 'StartDate'>

export function StartDateScreen ({ navigation, route }: Props) {
	const { colors } = useTheme()
	const { t, locale } = useI18n()
	const { draft } = useOnboardingDraft()
	const presetId = route.params.presetId
	const preset = presetId ? requireSchedulePreset(presetId) : null
	const cycle = preset?.cycle ?? draft.cycle
	const shiftTypes = preset ? DEFAULT_SHIFT_TYPES : draft.shiftTypes
	// Hint text is rebuilt from catalogs; the domain hint is Russian only.
	const hint = formatStartDateHint(t, locale, cycle, shiftTypes, presetId)

	const [startDate, setStartDate] = useState(todayCalendarDate)
	const [showPicker, setShowPicker] = useState(false)

	const handlePickerChange = (
		event: DateTimePickerEvent,
		date?: Date,
	) => {
		if (Platform.OS === 'android') {
			setShowPicker(false)
		}
		if (event.type === 'dismissed' || !date) {
			return
		}
		setStartDate(calendarDateFromDate(date))
	}

	return (
		<Screen>
			<Text style={[styles.title, { color: colors.textPrimary }]}>
				{t('onboarding.startDate.question')}
			</Text>
			<Text
				style={[styles.subtitle, { color: colors.textSecondary }]}
			>
				{t('onboarding.startDate.help')}
			</Text>

			<SurfaceCard style={styles.card}>
				<Text
					style={[styles.hint, { color: colors.textSecondary }]}
				>
					{hint}
				</Text>
				<Text
					style={[styles.selected, { color: colors.textPrimary }]}
				>
					{formatDayMonthYear(startDate, locale)}
				</Text>
				<AppButton
					label={t('onboarding.startDate.change')}
					variant="secondary"
					onPress={() => setShowPicker(true)}
				/>
			</SurfaceCard>

			{showPicker ? (
				<DateTimePicker
					value={calendarDateToLocalDate(startDate)}
					mode="date"
					display={Platform.OS === 'ios' ? 'spinner' : 'default'}
					onChange={handlePickerChange}
				/>
			) : null}

			<View style={styles.actions}>
				<AppButton
					label={t('common.back')}
					variant="ghost"
					onPress={() => navigation.goBack()}
				/>
				<AppButton
					label={t('common.next')}
					onPress={() => {
						navigation.navigate('Confirm', {
							presetId,
							startDate,
						})
					}}
				/>
			</View>
		</Screen>
	)
}

const styles = StyleSheet.create({
	title: {
		...typography.display,
		marginBottom: spacing.sm,
	},
	subtitle: {
		...typography.body,
		marginBottom: spacing.lg,
	},
	card: {
		gap: spacing.md,
		marginBottom: spacing.lg,
	},
	hint: {
		...typography.caption,
	},
	selected: {
		...typography.title,
	},
	actions: {
		gap: spacing.sm,
	},
})
