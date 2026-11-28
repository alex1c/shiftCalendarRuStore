/**
 * First-run / add-profile preset picker with categories, search, and preview.
 */

import { useMemo, useState } from 'react'
import {
	Pressable,
	StyleSheet,
	Text,
	TextInput,
	View,
} from 'react-native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { PresetCard } from '@/src/components/PresetCard'
import { Screen } from '@/src/components/Screen'
import {
	SCHEDULE_PRESETS,
	SCHEDULE_TEMPLATE_CATEGORY_ORDER,
	filterSchedulePresets,
	type ScheduleTemplateCategory,
} from '@/src/domain'
import { useOnboardingDraft } from '@/src/features/onboarding/OnboardingDraft'
import { useI18n } from '@/src/i18n'
import type { MessageKey } from '@/src/i18n'
import type { OnboardingStackParamList } from '@/src/navigation/types'
import {
	elevation,
	radius,
	spacing,
	typography,
	useTheme,
} from '@/src/theme'

type Props = NativeStackScreenProps<
	OnboardingStackParamList,
	'PresetSelect'
>

const CATEGORY_KEYS: Record<ScheduleTemplateCategory, MessageKey> = {
	popular: 'preset.category.popular',
	fixed: 'preset.category.fixed',
	rotating: 'preset.category.rotating',
	extended: 'preset.category.extended',
	weekly: 'preset.category.weekly',
}

export function PresetSelectScreen ({ navigation }: Props) {
	const { colors } = useTheme()
	const { t } = useI18n()
	const { resetDraft } = useOnboardingDraft()
	const [query, setQuery] = useState('')
	const [category, setCategory] = useState<ScheduleTemplateCategory | 'all'>(
		'popular',
	)

	const filtered = useMemo(() => {
		const matched = filterSchedulePresets(query, SCHEDULE_PRESETS)
		if (category === 'all') {
			return matched
		}
		return matched.filter((preset) => preset.category === category)
	}, [query, category])

	return (
		<Screen>
			<Text style={[styles.title, { color: colors.textPrimary }]}>
				{t('preset.howYouWork')}
			</Text>
			<Text
				style={[styles.subtitle, { color: colors.textSecondary }]}
			>
				{t('preset.choose')}
			</Text>

			<TextInput
				accessibilityLabel={t('preset.search')}
				value={query}
				onChangeText={setQuery}
				placeholder={t('preset.searchPlaceholder')}
				placeholderTextColor={colors.textTertiary}
				style={[
					styles.search,
					{
						color: colors.textPrimary,
						borderColor: colors.border,
						backgroundColor: colors.surface,
					},
				]}
			/>

			<View style={styles.chips}>
				<CategoryChip
					label={t('preset.category.all')}
					selected={category === 'all'}
					onPress={() => setCategory('all')}
				/>
				{SCHEDULE_TEMPLATE_CATEGORY_ORDER.map((id) => (
					<CategoryChip
						key={id}
						label={t(CATEGORY_KEYS[id])}
						selected={category === id}
						onPress={() => setCategory(id)}
					/>
				))}
			</View>

			<View style={styles.list}>
				{filtered.map((preset) => (
					<PresetCard
						key={preset.id}
						preset={preset}
						onPress={() => {
							navigation.navigate('StartDate', {
								presetId: preset.id,
							})
						}}
					/>
				))}

				<Pressable
					accessibilityRole="button"
					accessibilityLabel={t('preset.customCard')}
					onPress={() => {
						resetDraft()
						navigation.navigate('CustomBuilder')
					}}
					style={({ pressed }) => [
						styles.customCard,
						{
							backgroundColor: colors.surface,
							borderColor: colors.border,
							opacity: pressed ? 0.92 : 1,
						},
					]}
				>
					<Text
						style={[
							styles.customTitle,
							{ color: colors.textPrimary },
						]}
					>
						{t('preset.customCard')}
					</Text>
					<Text
						style={[
							styles.customBody,
							{ color: colors.textSecondary },
						]}
					>
						{t('preset.customCardBody')}
					</Text>
				</Pressable>
			</View>
		</Screen>
	)
}

function CategoryChip ({
	label,
	selected,
	onPress,
}: {
	label: string
	selected: boolean
	onPress: () => void
}) {
	const { colors } = useTheme()
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityState={{ selected }}
			onPress={onPress}
			style={[
				styles.chip,
				{
					backgroundColor: selected
						? colors.primaryMuted
						: colors.surface,
					borderColor: selected ? colors.primary : colors.border,
				},
			]}
		>
			<Text
				style={[
					styles.chipLabel,
					{
						color: selected
							? colors.primary
							: colors.textSecondary,
					},
				]}
			>
				{label}
			</Text>
		</Pressable>
	)
}

const styles = StyleSheet.create({
	title: {
		...typography.display,
		marginBottom: spacing.sm,
	},
	subtitle: {
		...typography.body,
		marginBottom: spacing.md,
	},
	search: {
		borderWidth: 1,
		borderRadius: radius.md,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
		...typography.body,
		marginBottom: spacing.sm,
	},
	chips: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.xs,
		marginBottom: spacing.md,
	},
	chip: {
		borderWidth: 1,
		borderRadius: radius.md,
		paddingHorizontal: spacing.sm,
		paddingVertical: spacing.xxs,
	},
	chipLabel: {
		...typography.caption,
	},
	list: {
		gap: spacing.sm,
		paddingBottom: spacing.xl,
	},
	customCard: {
		borderRadius: radius.lg,
		borderWidth: 1,
		padding: spacing.md,
		gap: spacing.xxs,
		...elevation.sm,
	},
	customTitle: {
		...typography.subtitle,
	},
	customBody: {
		...typography.caption,
	},
})
