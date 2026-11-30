/**
 * Compare two schedules — monthly calendar, stats, selected-day details.
 * Read-only over existing profiles; does not mutate cycles or overrides.
 * Results are schedule-day comparisons, not minute-level free-time overlap.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
	Pressable,
	StyleSheet,
	Text,
	View,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { MonthCalendar } from '@/src/components/MonthCalendar'
import { Screen } from '@/src/components/Screen'
import { AppButton, SecondaryLink, SurfaceCard } from '@/src/components/ui'
import { BannerAdSlot } from '@/src/ads'
import {
	addMonths,
	buildCompareSchedulesBundle,
	buildMonthGrid,
	COMPARE_FUTURE_SEARCH_DAYS,
	compareSchedulesOnDate,
	formatShiftHours,
	parseCalendarDate,
	todayCalendarDate,
	type CompareDayCategory,
	type ScheduleProfile,
} from '@/src/domain'
import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import {
	formatMonthYear,
	resolveWeekStartsOn,
	useI18n,
} from '@/src/i18n'
import { localizeEffectiveShift } from '@/src/i18n/ui-copy'
import type { MoreStackParamList } from '@/src/navigation/types'
import {
	readComparePreferences,
	writeComparePreferences,
} from '@/src/storage/compare-preferences'
import {
	radius,
	spacing,
	touchTarget,
	typography,
	useTheme,
} from '@/src/theme'

type Props = NativeStackScreenProps<MoreStackParamList, 'CompareSchedules'>

function categoryMessageKey (
	category: CompareDayCategory,
):
	| 'compare.category.bothOff'
	| 'compare.category.bothWork'
	| 'compare.category.onlyFirst'
	| 'compare.category.onlySecond'
	| 'compare.category.mixed' {
	switch (category) {
		case 'both_scheduled_off':
			return 'compare.category.bothOff'
		case 'both_work':
			return 'compare.category.bothWork'
		case 'only_first_works':
			return 'compare.category.onlyFirst'
		case 'only_second_works':
			return 'compare.category.onlySecond'
		default:
			return 'compare.category.mixed'
	}
}

function pickInitialIds (
	profiles: ScheduleProfile[],
	activeId: string | null,
	saved: { firstProfileId: string | null; secondProfileId: string | null },
): { firstId: string | null; secondId: string | null } {
	const ids = new Set(profiles.map((p) => p.id))
	let first =
		(saved.firstProfileId && ids.has(saved.firstProfileId)
			? saved.firstProfileId
			: null) ??
		activeId ??
		profiles[0]?.id ??
		null
	let second =
		(saved.secondProfileId && ids.has(saved.secondProfileId)
			? saved.secondProfileId
			: null) ??
		profiles.find((p) => p.id !== first)?.id ??
		null
	if (first && second && first === second) {
		second = profiles.find((p) => p.id !== first)?.id ?? null
	}
	return { firstId: first, secondId: second }
}

export function CompareSchedulesScreen ({ navigation }: Props) {
	const { colors } = useTheme()
	const { t, locale, weekStart } = useI18n()
	const { profiles, activeProfile } = useAppBootstrap()
	const activeProfileId = activeProfile?.id ?? null
	const today = todayCalendarDate()
	const todayParts = parseCalendarDate(today)

	const [visible, setVisible] = useState({
		year: todayParts.year,
		month: todayParts.month,
	})
	const [selectedDate, setSelectedDate] = useState(today)
	const [firstId, setFirstId] = useState<string | null>(null)
	const [secondId, setSecondId] = useState<string | null>(null)
	const [prefsReady, setPrefsReady] = useState(false)

	useEffect(() => {
		let cancelled = false
		void (async () => {
			const saved = await readComparePreferences()
			if (cancelled) return
			const picked = pickInitialIds(profiles, activeProfileId, saved)
			setFirstId(picked.firstId)
			setSecondId(picked.secondId)
			setPrefsReady(true)
		})()
		return () => {
			cancelled = true
		}
	}, [profiles, activeProfileId])

	// Resolve against the live profile list so deleted IDs fail soft.
	const resolvedIds = useMemo(() => {
		const ids = new Set(profiles.map((p) => p.id))
		let resolvedFirst =
			firstId && ids.has(firstId) ? firstId : (profiles[0]?.id ?? null)
		let resolvedSecond =
			secondId && ids.has(secondId) && secondId !== resolvedFirst
				? secondId
				: (profiles.find((p) => p.id !== resolvedFirst)?.id ?? null)
		if (
			resolvedFirst &&
			resolvedSecond &&
			resolvedFirst === resolvedSecond
		) {
			resolvedSecond =
				profiles.find((p) => p.id !== resolvedFirst)?.id ?? null
		}
		return { firstId: resolvedFirst, secondId: resolvedSecond }
	}, [profiles, firstId, secondId])

	useEffect(() => {
		if (!prefsReady) return
		void writeComparePreferences({
			firstProfileId: resolvedIds.firstId,
			secondProfileId: resolvedIds.secondId,
		})
	}, [resolvedIds.firstId, resolvedIds.secondId, prefsReady])

	const first = useMemo(
		() => profiles.find((p) => p.id === resolvedIds.firstId) ?? null,
		[profiles, resolvedIds.firstId],
	)
	const second = useMemo(
		() => profiles.find((p) => p.id === resolvedIds.secondId) ?? null,
		[profiles, resolvedIds.secondId],
	)

	const weekStartsOn = resolveWeekStartsOn(weekStart, locale)
	const cells = useMemo(
		() => buildMonthGrid(visible.year, visible.month, weekStartsOn),
		[visible.year, visible.month, weekStartsOn],
	)

	const bundle = useMemo(() => {
		if (!first || !second) return null
		return buildCompareSchedulesBundle({
			first,
			second,
			year: visible.year,
			month: visible.month,
			fromDate: today,
		})
	}, [first, second, visible.year, visible.month, today])

	const combinedByDate = useMemo(() => {
		if (!bundle) return undefined
		const map: Record<string, { left: string; right: string }> = {}
		for (const day of bundle.month.days) {
			const left = localizeEffectiveShift(
				day.first.effective,
				locale,
			).shortName
			const right = localizeEffectiveShift(
				day.second.effective,
				locale,
			).shortName
			map[day.date] = { left, right }
		}
		return map
	}, [bundle, locale])

	const commonOffSet = useMemo(() => {
		if (!bundle) return undefined
		return new Set(bundle.month.stats.commonScheduledOffDates)
	}, [bundle])

	const selected = useMemo(() => {
		if (!first || !second) return null
		const fromMonth = bundle?.month.days.find((d) => d.date === selectedDate)
		if (fromMonth) return fromMonth
		return compareSchedulesOnDate(first, second, selectedDate)
	}, [bundle, selectedDate, first, second])

	const handleSelectDate = useCallback((date: string) => {
		const parts = parseCalendarDate(date)
		setSelectedDate(date)
		setVisible((current) => {
			if (parts.year === current.year && parts.month === current.month) {
				return current
			}
			return { year: parts.year, month: parts.month }
		})
	}, [])

	const goToday = useCallback(() => {
		handleSelectDate(today)
	}, [handleSelectDate, today])

	const swapProfiles = useCallback(() => {
		setFirstId(resolvedIds.secondId)
		setSecondId(resolvedIds.firstId)
	}, [resolvedIds.firstId, resolvedIds.secondId])

	const openAddProfile = useCallback(() => {
		navigation.getParent()?.getParent()?.navigate('AddProfile' as never)
	}, [navigation])

	if (profiles.length < 2) {
		return (
			<Screen
				includeBottomSafeArea={false}
				footer={<BannerAdSlot placement="compare" />}
			>
				<Text style={[styles.title, { color: colors.textPrimary }]}>
					{t('compare.title')}
				</Text>
				<SurfaceCard style={styles.card}>
					<Text style={[styles.body, { color: colors.textSecondary }]}>
						{t('compare.needTwoProfiles')}
					</Text>
					<AppButton
						label={t('compare.createProfile')}
						onPress={openAddProfile}
					/>
					<SecondaryLink
						label={t('compare.openProfiles')}
						onPress={() => navigation.navigate('MySchedules')}
					/>
				</SurfaceCard>
			</Screen>
		)
	}

	return (
		<Screen
			includeBottomSafeArea={false}
			footer={<BannerAdSlot placement="compare" />}
		>
			<Text style={[styles.title, { color: colors.textPrimary }]}>
				{t('compare.title')}
			</Text>
			<Text style={[styles.disclaimer, { color: colors.textTertiary }]}>
				{t('compare.scheduleDayDisclaimer')}
			</Text>
			{first && second ? (
				<SecondaryLink
					label={t('export.shareCompareImage')}
					onPress={() => {
						navigation.getParent()?.navigate('Calendar', {
							screen: 'ShareExport',
							params: {
								year: visible.year,
								month: visible.month,
								combined: true,
								peerId: second.id,
								profileId: first.id,
							},
						})
					}}
				/>
			) : null}

			<SurfaceCard style={styles.card}>
				<Text style={[styles.label, { color: colors.textSecondary }]}>
					{t('compare.profileA')}
				</Text>
				<View style={styles.chipRow}>
					{profiles.map((p) => {
						const selectedChip = p.id === resolvedIds.firstId
						return (
							<Pressable
								key={`a-${p.id}`}
								accessibilityRole="button"
								accessibilityLabel={t('compare.selectProfileA', {
									name: p.name,
								})}
								accessibilityState={{ selected: selectedChip }}
								onPress={() => {
									if (p.id === resolvedIds.secondId) {
										setSecondId(resolvedIds.firstId)
									}
									setFirstId(p.id)
								}}
								style={[
									styles.chip,
									{
										backgroundColor: selectedChip
											? colors.primaryMuted
											: colors.surfaceMuted,
										borderColor: selectedChip
											? colors.primary
											: colors.border,
									},
								]}
							>
								<Text
									style={{
										color: colors.textPrimary,
										...typography.label,
									}}
									numberOfLines={1}
								>
									{p.name}
								</Text>
							</Pressable>
						)
					})}
				</View>
				<Text style={[styles.label, { color: colors.textSecondary }]}>
					{t('compare.profileB')}
				</Text>
				<View style={styles.chipRow}>
					{profiles.map((p) => {
						const selectedChip = p.id === resolvedIds.secondId
						return (
							<Pressable
								key={`b-${p.id}`}
								accessibilityRole="button"
								accessibilityLabel={t('compare.selectProfileB', {
									name: p.name,
								})}
								accessibilityState={{ selected: selectedChip }}
								onPress={() => {
									if (p.id === resolvedIds.firstId) {
										setFirstId(resolvedIds.secondId)
									}
									setSecondId(p.id)
								}}
								style={[
									styles.chip,
									{
										backgroundColor: selectedChip
											? colors.primaryMuted
											: colors.surfaceMuted,
										borderColor: selectedChip
											? colors.primary
											: colors.border,
									},
								]}
							>
								<Text
									style={{
										color: colors.textPrimary,
										...typography.label,
									}}
									numberOfLines={1}
								>
									{p.name}
								</Text>
							</Pressable>
						)
					})}
				</View>
				<SecondaryLink label={t('compare.swap')} onPress={swapProfiles} />
			</SurfaceCard>

			{first && second && bundle ? (
				<>
					<View style={styles.monthNav}>
						<Pressable
							accessibilityRole="button"
							accessibilityLabel={t('compare.prevMonth')}
							onPress={() =>
								setVisible((v) => addMonths(v.year, v.month, -1))
							}
							style={styles.navBtn}
						>
							<Ionicons
								name="chevron-back"
								size={22}
								color={colors.primary}
							/>
						</Pressable>
						<Text
							style={[styles.monthTitle, { color: colors.textPrimary }]}
						>
							{formatMonthYear(visible.year, visible.month, locale)}
						</Text>
						<Pressable
							accessibilityRole="button"
							accessibilityLabel={t('compare.nextMonth')}
							onPress={() =>
								setVisible((v) => addMonths(v.year, v.month, 1))
							}
							style={styles.navBtn}
						>
							<Ionicons
								name="chevron-forward"
								size={22}
								color={colors.primary}
							/>
						</Pressable>
					</View>
					<SecondaryLink label={t('compare.today')} onPress={goToday} />

					<SurfaceCard style={styles.card}>
						<MonthCalendar
							cells={cells}
							shiftsByDate={{}}
							combinedByDate={combinedByDate}
							commonOffDates={commonOffSet}
							todayDate={today}
							selectedDate={selectedDate}
							onSelectDate={handleSelectDate}
						/>
						<Text
							style={[styles.legend, { color: colors.textSecondary }]}
						>
							{t('compare.legend', {
								a: first.name,
								b: second.name,
							})}
						</Text>
						<Text
							style={[styles.legend, { color: colors.textTertiary }]}
						>
							{t('compare.legendCommonOff')}
						</Text>
					</SurfaceCard>

					<SurfaceCard style={styles.card}>
						<Text
							style={[styles.section, { color: colors.textPrimary }]}
						>
							{t('compare.statsTitle')}
						</Text>
						<Text style={[styles.body, { color: colors.textSecondary }]}>
							{t('compare.stats.commonOff', {
								count: String(bundle.month.stats.commonScheduledDaysOff),
							})}
						</Text>
						<Text style={[styles.body, { color: colors.textSecondary }]}>
							{t('compare.stats.bothWork', {
								count: String(bundle.month.stats.bothWork),
							})}
						</Text>
						<Text style={[styles.body, { color: colors.textSecondary }]}>
							{t('compare.stats.onlyFirst', {
								name: first.name,
								count: String(bundle.month.stats.onlyFirstWorks),
							})}
						</Text>
						<Text style={[styles.body, { color: colors.textSecondary }]}>
							{t('compare.stats.onlySecond', {
								name: second.name,
								count: String(bundle.month.stats.onlySecondWorks),
							})}
						</Text>
						<Text style={[styles.body, { color: colors.textTertiary }]}>
							{bundle.outlook.nextCommonScheduledOff
								? t('compare.stats.nextCommonOff', {
									date: bundle.outlook.nextCommonScheduledOff,
								})
								: t('compare.stats.nextCommonOffNone', {
									days: String(COMPARE_FUTURE_SEARCH_DAYS),
								})}
						</Text>
						{bundle.outlook.nextCommonOffBlock ? (
							<Text
								style={[styles.body, { color: colors.textTertiary }]}
							>
								{t('compare.stats.nextBlock', {
									start: bundle.outlook.nextCommonOffBlock.startDate,
									end: bundle.outlook.nextCommonOffBlock.endDate,
									count: String(
										bundle.outlook.nextCommonOffBlock.dayCount,
									),
								})}
							</Text>
						) : null}
					</SurfaceCard>

					{selected ? (
						<SurfaceCard style={styles.card}>
							<Text
								style={[styles.section, { color: colors.textPrimary }]}
							>
								{t('compare.dayTitle', { date: selected.date })}
							</Text>
							<Text style={[styles.body, { color: colors.primary }]}>
								{t(categoryMessageKey(selected.category))}
							</Text>
							{([selected.first, selected.second] as const).map(
								(slice) => {
									const loc = localizeEffectiveShift(
										slice.effective,
										locale,
									)
									const hours = formatShiftHours(slice.effective.shift)
									return (
										<View
											key={slice.profileId}
											style={[
												styles.dayBlock,
												{ borderTopColor: colors.border },
											]}
										>
											<Text
												style={[
													styles.section,
													{ color: colors.textPrimary },
												]}
											>
												{slice.profileName}
											</Text>
											<Text
												style={[
													styles.body,
													{ color: colors.textSecondary },
												]}
											>
												{`${loc.shortName} · ${loc.name}`}
											</Text>
											{hours ? (
												<Text
													style={[
														styles.body,
														{ color: colors.textSecondary },
													]}
												>
													{hours}
												</Text>
											) : null}
											{slice.crossesMidnight ? (
												<Text
													style={[
														styles.body,
														{ color: colors.warning },
													]}
												>
													{t('compare.overnight')}
												</Text>
											) : null}
											{slice.effective.isOverridden &&
											slice.effective.override ? (
												<Text
													style={[
														styles.body,
														{ color: colors.textTertiary },
													]}
												>
													{t('compare.override', {
														type: slice.effective.override.type,
													})}
												</Text>
											) : null}
											{slice.dayClass === 'vacation' ? (
												<Text
													style={[
														styles.body,
														{ color: colors.textTertiary },
													]}
												>
													{t('compare.vacation')}
												</Text>
											) : null}
											{slice.dayClass === 'sick' ? (
												<Text
													style={[
														styles.body,
														{ color: colors.textTertiary },
													]}
												>
													{t('compare.sick')}
												</Text>
											) : null}
										</View>
									)
								},
							)}
						</SurfaceCard>
					) : null}
				</>
			) : (
				<SurfaceCard style={styles.card}>
					<Text style={[styles.body, { color: colors.textSecondary }]}>
						{t('compare.pickTwo')}
					</Text>
				</SurfaceCard>
			)}
		</Screen>
	)
}

const styles = StyleSheet.create({
	title: {
		...typography.title,
		marginBottom: spacing.xs,
	},
	disclaimer: {
		...typography.caption,
		marginBottom: spacing.md,
	},
	card: {
		marginBottom: spacing.md,
		gap: spacing.xs,
	},
	label: {
		...typography.label,
		marginTop: spacing.xs,
	},
	chipRow: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.xs,
	},
	chip: {
		paddingHorizontal: spacing.sm,
		paddingVertical: spacing.xs,
		borderRadius: radius.md,
		borderWidth: 1,
		maxWidth: '100%',
		minHeight: touchTarget.min - 8,
		justifyContent: 'center',
	},
	monthNav: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		marginBottom: spacing.xs,
	},
	navBtn: {
		minWidth: touchTarget.min,
		minHeight: touchTarget.min,
		alignItems: 'center',
		justifyContent: 'center',
	},
	monthTitle: {
		...typography.subtitle,
	},
	legend: {
		...typography.caption,
		marginTop: spacing.xs,
	},
	section: {
		...typography.subtitle,
		marginBottom: spacing.xxs,
	},
	body: {
		...typography.body,
		marginBottom: spacing.xxs,
	},
	dayBlock: {
		marginTop: spacing.sm,
		paddingTop: spacing.sm,
		borderTopWidth: StyleSheet.hairlineWidth,
	},
})
