/**
 * Edit a single civil date without rewriting the repeating cycle.
 */

import { useMemo, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import DateTimePicker, {
	type DateTimePickerEvent,
} from '@react-native-community/datetimepicker'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { Screen } from '@/src/components/Screen'
import { AppButton, AppTextField } from '@/src/components/ui'
import { BannerAdSlot, useAdsProtectedFlow } from '@/src/ads'
import {
	MAX_OVERRIDE_NOTE_LENGTH,
	MAX_SHIFT_NAME_LENGTH,
	MAX_SHORT_NAME_LENGTH,
	MIN_SHORT_NAME_LENGTH,
	buildDayOverride,
	clockTimeToDate,
	defaultTimesForEditorKind,
	editorKindFromOverride,
	formatClockTimeFromDate,
	getEffectiveDay,
	shiftTypeIdForEditorKind,
	validateDayOverride,
	type DayOverrideInput,
	type OverrideEditorKind,
} from '@/src/domain'
import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import { formatDayMonth, useI18n, type MessageKey } from '@/src/i18n'
import {
	localizeOverrideValidationMessage,
	localizedBaseShiftTitle,
} from '@/src/i18n/ui-copy'
import type { CalendarStackParamList } from '@/src/navigation/types'
import {
	radius,
	spacing,
	touchTarget,
	typography,
	useTheme,
} from '@/src/theme'

type Props = NativeStackScreenProps<CalendarStackParamList, 'EditDay'>
type TimeField = 'start' | 'end'

/** Editor choices; labels are catalog keys resolved at render time. */
const EDITOR_OPTIONS: { kind: OverrideEditorKind; labelKey: MessageKey }[] = [
	{ kind: 'base', labelKey: 'editDay.kind.base' },
	{ kind: 'day', labelKey: 'shift.dayTitle' },
	{ kind: 'night', labelKey: 'shift.nightTitle' },
	{ kind: 'off', labelKey: 'override.off' },
	{ kind: 'vacation', labelKey: 'override.vacation' },
	{ kind: 'sick', labelKey: 'override.sick' },
	{ kind: 'dayOff', labelKey: 'override.dayOff' },
	{ kind: 'extraShift', labelKey: 'editDay.kind.extraShift' },
	{ kind: 'overtime', labelKey: 'override.overtime' },
	{ kind: 'custom', labelKey: 'editDay.kind.custom' },
]

export function EditDayScreen ({ navigation, route }: Props) {
	const { date } = route.params
	const { colors } = useTheme()
	const { t, locale } = useI18n()
	const { schedule, overrides, persistDayOverride, clearDayOverride } =
		useAppBootstrap()
	useAdsProtectedFlow()

	const existing = overrides[date] ?? null
	const effective = schedule
		? getEffectiveDay(schedule, date, overrides)
		: null

	const initialKind = editorKindFromOverride(existing)
	const initialTimes = existing?.startTime && existing.endTime
		? { startTime: existing.startTime, endTime: existing.endTime }
		: defaultTimesForEditorKind(initialKind === 'base' ? 'day' : initialKind)

	const [kind, setKind] = useState<OverrideEditorKind>(initialKind)
	const [startTime, setStartTime] = useState(initialTimes.startTime)
	const [endTime, setEndTime] = useState(initialTimes.endTime)
	const [breakMinutes, setBreakMinutes] = useState(
		String(existing?.breakMinutes ?? 0),
	)
	const [overtimeHours, setOvertimeHours] = useState(
		String(Math.floor((existing?.overtimeMinutes ?? 60) / 60)),
	)
	const [overtimeMins, setOvertimeMins] = useState(
		String((existing?.overtimeMinutes ?? 60) % 60),
	)
	const [customName, setCustomName] = useState(existing?.customName ?? '')
	const [customShortName, setCustomShortName] = useState(
		existing?.customShortName ?? '',
	)
	const [customIsWork, setCustomIsWork] = useState(existing?.isWork !== false)
	const [note, setNote] = useState(existing?.note ?? '')
	const [error, setError] = useState<string | undefined>()
	const [picker, setPicker] = useState<TimeField | null>(null)

	const showTimes =
		kind === 'day' ||
		kind === 'night' ||
		kind === 'extraShift' ||
		(kind === 'custom' && customIsWork)

	const handleKind = (next: OverrideEditorKind) => {
		setKind(next)
		setError(undefined)
		if (next === 'day' || next === 'night' || next === 'extraShift') {
			const defaults = defaultTimesForEditorKind(next)
			if (!existing || editorKindFromOverride(existing) !== next) {
				setStartTime(defaults.startTime)
				setEndTime(defaults.endTime)
			}
		}
	}

	const handlePickerChange = (
		event: DateTimePickerEvent,
		picked?: Date,
	) => {
		if (Platform.OS === 'android') {
			setPicker(null)
		}
		if (event.type === 'dismissed' || !picked) {
			return
		}
		const next = formatClockTimeFromDate(picked)
		if (picker === 'start') {
			setStartTime(next)
		}
		if (picker === 'end') {
			setEndTime(next)
		}
	}

	const overtimeTotalMinutes = useMemo(() => {
		const hours = Number.parseInt(overtimeHours, 10)
		const minutes = Number.parseInt(overtimeMins, 10)
		const safeHours = Number.isFinite(hours) ? hours : 0
		const safeMins = Number.isFinite(minutes) ? minutes : 0
		return safeHours * 60 + safeMins
	}, [overtimeHours, overtimeMins])

	const handleRestore = async () => {
		await clearDayOverride(date)
		navigation.goBack()
	}

	const handleSave = async () => {
		if (kind === 'base') {
			await clearDayOverride(date)
			navigation.goBack()
			return
		}

		const type =
			kind === 'day' || kind === 'night' ? 'work' : kind
		const input: DayOverrideInput = {
			date,
			type,
			shiftTypeId: shiftTypeIdForEditorKind(kind),
			startTime,
			endTime,
			breakMinutes,
			overtimeMinutes: overtimeTotalMinutes,
			customName,
			customShortName,
			isWork: kind === 'custom' ? customIsWork : null,
			note,
		}
		const checked = validateDayOverride(input)
		if (!checked.ok) {
			// Domain messages are Russian; map them to the active locale.
			setError(
				localizeOverrideValidationMessage(t, checked.message, {
					maxNoteLength: MAX_OVERRIDE_NOTE_LENGTH,
					maxNameLength: MAX_SHIFT_NAME_LENGTH,
					minShortLength: MIN_SHORT_NAME_LENGTH,
					maxShortLength: MAX_SHORT_NAME_LENGTH,
				}),
			)
			return
		}
		const override = buildDayOverride(checked.value, existing)
		await persistDayOverride(override)
		navigation.goBack()
	}

	if (!schedule || !effective) {
		return null
	}

	return (
		<Screen footer={<BannerAdSlot placement="edit_day" />}>
			<Text style={[styles.title, { color: colors.textPrimary }]}>
				{formatDayMonth(date, locale)}
			</Text>
			<Text style={[styles.subtitle, { color: colors.textSecondary }]}>
				{t('editDay.scheduleLine', {
					title: localizedBaseShiftTitle(effective.baseShift, locale),
				})}
			</Text>

			<View style={styles.options}>
				{EDITOR_OPTIONS.map((option) => {
					const selected = kind === option.kind
					return (
						<Pressable
							key={option.kind}
							accessibilityRole="button"
							accessibilityState={{ selected }}
							onPress={() => handleKind(option.kind)}
							style={({ pressed }) => [
								styles.option,
								{
									backgroundColor: selected
										? colors.primaryMuted
										: colors.surface,
									borderColor: selected
										? colors.primary
										: colors.border,
									opacity: pressed ? 0.85 : 1,
								},
							]}
						>
							<Text
								style={[
									styles.optionLabel,
									{
										color: selected
											? colors.primary
											: colors.textPrimary,
									},
								]}
							>
								{t(option.labelKey)}
							</Text>
						</Pressable>
					)
				})}
			</View>

			{showTimes ? (
				<View style={styles.fields}>
					<Text style={[styles.label, { color: colors.textSecondary }]}>
						{t('editDay.startTime')}
					</Text>
					<AppButton
						label={startTime}
						variant="secondary"
						onPress={() => setPicker('start')}
					/>
					<Text style={[styles.label, { color: colors.textSecondary }]}>
						{t('editDay.endTime')}
					</Text>
					<AppButton
						label={endTime}
						variant="secondary"
						onPress={() => setPicker('end')}
					/>
					<AppTextField
						label={t('editDay.break')}
						value={breakMinutes}
						onChangeText={setBreakMinutes}
						keyboardType="number-pad"
						placeholder="0"
					/>
				</View>
			) : null}

			{kind === 'overtime' ? (
				<View style={styles.fields}>
					<AppTextField
						label={t('editDay.overtimeHours')}
						value={overtimeHours}
						onChangeText={setOvertimeHours}
						keyboardType="number-pad"
						placeholder="1"
					/>
					<AppTextField
						label={t('editDay.overtimeMinutes')}
						value={overtimeMins}
						onChangeText={setOvertimeMins}
						keyboardType="number-pad"
						placeholder="0"
					/>
				</View>
			) : null}

			{kind === 'custom' ? (
				<View style={styles.fields}>
					<AppTextField
						label={t('editDay.customName')}
						value={customName}
						onChangeText={setCustomName}
						maxLength={MAX_SHIFT_NAME_LENGTH}
						placeholder={t('editDay.customNamePlaceholder')}
					/>
					<AppTextField
						label={t('editDay.customShort')}
						value={customShortName}
						onChangeText={setCustomShortName}
						maxLength={MAX_SHORT_NAME_LENGTH}
						autoCapitalize="characters"
						placeholder={t('editDay.customShortPlaceholder')}
					/>
					<View style={styles.workRow}>
						<AppButton
							label={t('override.work')}
							variant={customIsWork ? 'primary' : 'secondary'}
							compact
							onPress={() => setCustomIsWork(true)}
							style={styles.workButton}
						/>
						<AppButton
							label={t('editDay.nonWork')}
							variant={!customIsWork ? 'primary' : 'secondary'}
							compact
							onPress={() => setCustomIsWork(false)}
							style={styles.workButton}
						/>
					</View>
				</View>
			) : null}

			{kind !== 'base' ? (
				<View style={styles.fields}>
					<AppTextField
						label={t('editDay.note')}
						value={note}
						onChangeText={setNote}
						maxLength={MAX_OVERRIDE_NOTE_LENGTH}
						placeholder={t('editDay.notePlaceholder')}
						multiline
					/>
				</View>
			) : null}

			{error ? (
				<Text style={[styles.error, { color: colors.danger }]}>
					{error}
				</Text>
			) : null}

			{picker ? (
				<DateTimePicker
					value={clockTimeToDate(
						picker === 'start' ? startTime : endTime,
					)}
					mode="time"
					is24Hour
					display={Platform.OS === 'ios' ? 'spinner' : 'default'}
					onChange={handlePickerChange}
				/>
			) : null}

			<View style={styles.footer}>
				<AppButton
					label={t('common.save')}
					onPress={() => void handleSave()}
				/>
				{existing ? (
					<AppButton
						label={t('day.restore')}
						variant="secondary"
						onPress={() => void handleRestore()}
					/>
				) : null}
				<AppButton
					label={t('common.cancel')}
					variant="ghost"
					onPress={() => navigation.goBack()}
				/>
			</View>
		</Screen>
	)
}

const styles = StyleSheet.create({
	title: {
		...typography.display,
		marginBottom: spacing.xs,
	},
	subtitle: {
		...typography.body,
		marginBottom: spacing.lg,
	},
	options: {
		gap: spacing.xs,
		marginBottom: spacing.md,
	},
	option: {
		minHeight: touchTarget.min,
		borderRadius: radius.md,
		borderWidth: 1.5,
		paddingHorizontal: spacing.md,
		justifyContent: 'center',
	},
	optionLabel: {
		...typography.bodyStrong,
	},
	fields: {
		gap: spacing.sm,
		marginBottom: spacing.md,
	},
	label: {
		...typography.label,
	},
	workRow: {
		flexDirection: 'row',
		gap: spacing.xs,
	},
	workButton: {
		flex: 1,
	},
	error: {
		...typography.caption,
		marginBottom: spacing.md,
	},
	footer: {
		gap: spacing.sm,
		paddingBottom: spacing.xl,
	},
})
