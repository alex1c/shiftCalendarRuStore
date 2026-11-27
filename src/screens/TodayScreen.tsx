/**
 * Today tab — effective shift, countdown, next/tomorrow, and quick actions.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { AppState, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs'

import { BannerAdSlot } from '@/src/ads'
import { ProfileSwitcher } from '@/src/components/ProfileSwitcher'
import { Screen } from '@/src/components/Screen'
import { AppButton, SurfaceCard } from '@/src/components/ui'
import {
	getCurrentShiftState,
	getEffectiveDay,
	getTodayOverview,
} from '@/src/domain'
import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import { useI18n } from '@/src/i18n'
import { buildTodayCopy } from '@/src/i18n/today-copy'
import { formatEnabledRemindersCaptionLabel } from '@/src/i18n/ui-copy'
import type { MainTabParamList } from '@/src/navigation/types'
import {
	spacing,
	typography,
	useTheme,
} from '@/src/theme'

const REFRESH_MS = 60_000

export function TodayScreen () {
	const { colors } = useTheme()
	const { t, locale } = useI18n()
	const navigation =
		useNavigation<BottomTabNavigationProp<MainTabParamList, 'Today'>>()
	const { schedule, overrides, clearDayOverride, notificationSettings } =
		useAppBootstrap()
	const [now, setNow] = useState(() => new Date())

	const refreshNow = useCallback(() => {
		setNow(new Date())
	}, [])

	useFocusEffect(
		useCallback(() => {
			refreshNow()
		}, [refreshNow]),
	)

	useEffect(() => {
		const interval = setInterval(refreshNow, REFRESH_MS)
		const sub = AppState.addEventListener('change', (state) => {
			if (state === 'active') {
				refreshNow()
			}
		})
		return () => {
			clearInterval(interval)
			sub.remove()
		}
	}, [refreshNow])

	const overview = useMemo(() => {
		if (!schedule) {
			return null
		}
		return getTodayOverview(schedule, overrides, now)
	}, [schedule, overrides, now])

	// Localized strings are rebuilt from the same overview model so the
	// shift-window logic stays in the domain layer.
	const copy = useMemo(() => {
		if (!schedule || !overview) {
			return null
		}
		const remainingMinutes = getCurrentShiftState(
			schedule,
			overrides,
			now,
		).remainingMinutes
		const nextDay = overview.next.found
			? getEffectiveDay(schedule, overview.next.date, overrides)
			: null
		return buildTodayCopy({
			t,
			locale,
			overview,
			remainingMinutes,
			nextDay,
		})
	}, [schedule, overview, overrides, now, t, locale])

	if (!schedule || !overview || !copy) {
		return (
			<Screen includeBottomSafeArea={false}>
				<Text style={[styles.title, { color: colors.textPrimary }]}>
					{t('common.createScheduleFirst')}
				</Text>
				<AppButton
					label={t('today.createSchedule')}
					onPress={() => {
						navigation.getParent()?.navigate('Onboarding' as never)
					}}
				/>
			</Screen>
		)
	}

	const handleOpenCalendar = () => {
		navigation.navigate('Calendar', {
			screen: 'CalendarHome',
			params: { focusDate: overview.todayDate },
		})
	}

	const handleEditToday = () => {
		navigation.navigate('Calendar', {
			screen: 'EditDay',
			params: { date: overview.todayDate },
		})
	}

	return (
		<Screen
			includeBottomSafeArea={false}
			footer={<BannerAdSlot placement="today" />}
		>
			<View style={styles.switcherRow}>
				<ProfileSwitcher />
			</View>
			<SurfaceCard style={styles.hero}>
				<Text
					style={[styles.headline, { color: colors.textPrimary }]}
					accessibilityRole="header"
				>
					{copy.headline}
				</Text>
				{copy.hoursLine ? (
					<Text style={[styles.hours, { color: colors.textSecondary }]}>
						{copy.hoursLine}
					</Text>
				) : null}
				{copy.statusLine ? (
					<Text style={[styles.status, { color: colors.primary }]}>
						{copy.statusLine}
					</Text>
				) : null}
				{copy.completedMeta ? (
					<Text style={[styles.hours, { color: colors.textSecondary }]}>
						{copy.completedMeta}
					</Text>
				) : null}
				{copy.durationLine ? (
					<Text style={[styles.meta, { color: colors.textTertiary }]}>
						{copy.durationLine}
					</Text>
				) : null}
				{copy.breakLine ? (
					<Text style={[styles.meta, { color: colors.textTertiary }]}>
						{copy.breakLine}
					</Text>
				) : null}
				{notificationSettings?.enabled ? (
					<Text style={[styles.meta, { color: colors.textTertiary }]}>
						{formatEnabledRemindersCaptionLabel(
							t,
							notificationSettings.offsetsMinutes,
						)}
					</Text>
				) : null}
			</SurfaceCard>

			<SurfaceCard style={styles.block}>
				<Text style={[styles.label, { color: colors.textTertiary }]}>
					{t('today.next')}
				</Text>
				{copy.nextEmptyMessage ? (
					<Text style={[styles.body, { color: colors.textPrimary }]}>
						{copy.nextEmptyMessage}
					</Text>
				) : (
					<>
						<Text style={[styles.bodyStrong, { color: colors.textPrimary }]}>
							{copy.nextWhen}
						</Text>
						<Text style={[styles.body, { color: colors.textSecondary }]}>
							{copy.nextTitle}
						</Text>
					</>
				)}
			</SurfaceCard>

			<SurfaceCard style={styles.compact}>
				<Text style={[styles.label, { color: colors.textTertiary }]}>
					{t('common.tomorrow')}
				</Text>
				<Text
					style={[styles.bodyStrong, { color: colors.textPrimary }]}
					numberOfLines={1}
				>
					{copy.tomorrowLine}
				</Text>
			</SurfaceCard>

			{copy.overtimeLine ? (
				<SurfaceCard style={styles.compact}>
					<Text style={[styles.label, { color: colors.textTertiary }]}>
						{t('override.overtime')}
					</Text>
					<Text style={[styles.bodyStrong, { color: colors.accent }]}>
						{copy.overtimeLine}
					</Text>
				</SurfaceCard>
			) : null}

			{overview.note ? (
				<SurfaceCard style={styles.block}>
					<Text style={[styles.label, { color: colors.textTertiary }]}>
						{t('today.note')}
					</Text>
					{/* User-authored note: never translated. */}
					<Text style={[styles.body, { color: colors.textPrimary }]}>
						{overview.note}
					</Text>
				</SurfaceCard>
			) : null}

			<View style={styles.actions}>
				<AppButton
					label={t('today.openCalendar')}
					variant="secondary"
					onPress={handleOpenCalendar}
				/>
				<AppButton
					label={t('today.editToday')}
					onPress={handleEditToday}
				/>
				{overview.today.isOverridden ? (
					<AppButton
						label={t('day.restore')}
						variant="ghost"
						onPress={() => {
							void clearDayOverride(overview.todayDate)
						}}
					/>
				) : null}
			</View>
		</Screen>
	)
}

const styles = StyleSheet.create({
	switcherRow: {
		marginBottom: spacing.sm,
	},
	title: {
		...typography.title,
		marginBottom: spacing.lg,
	},
	hero: {
		gap: spacing.xxs,
		marginBottom: spacing.sm,
		paddingVertical: spacing.md,
	},
	headline: {
		...typography.title,
	},
	hours: {
		...typography.subtitle,
	},
	status: {
		...typography.bodyStrong,
		marginTop: spacing.xxs,
	},
	meta: {
		...typography.caption,
	},
	block: {
		gap: 2,
		marginBottom: spacing.sm,
		paddingVertical: spacing.md,
	},
	compact: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: spacing.sm,
		marginBottom: spacing.sm,
		paddingVertical: spacing.sm,
	},
	label: {
		...typography.label,
	},
	body: {
		...typography.body,
	},
	bodyStrong: {
		...typography.bodyStrong,
		flexShrink: 1,
	},
	actions: {
		gap: spacing.sm,
		marginTop: spacing.xs,
		paddingBottom: spacing.lg,
	},
})
