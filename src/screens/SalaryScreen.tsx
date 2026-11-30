/**
 * Estimated earnings: first-open setup or period breakdown.
 */

import { useCallback, useMemo, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { PeriodChips } from '@/src/components/PeriodChips'
import { SalarySettingsForm } from '@/src/components/SalarySettingsForm'
import { Screen } from '@/src/components/Screen'
import { AppButton, SurfaceCard } from '@/src/components/ui'
import { BannerAdSlot, useAdsProtectedFlow } from '@/src/ads'
import {
	computeSalaryForPeriod,
	isSalaryEnabled,
	resolveAuthoritativeSalaryCurrency,
	resolveStatsPeriod,
	type SalaryCurrencyCode,
	type SalarySettings,
	type StatsPeriodKind,
} from '@/src/domain'
import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import {
	formatMoneyDeltaFromMinor,
	formatMoneyFromMinor,
	useI18n,
	type CurrencyCode,
} from '@/src/i18n'
import {
	formatDurationLabel,
	formatStatsPeriodLabelLocalized,
} from '@/src/i18n/ui-copy'
import type { MoreStackParamList } from '@/src/navigation/types'
import { spacing, typography, useTheme } from '@/src/theme'

type Props = NativeStackScreenProps<MoreStackParamList, 'Salary'>

export function SalaryScreen ({ navigation }: Props) {
	const { colors } = useTheme()
	const { t, locale, currency: uiCurrencyPreference } = useI18n()
	const {
		schedule,
		overrides,
		salarySettings,
		persistSalarySettings,
		primaryProfile,
		activeProfile,
	} = useAppBootstrap()
	useAdsProtectedFlow()
	const [period, setPeriod] = useState<StatsPeriodKind>('30')
	const [now, setNow] = useState(() => new Date())
	// Persisted salary denomination is authoritative for display — not UI currency.
	const salaryCurrency = resolveAuthoritativeSalaryCurrency(
		salarySettings,
		uiCurrencyPreference as SalaryCurrencyCode,
	).currencyCode as CurrencyCode

	useFocusEffect(
		useCallback(() => {
			setNow(new Date())
		}, []),
	)

	const salarySchedule = primaryProfile?.schedule ?? schedule
	const salaryOverrides = primaryProfile?.overrides ?? overrides
	const enabled = isSalaryEnabled(salarySettings)

	const range = useMemo(() => {
		if (!salarySchedule || !enabled) {
			return null
		}
		return resolveStatsPeriod(period, salarySchedule.startDate, now)
	}, [salarySchedule, enabled, period, now])

	const totals = useMemo(() => {
		if (!salarySchedule || !range || !salarySettings || !enabled) {
			return null
		}
		return computeSalaryForPeriod(
			salarySchedule,
			salaryOverrides,
			salarySettings,
			range.startDate,
			range.endDate,
		)
	}, [salarySchedule, salaryOverrides, salarySettings, range, enabled])

	const handleSave = (next: SalarySettings) => {
		void persistSalarySettings(next)
	}

	const salaryFooter = <BannerAdSlot placement="salary" />

	if (!schedule) {
		return (
			<Screen
				includeBottomSafeArea={false}
				footer={salaryFooter}
			>
				<Text style={[styles.lead, { color: colors.textPrimary }]}>
					{t('common.createScheduleFirst')}
				</Text>
			</Screen>
		)
	}

	if (!enabled) {
		return (
			<Screen
				includeBottomSafeArea={false}
				footer={salaryFooter}
			>
				{primaryProfile ? (
					<Text style={[styles.owner, { color: colors.textSecondary }]}>
						{t('salary.owner', { name: primaryProfile.name })}
					</Text>
				) : null}
				<Text
					style={[styles.lead, { color: colors.textSecondary }]}
				>
					{t('salary.intro')}
				</Text>
				<SalarySettingsForm
					initial={salarySettings}
					firstOpen
					onSave={handleSave}
				/>
			</Screen>
		)
	}

	if (!range || !totals) {
		return null
	}

	const periodLabel = formatStatsPeriodLabelLocalized(period, range, locale)

	return (
		<Screen
			includeBottomSafeArea={false}
			footer={salaryFooter}
		>
			{primaryProfile ? (
				<Text style={[styles.owner, { color: colors.textSecondary }]}>
					{t('salary.owner', { name: primaryProfile.name })}
				</Text>
			) : null}
			{activeProfile &&
			primaryProfile &&
			activeProfile.id !== primaryProfile.id ? (
				<Text style={[styles.owner, { color: colors.textTertiary }]}>
					{t('salary.primaryOnly')}
				</Text>
			) : null}
			<PeriodChips value={period} onChange={setPeriod} />
			<Text style={[styles.range, { color: colors.textSecondary }]}>
				{periodLabel}
			</Text>

			<SurfaceCard style={styles.totalCard}>
				<Text style={[styles.totalLabel, { color: colors.textTertiary }]}>
					{t('salary.estimated')}
				</Text>
				<Text style={[styles.totalValue, { color: colors.textPrimary }]}>
					{formatMoneyFromMinor(
						totals.totalPayMinor,
						salaryCurrency,
						locale,
					)}
				</Text>
			</SurfaceCard>

			<SurfaceCard style={styles.breakdown}>
				<BreakdownRow
					label={t('salary.scheduledDays')}
					value={String(totals.regularShifts + totals.extraShifts)}
				/>
				<BreakdownRow
					label={t('salary.scheduledHours')}
					value={formatDurationLabel(t, totals.scheduledMinutes)}
				/>
				{totals.unpaidBreakMinutes > 0 ? (
					<BreakdownRow
						label={t('salary.unpaidBreakHours')}
						value={formatDurationLabel(t, totals.unpaidBreakMinutes)}
					/>
				) : null}
				<BreakdownRow
					label={t('salary.paidHours')}
					value={formatDurationLabel(
						t,
						totals.regularMinutes + totals.extraShiftMinutes,
					)}
				/>
				{totals.nightMinutes > 0 ? (
					<BreakdownRow
						label={t('salary.paidNightHours')}
						value={formatDurationLabel(t, totals.nightMinutes)}
					/>
				) : null}
				{totals.overtimeMinutes > 0 ? (
					<BreakdownRow
						label={t('salary.overtimeHours')}
						value={formatDurationLabel(t, totals.overtimeMinutes)}
					/>
				) : null}
			</SurfaceCard>

			<SurfaceCard style={styles.breakdown}>
				<BreakdownRow
					label={t('salary.basePay')}
					value={formatMoneyFromMinor(
						totals.regularPayMinor,
						salaryCurrency,
						locale,
					)}
				/>
				{totals.nightBonusMinor > 0 ? (
					<BreakdownRow
						label={t('salary.night')}
						value={formatMoneyDeltaFromMinor(
							totals.nightBonusMinor,
							salaryCurrency,
							locale,
						)}
					/>
				) : null}
				{totals.weekendPremiumMinor > 0 ? (
					<BreakdownRow
						label={t('salary.weekend')}
						value={formatMoneyDeltaFromMinor(
							totals.weekendPremiumMinor,
							salaryCurrency,
							locale,
						)}
					/>
				) : null}
				{totals.holidayPremiumMinor > 0 ? (
					<BreakdownRow
						label={t('salary.holiday')}
						value={formatMoneyDeltaFromMinor(
							totals.holidayPremiumMinor,
							salaryCurrency,
							locale,
						)}
					/>
				) : null}
				{totals.overtimePayMinor > 0 ? (
					<BreakdownRow
						label={t('salary.overtime')}
						value={formatMoneyDeltaFromMinor(
							totals.overtimePayMinor,
							salaryCurrency,
							locale,
						)}
					/>
				) : null}
				{totals.extraShiftPayMinor > 0 ? (
					<BreakdownRow
						label={t('salary.extra')}
						value={formatMoneyDeltaFromMinor(
							totals.extraShiftPayMinor,
							salaryCurrency,
							locale,
						)}
					/>
				) : null}
			</SurfaceCard>

			<Text style={[styles.disclaimer, { color: colors.textTertiary }]}>
				{t('salary.disclaimerPayslip')}
			</Text>
			<Text style={[styles.disclaimer, { color: colors.textTertiary }]}>
				{t('salary.disclaimerExclusions')}
			</Text>
			<Text style={[styles.note, { color: colors.textSecondary }]}>
				{t('salary.disclaimerLeave')}
			</Text>

			<View style={styles.footer}>
				<AppButton
					label={t('salary.settings')}
					variant="secondary"
					onPress={() => navigation.navigate('SalarySettings')}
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
	lead: {
		...typography.body,
		marginBottom: spacing.md,
	},
	owner: {
		...typography.caption,
		marginBottom: spacing.sm,
	},
	range: {
		...typography.caption,
		marginBottom: spacing.md,
	},
	totalCard: {
		gap: spacing.xxs,
		marginBottom: spacing.sm,
	},
	totalLabel: {
		...typography.label,
	},
	totalValue: {
		...typography.display,
	},
	breakdown: {
		gap: spacing.sm,
		marginBottom: spacing.md,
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
	disclaimer: {
		...typography.caption,
		marginBottom: spacing.xs,
	},
	note: {
		...typography.caption,
		marginBottom: spacing.md,
	},
	footer: {
		paddingBottom: spacing.xl,
	},
})
