/**
 * Main calendar — cycle engine plus one-day overrides.
 */

import { useCallback, useMemo, useState } from 'react'
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useFocusEffect } from '@react-navigation/native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { DayDetails } from '@/src/components/DayDetails'
import { MonthCalendar } from '@/src/components/MonthCalendar'
import { ProfileSwitcher } from '@/src/components/ProfileSwitcher'
import { Screen } from '@/src/components/Screen'
import { SecondaryLink, SurfaceCard } from '@/src/components/ui'
import { BannerAdSlot, useAds, useAdsProtectionFlag } from '@/src/ads'
import {
	ANALYTICS_EVENTS,
	trackEvent,
} from '@/src/analytics'
import {
	DiscoveryHintModal,
	dismissShareHint,
	recordCalendarVisitForShareHint,
} from '@/src/learning'
import {
	addMonths,
	buildMonthGrid,
	commonDaysOffInMonth,
	computeMonthStats,
	findNextWorkShift,
	formatCalendarDate,
	formatShiftHours,
	getEffectiveDay,
	parseCalendarDate,
	todayCalendarDate,
} from '@/src/domain'
import { createAndShareCalendarPdf } from '@/src/export'
import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import {
	formatMonthYear,
	resolveWeekStartsOn,
	useI18n,
} from '@/src/i18n'
import {
	formatDayListInMonthLabel,
	formatMonthStatsLabel,
	formatNextShiftLabel,
	formatTodaySummaryLabel,
	localizeEffectiveShift,
} from '@/src/i18n/ui-copy'
import type { CalendarStackParamList } from '@/src/navigation/types'
import {
	radius,
	spacing,
	touchTarget,
	typography,
	useTheme,
} from '@/src/theme'

type Props = NativeStackScreenProps<CalendarStackParamList, 'CalendarHome'>

export function CalendarScreen ({ navigation, route }: Props) {
	const { colors } = useTheme()
	const { t, locale, weekStart } = useI18n()
	const { schedule, overrides, clearDayOverride, profiles, activeProfile } =
		useAppBootstrap()
	const { recordInteraction, requestInterstitial, setShareSheet } = useAds()
	const today = todayCalendarDate()
	const todayParts = parseCalendarDate(today)

	const [visible, setVisible] = useState({
		year: todayParts.year,
		month: todayParts.month,
	})
	const [selectedDate, setSelectedDate] = useState(today)
	const [combined, setCombined] = useState(false)
	const [peerId, setPeerId] = useState<string | null>(null)
	const [sharingPdf, setSharingPdf] = useState(false)
	const [shareHintVisible, setShareHintVisible] = useState(false)
	useAdsProtectionFlag(sharingPdf)

	// Week start is a display preference only; the cycle phase never shifts.
	const weekStartsOn = resolveWeekStartsOn(weekStart, locale)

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

	useFocusEffect(
		useCallback(() => {
			const focusDate = route.params?.focusDate
			if (focusDate) {
				handleSelectDate(focusDate)
				navigation.setParams({ focusDate: undefined })
			}
			let cancelled = false
			void (async () => {
				const result = await recordCalendarVisitForShareHint()
				if (!cancelled && result.shouldShowShareHint) {
					setShareHintVisible(true)
				}
			})()
			return () => {
				cancelled = true
			}
		}, [handleSelectDate, navigation, route.params?.focusDate]),
	)

	const handleDismissShareHint = useCallback(() => {
		setShareHintVisible(false)
		void dismissShareHint()
	}, [])

	const cells = useMemo(
		() => buildMonthGrid(visible.year, visible.month, weekStartsOn),
		[visible.year, visible.month, weekStartsOn],
	)

	const daysByDate = useMemo(() => {
		if (!schedule) {
			return {}
		}
		return Object.fromEntries(
			cells.map((cell) => [
				cell.date,
				getEffectiveDay(schedule, cell.date, overrides),
			]),
		)
	}, [cells, schedule, overrides])

	// Localized copies of the effective shifts: built-in names are translated,
	// user-authored custom labels stay untouched.
	const shiftsByDate = useMemo(
		() => Object.fromEntries(
			Object.entries(daysByDate).map(([date, day]) => [
				date,
				localizeEffectiveShift(day, locale),
			]),
		),
		[daysByDate, locale],
	)

	const overriddenDates = useMemo(
		() => new Set(
			Object.values(daysByDate)
				.filter((day) => day.isOverridden)
				.map((day) => day.date),
		),
		[daysByDate],
	)

	const peers = useMemo(
		() => profiles.filter((item) => item.id !== activeProfile?.id),
		[profiles, activeProfile?.id],
	)
	const peerProfile = useMemo(() => {
		if (peers.length === 0) {
			return null
		}
		return peers.find((item) => item.id === peerId) ?? peers[0] ?? null
	}, [peers, peerId])
	const showCombined = combined && peerProfile != null && activeProfile != null

	const combinedByDate = useMemo(() => {
		if (!showCombined || !activeProfile || !peerProfile) {
			return undefined
		}
		const next: Record<string, { left: string; right: string }> = {}
		for (const cell of cells) {
			const left = getEffectiveDay(
				activeProfile.schedule,
				cell.date,
				activeProfile.overrides,
			)
			const right = getEffectiveDay(
				peerProfile.schedule,
				cell.date,
				peerProfile.overrides,
			)
			next[cell.date] = {
				left: localizeEffectiveShift(left, locale).shortName,
				right: localizeEffectiveShift(right, locale).shortName,
			}
		}
		return next
	}, [showCombined, activeProfile, peerProfile, cells, locale])

	const commonOffDates = useMemo(() => {
		if (!showCombined || !activeProfile || !peerProfile) {
			return []
		}
		return commonDaysOffInMonth(
			activeProfile,
			peerProfile,
			visible.year,
			visible.month,
		)
	}, [showCombined, activeProfile, peerProfile, visible.year, visible.month])

	const selectedPeerDay = showCombined && peerProfile
		? getEffectiveDay(
			peerProfile.schedule,
			selectedDate,
			peerProfile.overrides,
		)
		: null

	const selectedDay = schedule
		? getEffectiveDay(schedule, selectedDate, overrides)
		: null
	const todayDay = schedule
		? getEffectiveDay(schedule, today, overrides)
		: null

	const monthStats = useMemo(() => {
		if (!schedule) {
			return null
		}
		return computeMonthStats(
			schedule,
			visible.year,
			visible.month,
			overrides,
		)
	}, [schedule, visible.year, visible.month, overrides])

	const nextShiftLabel = useMemo(() => {
		if (!schedule) {
			return null
		}
		return formatNextShiftLabel(
			t,
			locale,
			today,
			findNextWorkShift(schedule, today, overrides),
		)
	}, [schedule, today, overrides, t, locale])

	const isCurrentMonth =
		visible.year === todayParts.year &&
		visible.month === todayParts.month

	const goToMonth = (delta: number) => {
		const next = addMonths(visible.year, visible.month, delta)
		setVisible(next)
		const selected = parseCalendarDate(selectedDate)
		if (selected.year !== next.year || selected.month !== next.month) {
			setSelectedDate(formatCalendarDate(next.year, next.month, 1))
		}
	}

	const handleSelectToday = () => {
		setVisible({ year: todayParts.year, month: todayParts.month })
		setSelectedDate(today)
	}

	const handleEditDate = (date: string) => {
		handleSelectDate(date)
		navigation.navigate('EditDay', { date })
	}

	const handleSharePdf = useCallback(() => {
		if (sharingPdf || !activeProfile) {
			return
		}
		setSharingPdf(true)
		void (async () => {
			let shareSheetReturned = false
			try {
				const secondary =
					showCombined && peerProfile ? peerProfile : null
				// Mark share-sheet active before opening — blocks interstitial until return.
				setShareSheet(true)
				await createAndShareCalendarPdf({
					year: visible.year,
					month: visible.month,
					primary: activeProfile,
					secondary,
					combined: secondary != null,
				})
				// Android cannot reliably prove a successful share vs dismiss.
				shareSheetReturned = true
				trackEvent(ANALYTICS_EVENTS.pdfShared)
				recordInteraction()
			} catch (error) {
				const message =
					error instanceof Error && error.message === 'SHARE_UNAVAILABLE'
						? t('calendar.shareUnavailable')
						: t('calendar.pdfFailed')
				Alert.alert(t('calendar.shareTitle'), message)
			} finally {
				setShareSheet(false)
				setSharingPdf(false)
			}
			if (shareSheetReturned) {
				// Natural transition after Share activity returns and app is active.
				setTimeout(() => {
					void requestInterstitial('schedule_share_return')
				}, 400)
			}
		})()
	}, [
		activeProfile,
		peerProfile,
		recordInteraction,
		requestInterstitial,
		setShareSheet,
		sharingPdf,
		showCombined,
		t,
		visible.month,
		visible.year,
	])

	const handleSharePress = useCallback(() => {
		if (sharingPdf) {
			return
		}
		Alert.alert(
			t('calendar.shareTitle'),
			t('calendar.shareFormat'),
			[
				{
					text: t('calendar.sharePdf'),
					onPress: () => {
						handleSharePdf()
					},
				},
				{ text: t('common.cancel'), style: 'cancel' },
			],
		)
	}, [handleSharePdf, sharingPdf, t])

	if (!schedule || !selectedDay || !todayDay) {
		return null
	}

	const todayHours = formatShiftHours(todayDay.shift)
	// Built-in profile fallback label; stored profile names are never translated.
	const ownerName =
		activeProfile?.name ?? t('onboarding.profileName.placeholder')
	const selectedPeerShift = selectedPeerDay
		? localizeEffectiveShift(selectedPeerDay, locale)
		: null

	return (
		<Screen
			includeBottomSafeArea={false}
			footer={<BannerAdSlot placement="calendar" />}
		>
			<DiscoveryHintModal
				visible={shareHintVisible}
				title={t('calendar.shareHintTitle')}
				body={t('calendar.shareHintBody')}
				onDismiss={handleDismissShareHint}
			/>
			<View style={styles.switcherRow}>
				<ProfileSwitcher />
			</View>
			<View style={styles.headerRow}>
				<HeaderIconButton
					icon="chevron-back"
					accessibilityLabel={t('a11y.previousMonth')}
					onPress={() => goToMonth(-1)}
				/>
				<Text
					style={[styles.title, { color: colors.textPrimary }]}
					accessibilityRole="header"
				>
					{formatMonthYear(visible.year, visible.month, locale)}
				</Text>
				<HeaderIconButton
					icon="chevron-forward"
					accessibilityLabel={t('a11y.nextMonth')}
					onPress={() => goToMonth(1)}
				/>
			</View>
			{sharingPdf ? (
				<Text style={[styles.sharingHint, { color: colors.textSecondary }]}>
					{t('calendar.creatingPdf')}
				</Text>
			) : null}
			<View style={styles.actionRow}>
				<Pressable
					accessibilityRole="button"
					accessibilityLabel={t('calendar.backToToday')}
					disabled={isCurrentMonth && selectedDate === today}
					onPress={handleSelectToday}
					style={({ pressed }) => [
						styles.actionButton,
						{
							backgroundColor: colors.surface,
							borderColor: colors.border,
							opacity:
								isCurrentMonth && selectedDate === today
									? 0.45
									: pressed
										? 0.85
										: 1,
						},
					]}
				>
					<Text
						style={[
							styles.actionButtonLabel,
							{ color: colors.primary },
						]}
					>
						{t('calendar.today')}
					</Text>
				</Pressable>
				<Pressable
					accessibilityRole="button"
					accessibilityLabel={t('calendar.sharePdfA11y')}
					disabled={sharingPdf}
					onPress={handleSharePress}
					style={({ pressed }) => [
						styles.actionButton,
						{
							backgroundColor: colors.surface,
							borderColor: colors.border,
							opacity: sharingPdf ? 0.45 : pressed ? 0.85 : 1,
						},
					]}
				>
					<Ionicons
						name="share-outline"
						size={18}
						color={colors.primary}
					/>
					<Text
						style={[
							styles.actionButtonLabel,
							{ color: colors.primary },
						]}
					>
						{t('calendar.share')}
					</Text>
				</Pressable>
			</View>

			{peers.length > 0 ? (
				<View style={styles.modeRow}>
					<Pressable
						accessibilityRole="button"
						accessibilityLabel={t('calendar.scheduleOf', {
							name: ownerName,
						})}
						accessibilityState={{ selected: !combined }}
						onPress={() => setCombined(false)}
						style={({ pressed }) => [
							styles.modeChip,
							{
								backgroundColor: !combined
									? colors.primaryMuted
									: colors.surface,
								borderColor: !combined
									? colors.primary
									: colors.border,
								opacity: pressed ? 0.85 : 1,
							},
						]}
					>
						<Text
							style={[
								styles.modeLabel,
								{
									color: !combined
										? colors.primary
										: colors.textPrimary,
								},
							]}
						>
							{ownerName}
						</Text>
					</Pressable>
					<Pressable
						accessibilityRole="button"
						accessibilityLabel={t('calendar.combinedA11y')}
						accessibilityState={{ selected: combined }}
						onPress={() => setCombined(true)}
						style={({ pressed }) => [
							styles.modeChip,
							{
								backgroundColor: combined
									? colors.primaryMuted
									: colors.surface,
								borderColor: combined
									? colors.primary
									: colors.border,
								opacity: pressed ? 0.85 : 1,
							},
						]}
					>
						<View style={styles.modeChipInner}>
							<Ionicons
								name="people-outline"
								size={18}
								color={
									combined
										? colors.primary
										: colors.textPrimary
								}
							/>
							<Text
								style={[
									styles.modeLabel,
									{
										color: combined
											? colors.primary
											: colors.textPrimary,
									},
								]}
							>
								{t('calendar.combined')}
							</Text>
						</View>
					</Pressable>
				</View>
			) : null}

			{/* Dedicated compare screen — free offline dual-profile analysis. */}
			<SecondaryLink
				label={t('calendar.compareSchedules')}
				onPress={() => {
					const tabs = navigation.getParent()
					tabs?.navigate('More', { screen: 'CompareSchedules' })
				}}
			/>

			{showCombined && peerProfile && activeProfile ? (
				<View style={styles.legend}>
					<Text style={[styles.legendItem, { color: colors.textSecondary }]}>
						● {activeProfile.name}
					</Text>
					<Text style={[styles.legendItem, { color: colors.textSecondary }]}>
						● {peerProfile.name}
					</Text>
				</View>
			) : null}

			{showCombined && peers.length > 1 ? (
				<View style={styles.modeRow}>
					{peers.map((item) => {
						const selected = item.id === peerProfile?.id
						return (
							<Pressable
								key={item.id}
								accessibilityRole="button"
								onPress={() => setPeerId(item.id)}
								style={[
									styles.modeChip,
									{
										backgroundColor: selected
											? colors.primaryMuted
											: colors.surface,
										borderColor: selected
											? colors.primary
											: colors.border,
									},
								]}
							>
								<Text
									style={[
										styles.modeLabel,
										{
											color: selected
												? colors.primary
												: colors.textPrimary,
										},
									]}
								>
									{item.name}
								</Text>
							</Pressable>
						)
					})}
				</View>
			) : null}

			{isCurrentMonth ? (
				<View
					style={[
						styles.todaySummary,
						{
							backgroundColor: colors.surface,
							borderColor: colors.border,
						},
					]}
				>
					<Text
						style={[
							styles.todaySummaryTitle,
							{ color: colors.textPrimary },
						]}
						numberOfLines={1}
					>
						{formatTodaySummaryLabel(t, todayDay, locale)}
					</Text>
					{todayHours ? (
						<Text
							style={[
								styles.todaySummaryHours,
								{ color: colors.textSecondary },
							]}
						>
							{todayHours}
						</Text>
					) : null}
				</View>
			) : null}

			<MonthCalendar
				cells={cells}
				shiftsByDate={shiftsByDate}
				overriddenDates={overriddenDates}
				combinedByDate={combinedByDate}
				todayDate={today}
				selectedDate={selectedDate}
				onSelectDate={handleSelectDate}
				onEditDate={handleEditDate}
			/>

			<View style={styles.below}>
				{showCombined ? (
					<SurfaceCard style={styles.commonCard}>
						<Text
							style={[
								styles.commonTitle,
								{ color: colors.textPrimary },
							]}
						>
							{t('calendar.commonDaysOff', {
								count: commonOffDates.length,
							})}
						</Text>
						{commonOffDates.length > 0 ? (
							<Text
								style={[
									styles.commonList,
									{ color: colors.textSecondary },
								]}
							>
								{formatDayListInMonthLabel(commonOffDates, locale)}
							</Text>
						) : null}
					</SurfaceCard>
				) : null}
				{nextShiftLabel && !showCombined ? (
					<Text
						style={[styles.insight, { color: colors.textSecondary }]}
					>
						{nextShiftLabel}
					</Text>
				) : null}
				{monthStats ? (
					<Text
						style={[styles.insight, { color: colors.textSecondary }]}
					>
						{formatMonthStatsLabel(t, locale, monthStats)}
					</Text>
				) : null}
				<DayDetails
					day={selectedDay}
					onEdit={() => handleEditDate(selectedDate)}
					onRestore={
						selectedDay.isOverridden
							? () => {
								void clearDayOverride(selectedDate)
							}
							: undefined
					}
				/>
				{selectedPeerShift && peerProfile ? (
					<Text
						style={[styles.insight, { color: colors.textSecondary }]}
					>
						{`${peerProfile.name}: ${selectedPeerShift.shortName} · ${selectedPeerShift.name}`}
					</Text>
				) : null}
			</View>
		</Screen>
	)
}

type HeaderIconButtonProps = {
	icon: 'chevron-back' | 'chevron-forward'
	accessibilityLabel: string
	onPress: () => void
	disabled?: boolean
}

function HeaderIconButton ({
	icon,
	accessibilityLabel,
	onPress,
	disabled = false,
}: HeaderIconButtonProps) {
	const { colors } = useTheme()
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			disabled={disabled}
			onPress={onPress}
			hitSlop={4}
			style={({ pressed }) => [
				styles.headerButton,
				{
					backgroundColor: colors.surface,
					borderColor: colors.border,
					opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
				},
			]}
		>
			<Ionicons name={icon} size={26} color={colors.primary} />
		</Pressable>
	)
}

const styles = StyleSheet.create({
	switcherRow: {
		marginBottom: spacing.sm,
	},
	headerRow: {
		flexDirection: 'row',
		alignItems: 'center',
		marginBottom: spacing.sm,
		gap: spacing.xs,
	},
	title: {
		...typography.title,
		flex: 1,
		textAlign: 'center',
	},
	headerButton: {
		minHeight: touchTarget.min,
		minWidth: touchTarget.min,
		borderRadius: radius.md,
		borderWidth: 1,
		alignItems: 'center',
		justifyContent: 'center',
	},
	actionRow: {
		flexDirection: 'row',
		gap: spacing.xs,
		marginBottom: spacing.sm,
	},
	actionButton: {
		flex: 1,
		minHeight: touchTarget.min,
		borderRadius: radius.md,
		borderWidth: 1,
		alignItems: 'center',
		justifyContent: 'center',
		flexDirection: 'row',
		gap: spacing.xxs,
		paddingHorizontal: spacing.sm,
	},
	actionButtonLabel: {
		...typography.bodyStrong,
	},
	sharingHint: {
		...typography.caption,
		textAlign: 'center',
		marginBottom: spacing.sm,
	},
	modeRow: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.xs,
		marginBottom: spacing.sm,
	},
	modeChip: {
		minHeight: touchTarget.min,
		paddingHorizontal: spacing.md,
		borderRadius: radius.md,
		borderWidth: 1.5,
		alignItems: 'center',
		justifyContent: 'center',
	},
	modeChipInner: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: spacing.xxs,
	},
	modeLabel: {
		...typography.bodyStrong,
	},
	todayButton: {
		minHeight: touchTarget.min,
		borderRadius: radius.md,
		borderWidth: 1,
		alignItems: 'center',
		justifyContent: 'center',
		marginBottom: spacing.sm,
	},
	todayButtonLabel: {
		...typography.bodyStrong,
	},
	legend: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.md,
		marginBottom: spacing.sm,
	},
	legendItem: {
		...typography.caption,
	},
	todaySummary: {
		borderRadius: radius.md,
		borderWidth: 1,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
		marginBottom: spacing.md,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: spacing.sm,
	},
	todaySummaryTitle: {
		...typography.bodyStrong,
		flex: 1,
	},
	todaySummaryHours: {
		...typography.caption,
	},
	below: {
		marginTop: spacing.md,
		gap: spacing.xs,
		paddingBottom: spacing.lg,
	},
	insight: {
		...typography.caption,
	},
	commonCard: {
		gap: spacing.xxs,
		marginBottom: spacing.xs,
	},
	commonTitle: {
		...typography.bodyStrong,
	},
	commonList: {
		...typography.caption,
	},
})
