/**
 * Cycle start-date picker + cycle-position chooser.
 * Users tap which pattern day falls on the start date — no manual offset math.
 */

import { useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import DateTimePicker, {
	type DateTimePickerEvent,
} from '@react-native-community/datetimepicker'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { CycleChips } from '@/src/components/CycleChips'
import { Screen } from '@/src/components/Screen'
import { AppButton, SurfaceCard } from '@/src/components/ui'
import {
	BUILTIN_SHIFT_TYPES,
	calendarDateFromDate,
	calendarDateToLocalDate,
	getDefaultShiftType,
	requireSchedulePreset,
	rotateCycleToStartIndex,
	todayCalendarDate,
} from '@/src/domain'
import { useOnboardingDraft } from '@/src/features/onboarding/OnboardingDraft'
import { formatDayMonthYear, useI18n } from '@/src/i18n'
import { localizedShiftShortName } from '@/src/i18n/shift-labels'
import {
	formatStartDateHint,
	localizedPresetDetail,
	localizedPresetName,
} from '@/src/i18n/ui-copy'
import type { OnboardingStackParamList } from '@/src/navigation/types'
import {
	radius,
	shiftPalette,
	spacing,
	typography,
	useTheme,
} from '@/src/theme'

type Props = NativeStackScreenProps<OnboardingStackParamList, 'StartDate'>

export function StartDateScreen ({ navigation, route }: Props) {
	const { colors } = useTheme()
	const { t, locale } = useI18n()
	const { draft } = useOnboardingDraft()
	const presetId = route.params.presetId
	const preset = presetId ? requireSchedulePreset(presetId) : null
	const baseCycle = preset?.cycle ?? draft.cycle
	const shiftTypes = preset ? BUILTIN_SHIFT_TYPES : draft.shiftTypes
	const [cycleStartIndex, setCycleStartIndex] = useState(0)
	// Copy before rotate — presets expose mutable arrays from the catalog bridge.
	const previewCycle = rotateCycleToStartIndex(
		[...baseCycle],
		cycleStartIndex,
	)
	const hint = formatStartDateHint(
		t,
		locale,
		previewCycle,
		shiftTypes,
		presetId,
	)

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

	const typicalHours = preset?.typicalDurationHours ?? null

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

			{preset ? (
				<SurfaceCard style={styles.metaCard}>
					<Text
						style={[styles.metaTitle, { color: colors.textPrimary }]}
					>
						{localizedPresetName(preset, locale)}
					</Text>
					<Text
						style={[
							styles.metaBody,
							{ color: colors.textSecondary },
						]}
					>
						{localizedPresetDetail(preset, locale)}
					</Text>
					<Text
						style={[
							styles.metaMeta,
							{ color: colors.textTertiary },
						]}
					>
						{t('preset.cycleLength', { count: baseCycle.length })}
						{typicalHours != null
							? ` · ${t('preset.typicalHours', { hours: typicalHours })}`
							: ''}
					</Text>
					<CycleChips cycle={previewCycle} shiftTypes={shiftTypes} />
				</SurfaceCard>
			) : null}

			{preset && baseCycle.length > 1 ? (
				<SurfaceCard style={styles.metaCard}>
					<Text
						style={[styles.metaTitle, { color: colors.textPrimary }]}
					>
						{t('onboarding.cyclePosition.title')}
					</Text>
					<Text
						style={[
							styles.metaBody,
							{ color: colors.textSecondary },
						]}
					>
						{t('onboarding.cyclePosition.help')}
					</Text>
					<View style={styles.positionRow}>
						{baseCycle.map((shiftId, index) => {
							const shift =
								shiftTypes.find((item) => item.id === shiftId) ??
								getDefaultShiftType(shiftId)
							const shortName = shift
								? localizedShiftShortName(shift, locale)
								: '?'
							const palette = shiftPalette(
								shift?.color ?? 'day',
								colors,
							)
							const selected = index === cycleStartIndex
							return (
								<Pressable
									key={`${shiftId}-${index}`}
									accessibilityRole="button"
									accessibilityState={{ selected }}
									accessibilityLabel={t(
										'onboarding.cyclePosition.day',
										{
											index: index + 1,
											label: shortName,
										},
									)}
									onPress={() => setCycleStartIndex(index)}
									style={[
										styles.positionChip,
										{
											backgroundColor: palette.background,
											borderColor: selected
												? colors.primary
												: 'transparent',
											borderWidth: selected ? 2 : 0,
										},
									]}
								>
									<Text
										style={[
											styles.positionLetter,
											{ color: palette.foreground },
										]}
									>
										{shortName}
									</Text>
								</Pressable>
							)
						})}
					</View>
				</SurfaceCard>
			) : null}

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
							cycleStartIndex,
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
	metaCard: {
		gap: spacing.sm,
		marginBottom: spacing.md,
	},
	metaTitle: {
		...typography.subtitle,
	},
	metaBody: {
		...typography.caption,
	},
	metaMeta: {
		...typography.caption,
	},
	positionRow: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.xs,
	},
	positionChip: {
		minWidth: 36,
		minHeight: 36,
		borderRadius: radius.sm,
		alignItems: 'center',
		justifyContent: 'center',
		paddingHorizontal: spacing.xs,
	},
	positionLetter: {
		...typography.bodyStrong,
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
