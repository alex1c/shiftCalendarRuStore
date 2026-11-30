/**
 * Month grid. Each cell shows the effective shortName.
 * A tiny marker flags days that have a manual override.
 *
 * Weekday headers follow the user's week-start preference. Callers must
 * build `cells` with the same `weekStartsOn` (see `buildMonthGrid`).
 */

import { Pressable, StyleSheet, Text, View } from 'react-native'

import type { MonthGridCell } from '@/src/domain'
import {
	resolveWeekStartsOn,
	useI18n,
	weekdayLabelsForWeekStart,
} from '@/src/i18n'
import type { ShiftType } from '@/src/types'
import {
	radius,
	shiftPalette,
	spacing,
	touchTarget,
	typography,
	useTheme,
} from '@/src/theme'

type MonthCalendarProps = {
	cells: MonthGridCell[]
	/** Effective shifts per date; names are expected to be localized already. */
	shiftsByDate: Record<string, ShiftType>
	overriddenDates?: ReadonlySet<string>
	/** Compact two-profile labels `Д/В`. When set, cells skip shift fill. */
	combinedByDate?: Record<string, { left: string; right: string }>
	/** Soft wash for common scheduled days off (compare mode). */
	commonOffDates?: ReadonlySet<string>
	todayDate: string
	selectedDate: string
	onSelectDate: (date: string) => void
	onEditDate?: (date: string) => void
}

/**
 * Weekend column check for the visible week layout.
 * Monday-first: Sat/Sun are the last two columns.
 * Sunday-first: Sun is column 0 and Sat is column 6.
 */
function isWeekendColumn (column: number, weekStartsOn: 0 | 1): boolean {
	if (weekStartsOn === 1) {
		return column >= 5
	}
	return column === 0 || column === 6
}

export function MonthCalendar ({
	cells,
	shiftsByDate,
	overriddenDates,
	combinedByDate,
	commonOffDates,
	todayDate,
	selectedDate,
	onSelectDate,
	onEditDate,
}: MonthCalendarProps) {
	const { colors } = useTheme()
	const { t, locale, weekStart } = useI18n()
	const weekStartsOn = resolveWeekStartsOn(weekStart, locale)
	const weekdayLabels = weekdayLabelsForWeekStart(locale, weekStartsOn)
	const rows: MonthGridCell[][] = []
	for (let row = 0; row < 6; row += 1) {
		rows.push(cells.slice(row * 7, row * 7 + 7))
	}

	return (
		<View style={styles.wrap}>
			<View style={styles.weekRow}>
				{weekdayLabels.map((label, index) => {
					const isWeekend = isWeekendColumn(index, weekStartsOn)
					return (
						<Text
							// Index key: short labels may repeat in some locales.
							key={`weekday-${index}`}
							style={[
								styles.weekday,
								{
									color: isWeekend
										? colors.weekendText
										: colors.textTertiary,
								},
							]}
						>
							{label}
						</Text>
					)
				})}
			</View>
			<View style={styles.grid}>
				{rows.map((row) => (
					<View key={row[0]?.date ?? 'row'} style={styles.gridRow}>
						{row.map((cell, column) => {
							const shift = shiftsByDate[cell.date]
							const combined = combinedByDate?.[cell.date]
							const palette = shiftPalette(
								shift?.color ?? 'off',
								colors,
							)
							const isToday = cell.date === todayDate
							const isSelected = cell.date === selectedDate
							const isWeekend = isWeekendColumn(column, weekStartsOn)
							const faded = !cell.inCurrentMonth && !isSelected
							const isOverridden = overriddenDates?.has(cell.date) ?? false

							const isCommonOff = commonOffDates?.has(cell.date) ?? false
							let backgroundColor = combined
								? (isCommonOff ? colors.successMuted : colors.surface)
								: palette.background
							let borderColor = 'transparent'
							let borderWidth = 2
							if (isSelected && isToday) {
								backgroundColor = colors.primaryMuted
								borderColor = colors.todayRing
								borderWidth = 3
							} else if (isSelected) {
								backgroundColor = colors.primaryMuted
								borderColor = colors.primary
								borderWidth = 2
							} else if (isToday) {
								borderColor = colors.todayRing
								borderWidth = 3
							} else if (isCommonOff && combined) {
								borderColor = colors.success
								borderWidth = 1
							}

							const shortName = combined
								? `${combined.left}/${combined.right}`
								: (shift?.shortName ?? '')

							return (
								<Pressable
									key={cell.date}
									accessibilityRole="button"
									accessibilityLabel={
										shift
											? `${cell.day}, ${shift.name}${isOverridden ? `, ${t('day.overriddenA11y')}` : ''}`
											: String(cell.day)
									}
									accessibilityState={{ selected: isSelected }}
									onPress={() => onSelectDate(cell.date)}
									onLongPress={
										onEditDate
											? () => onEditDate(cell.date)
											: undefined
									}
									style={[
										styles.cell,
										combined ? styles.cellCombined : null,
										{
											backgroundColor,
											borderColor,
											borderWidth,
											opacity: faded ? 0.4 : 1,
										},
									]}
								>
									{isOverridden ? (
										<View
											style={[
												styles.overrideDot,
												{ backgroundColor: colors.accent },
											]}
										/>
									) : null}
									<Text
										style={[
											styles.dayNumber,
											{
												color: isWeekend && cell.inCurrentMonth
													? colors.weekendText
													: colors.textPrimary,
											},
										]}
									>
										{cell.day}
									</Text>
									<Text
										style={[
											styles.shiftLetter,
											{
												color: combined
													? colors.textPrimary
													: palette.foreground,
												fontSize: shortName.length >= 4
													? 10
													: shortName.length >= 3
														? 11
														: 12,
											},
										]}
										numberOfLines={1}
									>
										{shortName}
									</Text>
								</Pressable>
							)
						})}
					</View>
				))}
			</View>
		</View>
	)
}

const styles = StyleSheet.create({
	wrap: {
		gap: spacing.xs,
	},
	weekRow: {
		flexDirection: 'row',
	},
	weekday: {
		flex: 1,
		textAlign: 'center',
		...typography.label,
		paddingBottom: spacing.xxs,
	},
	grid: {
		gap: 2,
	},
	gridRow: {
		flexDirection: 'row',
		gap: 2,
	},
	cell: {
		flex: 1,
		minHeight: touchTarget.min,
		borderRadius: radius.sm,
		alignItems: 'center',
		justifyContent: 'center',
		paddingVertical: spacing.xxs,
	},
	cellCombined: {
		minHeight: touchTarget.min + 4,
	},
	overrideDot: {
		position: 'absolute',
		top: 4,
		right: 4,
		width: 6,
		height: 6,
		borderRadius: 3,
	},
	dayNumber: {
		...typography.calendarDay,
	},
	shiftLetter: {
		...typography.calendarShift,
	},
})
