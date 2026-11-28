/**
 * Compact visual cycle (Д  Д  В  В) used on preset cards and summaries.
 */

import { StyleSheet, Text, View } from 'react-native'

import { BUILTIN_SHIFT_TYPES, getDefaultShiftType } from '@/src/domain'
import { useI18n } from '@/src/i18n'
import { localizedShiftShortName } from '@/src/i18n/shift-labels'
import type { ShiftType } from '@/src/types'
import {
	radius,
	shiftPalette,
	spacing,
	typography,
	useTheme,
} from '@/src/theme'

type CycleChipsProps = {
	cycle: readonly string[]
	shiftTypes?: readonly ShiftType[]
}

export function CycleChips ({
	cycle,
	shiftTypes = BUILTIN_SHIFT_TYPES,
}: CycleChipsProps) {
	const { colors } = useTheme()
	const { locale } = useI18n()

	return (
		<View style={styles.row}>
			{cycle.map((shiftId, index) => {
				const shift =
					shiftTypes.find((item) => item.id === shiftId) ??
					getDefaultShiftType(shiftId)
				// Built-in shifts get a localized letter; custom ones stay as typed.
				const shortName = shift
					? localizedShiftShortName(shift, locale)
					: '?'
				const palette = shiftPalette(shift?.color ?? 'day', colors)
				return (
					<View
						key={`${shiftId}-${index}`}
						style={[
							styles.chip,
							{ backgroundColor: palette.background },
						]}
					>
						<Text
							style={[
								styles.letter,
								{ color: palette.foreground },
							]}
						>
							{shortName}
						</Text>
					</View>
				)
			})}
		</View>
	)
}

const styles = StyleSheet.create({
	row: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.xs,
	},
	chip: {
		minWidth: 32,
		minHeight: 32,
		paddingHorizontal: spacing.xs,
		borderRadius: radius.sm,
		alignItems: 'center',
		justifyContent: 'center',
	},
	letter: {
		...typography.bodyStrong,
	},
})
