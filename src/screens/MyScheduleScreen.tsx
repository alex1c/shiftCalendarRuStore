/**
 * Saved schedule summary plus a confirmed reset back to onboarding.
 */

import { Alert, StyleSheet, Text, View } from 'react-native'
import { CommonActions } from '@react-navigation/native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { BannerAdSlot } from '@/src/ads'
import { CycleChips } from '@/src/components/CycleChips'
import { Screen } from '@/src/components/Screen'
import { AppButton, SurfaceCard } from '@/src/components/ui'
import {
	getSchedulePreset,
	isCustomSchedule,
} from '@/src/domain'
import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import { formatDayMonthYear, useI18n } from '@/src/i18n'
import { formatCycleLabel, localizedPresetName } from '@/src/i18n/ui-copy'
import type { MoreStackParamList } from '@/src/navigation/types'
import { spacing, typography, useTheme } from '@/src/theme'

type Props = NativeStackScreenProps<MoreStackParamList, 'MySchedule'>

export function MyScheduleScreen ({ navigation }: Props) {
	const { colors } = useTheme()
	const { t, locale } = useI18n()
	const { schedule, activeProfile, profiles, resetSchedule, deleteProfileById } = useAppBootstrap()

	if (!schedule) {
		return null
	}

	const custom = isCustomSchedule(schedule)
	const preset = getSchedulePreset(schedule.presetId)
	// Profile and custom schedule names are user-authored; preset names are
	// localized.
	const title =
		activeProfile?.name ??
		(custom
			? schedule.name
			: (preset ? localizedPresetName(preset, locale) : schedule.name))
	const isPrimary = activeProfile?.isPrimary === true
	const isOnlyProfile = profiles.length <= 1

	const handleReset = () => {
		Alert.alert(
			t('mySchedule.resetTitle'),
			t('mySchedule.resetBody'),
			[
				{ text: t('common.cancel'), style: 'cancel' },
				{
					text: t('common.reset'),
					style: 'destructive',
					onPress: () => {
						void (async () => {
							await resetSchedule()
							navigation.getParent()?.getParent()?.dispatch(
								CommonActions.reset({
									index: 0,
									routes: [{ name: 'Onboarding' }],
								}),
							)
						})()
					},
				},
			],
		)
	}

	const handleDelete = () => {
		if (!activeProfile) {
			return
		}
		Alert.alert(
			t('profiles.deleteTitle', { name: activeProfile.name }),
			t('profiles.deleteBody'),
			[
				{ text: t('common.cancel'), style: 'cancel' },
				{
					text: t('common.delete'),
					style: 'destructive',
					onPress: () => {
						void deleteProfileById(activeProfile.id)
						navigation.goBack()
					},
				},
			],
		)
	}

	return (
		<Screen
			includeBottomSafeArea={false}
			footer={<BannerAdSlot placement="my_schedule" />}
		>
			<SurfaceCard style={styles.card}>
				<Text style={[styles.label, { color: colors.textTertiary }]}>
					{t('mySchedule.schedule')}
				</Text>
				<Text style={[styles.value, { color: colors.textPrimary }]}>
					{title}
				</Text>
				{custom ? (
					<>
						<Text
							style={[
								styles.label,
								{ color: colors.textTertiary },
							]}
						>
							{t('mySchedule.type')}
						</Text>
						<Text
							style={[styles.value, { color: colors.textPrimary }]}
						>
							{t('mySchedule.customType')}
						</Text>
					</>
				) : null}
				<Text style={[styles.label, { color: colors.textTertiary }]}>
					{t('mySchedule.cycle')}
				</Text>
				<Text style={[styles.value, { color: colors.textPrimary }]}>
					{formatCycleLabel(
						schedule.cycle,
						schedule.shiftTypes,
						locale,
						custom ? ' ' : ' → ',
					)}
				</Text>
				<CycleChips
					cycle={schedule.cycle}
					shiftTypes={schedule.shiftTypes}
				/>
				<Text style={[styles.label, { color: colors.textTertiary }]}>
					{t('mySchedule.startDate')}
				</Text>
				<Text style={[styles.value, { color: colors.textPrimary }]}>
					{formatDayMonthYear(schedule.startDate, locale)}
				</Text>
			</SurfaceCard>

			<View style={styles.reset}>
				{isPrimary && isOnlyProfile ? (
					<AppButton
						label={t('mySchedule.resetPrimary')}
						variant="danger"
						onPress={handleReset}
					/>
				) : null}
				{isPrimary && !isOnlyProfile ? (
					<Text style={[styles.hint, { color: colors.textSecondary }]}>
						{t('mySchedule.resetHint')}
					</Text>
				) : null}
				{!isPrimary ? (
					<AppButton
						label={t('profiles.delete')}
						variant="danger"
						onPress={handleDelete}
					/>
				) : null}
			</View>
		</Screen>
	)
}

const styles = StyleSheet.create({
	card: {
		gap: spacing.sm,
	},
	label: {
		...typography.label,
		marginTop: spacing.xs,
	},
	value: {
		...typography.bodyStrong,
	},
	reset: {
		marginTop: spacing.lg,
	},
	hint: {
		...typography.body,
	},
})
