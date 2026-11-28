/**
 * Statistics tab — period totals over effective days (cycle + overrides).
 */

import { useCallback, useMemo, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs'

import { PeriodChips } from '@/src/components/PeriodChips'
import { ProfileSwitcher } from '@/src/components/ProfileSwitcher'
import { Screen } from '@/src/components/Screen'
import { AppButton, SecondaryLink, SurfaceCard } from '@/src/components/ui'
import { BannerAdSlot, useAds } from '@/src/ads'
import {
	ANALYTICS_EVENTS,
	trackEvent,
} from '@/src/analytics'
import {
	computePeriodStats,
	computeSalaryForPeriod,
	isSalaryEnabled,
	resolveAuthoritativeSalaryCurrency,
	resolveStatsPeriod,
	type SalaryCurrencyCode,
	type StatsPeriodKind,
} from '@/src/domain'
import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import {
	formatMoneyFromMinor,
	useI18n,
	type CurrencyCode,
} from '@/src/i18n'
import {
	formatCountLabel,
	formatDurationLabel,
	formatStatsPeriodLabelLocalized,
} from '@/src/i18n/ui-copy'
import type { MainTabParamList } from '@/src/navigation/types'
import {
	spacing,
	typography,
	useTheme,
} from '@/src/theme'

export function StatsScreen () {
	const { colors } = useTheme()
	const { t, locale, currency: uiCurrencyPreference } = useI18n()
	const navigation =
		useNavigation<BottomTabNavigationProp<MainTabParamList, 'Stats'>>()
	const { schedule, overrides, salarySettings, activeProfile, primaryProfile } =
		useAppBootstrap()
	const { recordInteraction } = useAds()
	const [period, setPeriod] = useState<StatsPeriodKind>('30')
	const [now, setNow] = useState(() => new Date())
	const salaryCurrency = resolveAuthoritativeSalaryCurrency(
		salarySettings,
		uiCurrencyPreference as SalaryCurrencyCode,
	).currencyCode as CurrencyCode

	useFocusEffect(
		useCallback(() => {
			setNow(new Date())
			trackEvent(ANALYTICS_EVENTS.statisticsViewed, {
				period_type: period,
			})
			recordInteraction()
			// Legacy statistics_viewed interstitial removed — unified policy uses
			// schedule_share_return + launch_threshold only.
			// period is read once on focus; changing chips should not re-fire leave hooks.
			// eslint-disable-next-line react-hooks/exhaustive-deps
		}, [recordInteraction]),
	)

	const range = useMemo(() => {
		if (!schedule) {
			return null
		}
		return resolveStatsPeriod(period, schedule.startDate, now)
	}, [schedule, period, now])

	const stats = useMemo(() => {
		if (!schedule || !range) {
			return null
		}
		return computePeriodStats(
			schedule,
			overrides,
			range.startDate,
			range.endDate,
		)
	}, [schedule, overrides, range])

	const salaryTotals = useMemo(() => {
		const salaryOwner =
			activeProfile != null &&
			primaryProfile != null &&
			activeProfile.id === primaryProfile.id
		if (
			!schedule ||
			!range ||
			!isSalaryEnabled(salarySettings) ||
			!salaryOwner
		) {
			return null
		}
		return computeSalaryForPeriod(
			schedule,
			overrides,
			salarySettings,
			range.startDate,
			range.endDate,
		)
	}, [schedule, overrides, range, salarySettings, activeProfile, primaryProfile])

	if (!schedule) {
		return (
			<Screen includeBottomSafeArea={false}>
				<Text style={[styles.title, { color: colors.textPrimary }]}>
					{t('common.createScheduleFirst')}
				</Text>
			</Screen>
		)
	}

	if (!range || !stats) {
		return null
	}

	const periodLabel = formatStatsPeriodLabelLocalized(period, range, locale)
	const isPrimaryActive =
		activeProfile != null &&
		primaryProfile != null &&
		activeProfile.id === primaryProfile.id
	const shiftsLabel = formatCountLabel(t, locale, 'shifts', stats.workShifts)
	const secondary = [
		stats.vacationDays > 0
			? {
				label: t('override.vacation'),
				value: formatCountLabel(t, locale, 'days', stats.vacationDays),
			}
			: null,
		stats.sickDays > 0
			? {
				label: t('override.sick'),
				value: formatCountLabel(t, locale, 'days', stats.sickDays),
			}
			: null,
		stats.dayOffDays > 0
			? {
				label: t('override.dayOff'),
				value: formatCountLabel(t, locale, 'days', stats.dayOffDays),
			}
			: null,
		stats.extraShifts > 0
			? {
				label: t('stats.extraShifts'),
				value: String(stats.extraShifts),
			}
			: null,
		stats.overtimeMinutes > 0
			? {
				label: t('override.overtime'),
				value: formatDurationLabel(t, stats.overtimeMinutes),
			}
			: null,
	].filter((item): item is { label: string; value: string } => item != null)

	return (
		<Screen
			includeBottomSafeArea={false}
			footer={<BannerAdSlot placement="statistics" />}
		>
			<View style={styles.switcherRow}>
				<ProfileSwitcher />
			</View>
			<Text
				style={[styles.title, { color: colors.textPrimary }]}
				accessibilityRole="header"
			>
				{t('stats.title')}
			</Text>
			<PeriodChips value={period} onChange={setPeriod} />
			<Text style={[styles.range, { color: colors.textSecondary }]}>
				{periodLabel}
			</Text>

			<SurfaceCard style={styles.summary}>
				<Text style={[styles.summaryLabel, { color: colors.textTertiary }]}>
					{t('stats.forPeriod')}
				</Text>
				<Text style={[styles.summaryShifts, { color: colors.textPrimary }]}>
					{shiftsLabel}
				</Text>
				<Text style={[styles.summaryHours, { color: colors.primary }]}>
					{formatDurationLabel(t, stats.workMinutes)}
				</Text>
			</SurfaceCard>

			<SurfaceCard style={styles.breakdown}>
				<BreakdownRow
					label={t('stats.dayShifts')}
					value={String(stats.dayShifts)}
				/>
				<BreakdownRow
					label={t('stats.nightShifts')}
					value={String(stats.nightShifts)}
				/>
				{stats.otherWorkShifts > 0 ? (
					<BreakdownRow
						label={t('stats.otherShifts')}
						value={String(stats.otherWorkShifts)}
					/>
				) : null}
				<BreakdownRow
					label={t('stats.daysOff')}
					value={String(stats.offDays)}
				/>
			</SurfaceCard>

			{salaryTotals ? (
				<Pressable
					accessibilityRole="button"
					accessibilityLabel={t('stats.estimatedEarnings')}
					onPress={() => {
						navigation.navigate('More', { screen: 'Salary' })
					}}
				>
					<SurfaceCard style={styles.salaryCard}>
						<Text
							style={[
								styles.salaryLabel,
								{ color: colors.textTertiary },
							]}
						>
							{t('stats.estimatedEarnings')}
						</Text>
						<Text
							style={[
								styles.salaryValue,
								{ color: colors.textPrimary },
							]}
						>
							{formatMoneyFromMinor(
								salaryTotals.totalPayMinor,
								salaryCurrency,
								locale,
							)}
						</Text>
					</SurfaceCard>
				</Pressable>
			) : isPrimaryActive ? (
				<View style={styles.salarySetup}>
					<SecondaryLink
						label={t('stats.setupSalary')}
						onPress={() => {
							navigation.navigate('More', {
								screen: 'Salary',
							})
						}}
					/>
				</View>
			) : isSalaryEnabled(salarySettings) ? (
				<Text
					style={[styles.salaryNote, { color: colors.textTertiary }]}
				>
					{t('stats.salaryPrimaryOnly')}
				</Text>
			) : null}

			{secondary.length > 0 ? (
				<SurfaceCard style={styles.breakdown}>
					{secondary.map((item) => (
						<BreakdownRow
							key={item.label}
							label={item.label}
							value={item.value}
						/>
					))}
				</SurfaceCard>
			) : null}

			<View style={styles.footer}>
				<AppButton
					label={t('stats.openCalendar')}
					variant="secondary"
					onPress={() => {
						navigation.navigate('Calendar', {
							screen: 'CalendarHome',
						})
					}}
				/>
			</View>
		</Screen>
	)
}

type BreakdownRowProps = {
	label: string
	value: string
}

function BreakdownRow ({ label, value }: BreakdownRowProps) {
	const { colors } = useTheme()
	return (
		<View style={styles.row}>
			<Text style={[styles.rowLabel, { color: colors.textSecondary }]}>
				{label}
			</Text>
			<Text style={[styles.rowValue, { color: colors.textPrimary }]}>
				{value}
			</Text>
		</View>
	)
}

const styles = StyleSheet.create({
	switcherRow: {
		marginBottom: spacing.sm,
	},
	title: {
		...typography.title,
		marginBottom: spacing.sm,
	},
	range: {
		...typography.caption,
		marginBottom: spacing.md,
	},
	summary: {
		gap: spacing.xxs,
		marginBottom: spacing.sm,
	},
	summaryLabel: {
		...typography.label,
	},
	summaryShifts: {
		...typography.display,
	},
	summaryHours: {
		...typography.subtitle,
	},
	breakdown: {
		gap: spacing.sm,
		marginBottom: spacing.sm,
	},
	salaryCard: {
		gap: spacing.xxs,
		marginBottom: spacing.sm,
	},
	salaryLabel: {
		...typography.label,
	},
	salaryValue: {
		...typography.subtitle,
	},
	salarySetup: {
		marginBottom: spacing.sm,
	},
	salaryNote: {
		...typography.caption,
		marginBottom: spacing.sm,
	},
	row: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: spacing.sm,
		minHeight: 28,
	},
	rowLabel: {
		...typography.body,
	},
	rowValue: {
		...typography.bodyStrong,
	},
	footer: {
		marginTop: spacing.sm,
		paddingBottom: spacing.lg,
	},
})
