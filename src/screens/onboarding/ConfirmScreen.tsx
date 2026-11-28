/**
 * Final onboarding confirmation before persisting the schedule.
 */

import { useState } from 'react'
import { Alert, StyleSheet, Text, View } from 'react-native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { CycleChips } from '@/src/components/CycleChips'
import { Screen } from '@/src/components/Screen'
import { AppButton, SurfaceCard } from '@/src/components/ui'
import {
	BUILTIN_SHIFT_TYPES,
	createWorkScheduleFromCustom,
	createWorkScheduleFromPreset,
	requireSchedulePreset,
	rotateCycleToStartIndex,
	sanitizeScheduleName,
} from '@/src/domain'
import {
	ANALYTICS_EVENTS,
	bucketProfileCount,
	trackEvent,
} from '@/src/analytics'
import {
	dismissCombinedHint,
	markLearningTipShown,
	shouldShowCombinedHint,
	shouldShowLearningTip,
} from '@/src/learning'
import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import { useOnboardingDraft } from '@/src/features/onboarding/OnboardingDraft'
import { formatDayMonthYear, useI18n } from '@/src/i18n'
import { formatCycleLabel, localizedPresetName } from '@/src/i18n/ui-copy'
import { getConfirmCompletionNavigation } from './confirmNavigation'
import type { OnboardingStackParamList } from '@/src/navigation/types'
import { spacing, typography, useTheme } from '@/src/theme'

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Confirm'>

export function ConfirmScreen ({ navigation, route }: Props) {
	const { colors } = useTheme()
	const { t, locale } = useI18n()
	const { persistSchedule, addProfile, profiles } = useAppBootstrap()
	const { draft, profileOwnerName } = useOnboardingDraft()
	const presetId = route.params.presetId
	const cycleStartIndex = route.params.cycleStartIndex ?? 0
	const preset = presetId ? requireSchedulePreset(presetId) : null
	const isCustom = preset == null
	const cycle = preset
		? rotateCycleToStartIndex(preset.cycle, cycleStartIndex)
		: draft.cycle
	const shiftTypes = preset ? BUILTIN_SHIFT_TYPES : draft.shiftTypes
	// Preset names are localized; custom schedule names stay as typed.
	const displayName = preset
		? localizedPresetName(preset, locale)
		: sanitizeScheduleName(draft.name)
	const [saving, setSaving] = useState(false)

	const handleCreate = async () => {
		if (saving) {
			return
		}
		setSaving(true)
		try {
			const schedule = isCustom
				? createWorkScheduleFromCustom({
					name: draft.name,
					startDate: route.params.startDate,
					cycle: draft.cycle,
					shiftTypes: draft.shiftTypes,
				})
				: createWorkScheduleFromPreset({
					preset: preset!,
					startDate: route.params.startDate,
					cycleStartIndex,
				})
			if (profiles.length === 0) {
				await persistSchedule(schedule)
				trackEvent(ANALYTICS_EVENTS.onboardingCompleted, {
					schedule_type: isCustom ? 'custom' : 'preset',
				})
				trackEvent(ANALYTICS_EVENTS.profileCreated, {
					profile_count: bucketProfileCount(1),
					schedule_type: isCustom ? 'custom' : 'preset',
				})
				if (isCustom) {
					trackEvent(ANALYTICS_EVENTS.customCycleCreated, {
						schedule_type: 'custom',
					})
				}
				// RootNavigator switches to Main from the persisted bootstrap state.
				// Do not dispatch from an Alert callback after that navigator remounts.
				if (await shouldShowLearningTip()) {
					await markLearningTipShown()
					Alert.alert(
						t('onboarding.done.title'),
						t('onboarding.done.body'),
						[{ text: t('common.ok') }],
						{ cancelable: false },
					)
				}
			} else {
				await addProfile(profileOwnerName, schedule)
				const nextCount = profiles.length + 1
				trackEvent(ANALYTICS_EVENTS.profileCreated, {
					profile_count: bucketProfileCount(nextCount),
					schedule_type: isCustom ? 'custom' : 'preset',
				})
				if (isCustom) {
					trackEvent(ANALYTICS_EVENTS.customCycleCreated, {
						schedule_type: 'custom',
					})
				}
				// Leave AddProfile immediately, before any native hint is shown.
				// The hint callback must not dispatch against a stale navigator.
				if (getConfirmCompletionNavigation(profiles.length) === 'parent-back') {
					navigation.getParent()?.goBack()
				}
				if (nextCount === 2 && (await shouldShowCombinedHint())) {
					Alert.alert(
						t('onboarding.combinedHint.title'),
						t('onboarding.combinedHint.body'),
						[
							{
								text: t('common.ok'),
								onPress: () => { void dismissCombinedHint() },
							},
						],
						{ cancelable: false },
					)
				}
			}
		} finally {
			setSaving(false)
		}
	}

	return (
		<Screen>
			<Text style={[styles.title, { color: colors.textPrimary }]}>
				{t('onboarding.confirm.schedule')}
			</Text>

			<SurfaceCard style={styles.card}>
				<Text style={[styles.name, { color: colors.textPrimary }]}>
					{displayName}
				</Text>
				{isCustom ? (
					<Text
						style={[styles.kind, { color: colors.textSecondary }]}
					>
						{t('mySchedule.customType')}
					</Text>
				) : null}
				<Text
					style={[styles.cycle, { color: colors.textSecondary }]}
				>
					{formatCycleLabel(cycle, shiftTypes, locale, ' → ')}
				</Text>
				<CycleChips cycle={cycle} shiftTypes={shiftTypes} />
				<Text style={[styles.start, { color: colors.textPrimary }]}>
					{t('onboarding.confirm.start', {
						date: formatDayMonthYear(route.params.startDate, locale),
					})}
				</Text>
			</SurfaceCard>

			<View style={styles.actions}>
				<AppButton
					label={t('common.back')}
					variant="ghost"
					onPress={() => navigation.goBack()}
					disabled={saving}
				/>
				<AppButton
					label={
						profiles.length === 0
							? t('onboarding.confirm.create')
							: t('profiles.add')
					}
					onPress={() => {
						void handleCreate()
					}}
					disabled={saving}
				/>
			</View>
		</Screen>
	)
}

const styles = StyleSheet.create({
	title: {
		...typography.display,
		marginBottom: spacing.lg,
	},
	card: {
		gap: spacing.sm,
		marginBottom: spacing.lg,
	},
	name: {
		...typography.title,
	},
	kind: {
		...typography.caption,
	},
	cycle: {
		...typography.body,
	},
	start: {
		...typography.bodyStrong,
		marginTop: spacing.xs,
	},
	actions: {
		gap: spacing.sm,
	},
})
