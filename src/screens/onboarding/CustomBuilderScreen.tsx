/**
 * Custom cycle builder — quick-add sequence, reorder, and continue.
 */

import { Alert, Pressable, StyleSheet, Text, View } from 'react-native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { CycleChips } from '@/src/components/CycleChips'
import { Screen } from '@/src/components/Screen'
import { AppButton, AppTextField, SurfaceCard } from '@/src/components/ui'
import {
	MAX_CYCLE_LENGTH,
	MAX_SCHEDULE_NAME_LENGTH,
	SHIFT_TYPE_DAY_ID,
	SHIFT_TYPE_NIGHT_ID,
	SHIFT_TYPE_OFF_ID,
	canAppendCycleItem,
	findShiftType,
	formatCycleLetters,
	formatShiftHours,
	validateCycleForSave,
} from '@/src/domain'
import { useOnboardingDraft } from '@/src/features/onboarding/OnboardingDraft'
import { useI18n } from '@/src/i18n'
import type { OnboardingStackParamList } from '@/src/navigation/types'
import {
	radius,
	shiftPalette,
	spacing,
	typography,
	useTheme,
} from '@/src/theme'

type Props = NativeStackScreenProps<OnboardingStackParamList, 'CustomBuilder'>

export function CustomBuilderScreen ({ navigation }: Props) {
	const { colors } = useTheme()
	const { t } = useI18n()
	const {
		draft,
		setName,
		addShift,
		removeAt,
		moveAt,
		duplicateAt,
	} = useOnboardingDraft()

	const saveCheck = validateCycleForSave(draft.cycle, draft.shiftTypes)
	const preview = formatCycleLetters(draft.cycle, draft.shiftTypes, ' ')

	const handleAdd = (shiftTypeId: string) => {
		const result = addShift(shiftTypeId)
		if (!result.ok) {
			Alert.alert(t('custom.alertTitle'), result.message)
		}
	}

	const handleAddCustom = () => {
		const limit = canAppendCycleItem(draft.cycle.length)
		if (!limit.ok) {
			Alert.alert(t('custom.alertTitle'), limit.message)
			return
		}
		navigation.navigate('CustomShiftEditor', {
			intent: 'create-and-add',
		})
	}

	const handleDuplicate = (index: number) => {
		const result = duplicateAt(index)
		if (!result.ok) {
			Alert.alert(t('custom.alertTitle'), result.message)
		}
	}

	return (
		<Screen>
			<Text style={[styles.title, { color: colors.textPrimary }]}>
				{t('custom.title')}
			</Text>
			<Text style={[styles.subtitle, { color: colors.textSecondary }]}>
				{t('custom.subtitle')}
			</Text>

			<SurfaceCard style={styles.preview}>
				<Text
					style={[styles.previewMeta, { color: colors.textSecondary }]}
				>
					{t('custom.cycleMeta', {
						count: String(draft.cycle.length),
						max: String(MAX_CYCLE_LENGTH),
					})}
				</Text>
				<Text
					style={[styles.previewCycle, { color: colors.textPrimary }]}
				>
					{draft.cycle.length > 0 ? preview : t('custom.empty')}
				</Text>
				{draft.cycle.length > 0 ? (
					<CycleChips
						cycle={draft.cycle}
						shiftTypes={draft.shiftTypes}
					/>
				) : null}
			</SurfaceCard>

			<View style={styles.quickAdd}>
				<AppButton
					label={t('custom.addDay')}
					variant="secondary"
					compact
					onPress={() => handleAdd(SHIFT_TYPE_DAY_ID)}
					style={styles.quickButton}
				/>
				<AppButton
					label={t('custom.addNight')}
					variant="secondary"
					compact
					onPress={() => handleAdd(SHIFT_TYPE_NIGHT_ID)}
					style={styles.quickButton}
				/>
				<AppButton
					label={t('custom.addOff')}
					variant="secondary"
					compact
					onPress={() => handleAdd(SHIFT_TYPE_OFF_ID)}
					style={styles.quickButton}
				/>
				<AppButton
					label={t('custom.addCustom')}
					variant="secondary"
					compact
					onPress={handleAddCustom}
					style={styles.quickButton}
				/>
			</View>

			<View style={styles.list}>
				{draft.cycle.map((shiftId, index) => {
					const shift = findShiftType(draft.shiftTypes, shiftId)
					if (!shift) {
						return null
					}
					const palette = shiftPalette(shift.color, colors)
					const hours = formatShiftHours(shift)
					return (
						<SurfaceCard
							key={`${shiftId}-${index}`}
							style={styles.item}
						>
							<Pressable
								accessibilityRole="button"
								accessibilityLabel={t('custom.editStepA11y', {
									index: String(index + 1),
									name: shift.name,
								})}
								onPress={() => {
									navigation.navigate('CycleItem', { index })
								}}
								style={styles.itemRow}
							>
								<View
									style={[
										styles.badge,
										{ backgroundColor: palette.background },
									]}
								>
									<Text
										style={[
											styles.badgeLetter,
											{ color: palette.foreground },
										]}
									>
										{shift.shortName}
									</Text>
								</View>
								<View style={styles.itemMeta}>
									<Text
										style={[
											styles.itemTitle,
											{ color: colors.textPrimary },
										]}
									>
										{`${index + 1}  ${shift.shortName}  ${shift.name}`}
									</Text>
									<Text
										style={[
											styles.itemHours,
											{ color: colors.textSecondary },
										]}
									>
										{hours ?? t('custom.noHours')}
									</Text>
								</View>
							</Pressable>
							<View style={styles.itemActions}>
								<AppButton
									label="←"
									accessibilityLabel={t('custom.moveLeft')}
									variant="secondary"
									compact
									onPress={() => moveAt(index, -1)}
									disabled={index === 0}
								/>
								<AppButton
									label="→"
									accessibilityLabel={t('custom.moveRight')}
									variant="secondary"
									compact
									onPress={() => moveAt(index, 1)}
									disabled={index === draft.cycle.length - 1}
								/>
								<AppButton
									label={t('custom.duplicate')}
									accessibilityLabel={t('custom.duplicateA11y')}
									variant="secondary"
									compact
									onPress={() => handleDuplicate(index)}
								/>
								<AppButton
									label={t('custom.deleteItem')}
									variant="danger"
									compact
									onPress={() => removeAt(index)}
								/>
							</View>
						</SurfaceCard>
					)
				})}
			</View>

			<AppTextField
				label={t('custom.scheduleName')}
				value={draft.name}
				onChangeText={setName}
				maxLength={MAX_SCHEDULE_NAME_LENGTH}
				placeholder={t('custom.schedulePlaceholder')}
			/>

			{!saveCheck.ok ? (
				<Text style={[styles.error, { color: colors.danger }]}>
					{saveCheck.message}
				</Text>
			) : null}

			<View style={styles.footer}>
				<AppButton
					label={t('common.back')}
					variant="ghost"
					onPress={() => navigation.goBack()}
				/>
				<AppButton
					label={t('common.continue')}
					disabled={!saveCheck.ok}
					onPress={() => navigation.navigate('StartDate', {})}
				/>
			</View>
		</Screen>
	)
}

const styles = StyleSheet.create({
	title: {
		...typography.display,
		marginBottom: spacing.sm,
	},
	subtitle: {
		...typography.body,
		marginBottom: spacing.lg,
	},
	preview: {
		gap: spacing.sm,
		marginBottom: spacing.md,
	},
	previewMeta: {
		...typography.caption,
	},
	previewCycle: {
		...typography.subtitle,
	},
	quickAdd: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.xs,
		marginBottom: spacing.md,
	},
	quickButton: {
		flexGrow: 1,
	},
	list: {
		gap: spacing.sm,
		marginBottom: spacing.lg,
	},
	item: {
		gap: spacing.sm,
		padding: spacing.md,
	},
	itemRow: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: spacing.sm,
	},
	badge: {
		minWidth: 40,
		height: 40,
		borderRadius: radius.sm,
		alignItems: 'center',
		justifyContent: 'center',
		paddingHorizontal: spacing.xs,
	},
	badgeLetter: {
		...typography.subtitle,
	},
	itemMeta: {
		flex: 1,
		gap: 2,
	},
	itemTitle: {
		...typography.bodyStrong,
	},
	itemHours: {
		...typography.caption,
	},
	itemActions: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.xs,
	},
	error: {
		...typography.caption,
		marginTop: spacing.sm,
	},
	footer: {
		gap: spacing.sm,
		marginTop: spacing.lg,
		paddingBottom: spacing.xl,
	},
})
