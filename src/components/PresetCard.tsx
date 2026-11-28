/**
 * Selectable preset card showing name, description and visual cycle.
 */

import { Pressable, StyleSheet, Text, View } from 'react-native'

import { CycleChips } from '@/src/components/CycleChips'
import { useI18n } from '@/src/i18n'
import {
	localizedPresetDescription,
	localizedPresetName,
} from '@/src/i18n/ui-copy'
import type { SchedulePreset } from '@/src/types'
import {
	elevation,
	radius,
	spacing,
	typography,
	useTheme,
} from '@/src/theme'

type PresetCardProps = {
	preset: SchedulePreset
	selected?: boolean
	onPress: () => void
}

export function PresetCard ({
	preset,
	selected = false,
	onPress,
}: PresetCardProps) {
	const { colors } = useTheme()
	const { locale, t } = useI18n()
	// Preset copy comes from the catalogs; the domain strings are fallbacks.
	const name = localizedPresetName(preset, locale)
	const description = localizedPresetDescription(preset, locale)
	const hours = preset.typicalDurationHours
	const metaParts = [
		t('preset.cycleLength', { count: preset.cycle.length }),
	]
	if (hours != null) {
		metaParts.push(t('preset.typicalHours', { hours }))
	}

	return (
		<Pressable
			accessibilityRole="button"
			accessibilityState={{ selected }}
			accessibilityLabel={`${name}. ${description}`}
			onPress={onPress}
			style={({ pressed }) => [
				styles.card,
				{
					backgroundColor: colors.surface,
					borderColor: selected ? colors.primary : colors.border,
					borderWidth: selected ? 2 : 1,
					opacity: pressed ? 0.92 : 1,
				},
			]}
		>
			<View style={styles.header}>
				<Text style={[styles.title, { color: colors.textPrimary }]}>
					{name}
				</Text>
				<Text
					style={[styles.description, { color: colors.textSecondary }]}
				>
					{description}
				</Text>
				<Text
					style={[styles.meta, { color: colors.textTertiary }]}
				>
					{metaParts.join(' · ')}
				</Text>
			</View>
			<CycleChips cycle={preset.cycle} />
		</Pressable>
	)
}

const styles = StyleSheet.create({
	card: {
		borderRadius: radius.lg,
		padding: spacing.md,
		gap: spacing.sm,
		...elevation.sm,
	},
	header: {
		gap: spacing.xxs,
	},
	title: {
		...typography.subtitle,
	},
	description: {
		...typography.caption,
	},
	meta: {
		...typography.caption,
	},
})
