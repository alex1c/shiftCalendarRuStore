/**
 * Shared salary settings form for first-open setup and later edits.
 * Primary save sits after the rate so it stays above the fold on Pixel 4a.
 *
 * Money fields use the *salary* denomination (persisted currencyCode / scale),
 * never the global UI currency preference as a replacement for existing data.
 * New drafts initialize denomination from the explicit UI preference.
 *
 * Percent and multiplier fields always use hundredths / basis points, so
 * they keep the shared domain parsers regardless of the currency.
 */

import { useMemo, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import {
	AppButton,
	AppSwitchRow,
	AppTextField,
	SurfaceCard,
} from '@/src/components/ui'
import {
	defaultSalarySettingsForCurrency,
	normalizeSalaryCurrency,
	parseMultiplierToHundredths,
	parsePercentToBps,
	type SalaryCurrencyCode,
	type SalaryMode,
	type SalarySettings,
} from '@/src/domain'
import {
	formatMoneyInputFromMinor,
	isCurrencyCode,
	parseMoneyToMinor,
	useI18n,
	type AppLocale,
	type CurrencyCode,
} from '@/src/i18n'
import {
	formatSalaryPreviewLabel,
	localizeMoneyValidationMessage,
} from '@/src/i18n/ui-copy'
import { radius, spacing, touchTarget, typography, useTheme } from '@/src/theme'

type FormErrors = {
	rate?: string
	night?: string
	overtimeMultiplier?: string
	overtimeRate?: string
	extra?: string
}

type SalarySettingsFormProps = {
	initial: SalarySettings | null
	firstOpen?: boolean
	onSave: (settings: SalarySettings) => void
	onDisable?: () => void
	onReset?: () => void
}

/**
 * Editable string for a stored value that has two implied decimals
 * (percent in bps, multiplier in hundredths). The scale is independent of
 * the currency, so a scale-100 currency is used purely for formatting.
 */
function formatHundredthsInput (value: number, locale: AppLocale): string {
	return formatMoneyInputFromMinor(value, 'RUB', locale)
}

function rateFromSettings (
	settings: SalarySettings | null,
	mode: SalaryMode,
	currency: CurrencyCode,
	locale: AppLocale,
): string {
	if (!settings) {
		return ''
	}
	return formatMoneyInputFromMinor(
		mode === 'hourly'
			? settings.hourlyRateMinor
			: settings.shiftRateMinor,
		currency,
		locale,
	)
}

function toSalaryCurrencyCode (code: CurrencyCode): SalaryCurrencyCode {
	return isCurrencyCode(code) ? (code as SalaryCurrencyCode) : 'RUB'
}

export function SalarySettingsForm ({
	initial,
	firstOpen = false,
	onSave,
	onDisable,
	onReset,
}: SalarySettingsFormProps) {
	const { colors } = useTheme()
	const { t, locale, currency: uiCurrencyPreference } = useI18n()
	// Persisted salary denomination is authoritative; UI preference only seeds new drafts.
	const seed = useMemo(() => {
		if (initial) {
			return normalizeSalaryCurrency(initial)
		}
		return defaultSalarySettingsForCurrency(
			toSalaryCurrencyCode(uiCurrencyPreference),
		)
	}, [initial, uiCurrencyPreference])
	const moneyCurrency = seed.currencyCode as CurrencyCode
	const [mode, setMode] = useState<SalaryMode>(seed.mode)
	const [rate, setRate] = useState(() =>
		rateFromSettings(seed, seed.mode, moneyCurrency, locale),
	)
	const [nightBonusEnabled, setNightBonusEnabled] = useState(
		seed.nightBonusEnabled,
	)
	const [nightBonus, setNightBonus] = useState(
		formatHundredthsInput(seed.nightBonusBps, locale) || '20',
	)
	const [overtimeEnabled, setOvertimeEnabled] = useState(
		seed.overtimeEnabled,
	)
	const [overtimeMultiplier, setOvertimeMultiplier] = useState(
		formatHundredthsInput(seed.overtimeMultiplierHundredths, locale) ||
			formatHundredthsInput(150, locale),
	)
	const [overtimeHourlyRate, setOvertimeHourlyRate] = useState(
		formatMoneyInputFromMinor(
			seed.overtimeHourlyRateMinor,
			moneyCurrency,
			locale,
		),
	)
	const [extraMultiplier, setExtraMultiplier] = useState(
		formatHundredthsInput(seed.extraShiftMultiplierHundredths, locale) ||
			'1',
	)
	const [errors, setErrors] = useState<FormErrors>({})

	const draftSettings = useMemo((): SalarySettings | null => {
		const parsedRate = parseMoneyToMinor(rate, moneyCurrency)
		const parsedNight = parsePercentToBps(nightBonus)
		const parsedOvertimeMult = parseMultiplierToHundredths(
			overtimeMultiplier,
		)
		const parsedExtra = parseMultiplierToHundredths(extraMultiplier)
		const parsedOvertimeRate =
			overtimeHourlyRate.trim().length === 0
				? { ok: true as const, value: 0 }
				: parseMoneyToMinor(overtimeHourlyRate, moneyCurrency)
		if (
			!parsedRate.ok ||
			parsedRate.value <= 0 ||
			(nightBonusEnabled && !parsedNight.ok) ||
			(overtimeEnabled && !parsedOvertimeMult.ok) ||
			!parsedExtra.ok ||
			!parsedOvertimeRate.ok
		) {
			return null
		}
		return {
			...seed,
			enabled: true,
			mode,
			hourlyRateMinor:
				mode === 'hourly' ? parsedRate.value : seed.hourlyRateMinor,
			shiftRateMinor:
				mode === 'shift' ? parsedRate.value : seed.shiftRateMinor,
			nightBonusEnabled,
			nightBonusBps: parsedNight.ok
				? parsedNight.value
				: seed.nightBonusBps,
			overtimeEnabled,
			overtimeMultiplierHundredths: parsedOvertimeMult.ok
				? parsedOvertimeMult.value
				: seed.overtimeMultiplierHundredths,
			overtimeHourlyRateMinor: parsedOvertimeRate.value,
			extraShiftMultiplierHundredths: parsedExtra.value,
			currencyCode: seed.currencyCode,
			currencyMinorScale: seed.currencyMinorScale,
		}
	}, [
		extraMultiplier,
		mode,
		moneyCurrency,
		nightBonus,
		nightBonusEnabled,
		overtimeEnabled,
		overtimeHourlyRate,
		overtimeMultiplier,
		rate,
		seed,
	])

	const preview = draftSettings
		? formatSalaryPreviewLabel(t, locale, moneyCurrency, draftSettings)
		: []

	const handleModeChange = (next: SalaryMode) => {
		setMode(next)
		const stored = rateFromSettings(seed, next, moneyCurrency, locale)
		if (stored.length > 0) {
			setRate(stored)
		}
		setErrors((current) => ({ ...current, rate: undefined }))
	}

	const handleSave = () => {
		const nextErrors: FormErrors = {}
		const parsedRate = parseMoneyToMinor(rate, moneyCurrency)
		if (!parsedRate.ok) {
			nextErrors.rate = t(parsedRate.messageKey)
		} else if (parsedRate.value <= 0) {
			nextErrors.rate = t('money.error.rateZero')
		}

		let nightBps = seed.nightBonusBps
		if (nightBonusEnabled) {
			const parsedNight = parsePercentToBps(nightBonus)
			if (!parsedNight.ok) {
				nextErrors.night = localizeMoneyValidationMessage(
					t,
					parsedNight.message,
				)
			} else {
				nightBps = parsedNight.value
			}
		}

		let overtimeHundredths = seed.overtimeMultiplierHundredths
		if (overtimeEnabled) {
			const parsedOvertimeMult = parseMultiplierToHundredths(
				overtimeMultiplier,
			)
			if (!parsedOvertimeMult.ok) {
				nextErrors.overtimeMultiplier = localizeMoneyValidationMessage(
					t,
					parsedOvertimeMult.message,
				)
			} else {
				overtimeHundredths = parsedOvertimeMult.value
			}
		}

		let overtimeRateMinor = 0
		if (overtimeHourlyRate.trim().length > 0) {
			const parsedOvertimeRate = parseMoneyToMinor(
				overtimeHourlyRate,
				moneyCurrency,
			)
			if (!parsedOvertimeRate.ok) {
				nextErrors.overtimeRate = t(parsedOvertimeRate.messageKey)
			} else {
				overtimeRateMinor = parsedOvertimeRate.value
			}
		}

		const parsedExtra = parseMultiplierToHundredths(extraMultiplier)
		let extraHundredths = seed.extraShiftMultiplierHundredths
		if (!parsedExtra.ok) {
			nextErrors.extra = localizeMoneyValidationMessage(
				t,
				parsedExtra.message,
			)
		} else {
			extraHundredths = parsedExtra.value
		}

		setErrors(nextErrors)
		if (Object.keys(nextErrors).length > 0 || !parsedRate.ok) {
			return
		}

		const now = new Date().toISOString()
		onSave({
			enabled: true,
			mode,
			hourlyRateMinor:
				mode === 'hourly' ? parsedRate.value : seed.hourlyRateMinor,
			shiftRateMinor:
				mode === 'shift' ? parsedRate.value : seed.shiftRateMinor,
			nightBonusEnabled,
			nightBonusBps: nightBps,
			overtimeEnabled,
			overtimeMultiplierHundredths: overtimeHundredths,
			overtimeHourlyRateMinor: overtimeRateMinor,
			extraShiftMultiplierHundredths: extraHundredths,
			currencyCode: seed.currencyCode,
			currencyMinorScale: seed.currencyMinorScale,
			createdAt: seed.createdAt || now,
			updatedAt: now,
			profileId: seed.profileId ?? null,
		})
	}

	const rateLabel =
		mode === 'hourly' ? t('salary.hourlyRate') : t('salary.shiftRate')
	const ratePlaceholder = mode === 'hourly' ? '450' : '5000'

	return (
		<View style={styles.root}>
			<SurfaceCard style={styles.card}>
				<Text style={[styles.section, { color: colors.textTertiary }]}>
					{t('salary.method')}
				</Text>
				<View style={styles.modeRow}>
					{(
						[
							{ id: 'hourly', label: t('salary.mode.hourly') },
							{ id: 'shift', label: t('salary.mode.shift') },
						] as const
					).map((option) => {
						const selected = mode === option.id
						return (
							<Pressable
								key={option.id}
								accessibilityRole="button"
								accessibilityState={{ selected }}
								onPress={() => handleModeChange(option.id)}
								style={({ pressed }) => [
									styles.modeChip,
									{
										backgroundColor: selected
											? colors.primaryMuted
											: colors.background,
										borderColor: selected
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
											color: selected
												? colors.primary
												: colors.textPrimary,
										},
									]}
								>
									{option.label}
								</Text>
							</Pressable>
						)
					})}
				</View>
				<AppTextField
					label={rateLabel}
					value={rate}
					onChangeText={setRate}
					placeholder={ratePlaceholder}
					keyboardType="decimal-pad"
					error={errors.rate}
					accessibilityLabel={rateLabel}
				/>
				{preview.map((line) => (
					<Text
						key={line}
						style={[styles.preview, { color: colors.textSecondary }]}
					>
						{line}
					</Text>
				))}
				<AppButton label={t('common.save')} onPress={handleSave} />
			</SurfaceCard>

			<SurfaceCard style={styles.card}>
				<AppSwitchRow
					label={t('salary.nightBonus')}
					value={nightBonusEnabled}
					onValueChange={setNightBonusEnabled}
				/>
				{nightBonusEnabled ? (
					<AppTextField
						label={t('salary.nightBonusPercent')}
						value={nightBonus}
						onChangeText={setNightBonus}
						placeholder="20"
						keyboardType="decimal-pad"
						error={errors.night}
					/>
				) : null}
			</SurfaceCard>

			<SurfaceCard style={styles.card}>
				<AppSwitchRow
					label={t('salary.overtimeEnabled')}
					value={overtimeEnabled}
					onValueChange={setOvertimeEnabled}
				/>
				{overtimeEnabled ? (
					<>
						<AppTextField
							label={t('salary.overtimeMultiplier')}
							value={overtimeMultiplier}
							onChangeText={setOvertimeMultiplier}
							placeholder="1.5"
							keyboardType="decimal-pad"
							error={errors.overtimeMultiplier}
						/>
						{mode === 'shift' ? (
							<AppTextField
								label={t('salary.overtimeHourly')}
								value={overtimeHourlyRate}
								onChangeText={setOvertimeHourlyRate}
								placeholder="600"
								keyboardType="decimal-pad"
								error={errors.overtimeRate}
							/>
						) : null}
					</>
				) : null}
			</SurfaceCard>

			<SurfaceCard style={styles.card}>
				<Text style={[styles.section, { color: colors.textPrimary }]}>
					{t('salary.extraSection')}
				</Text>
				<AppTextField
					label={t('salary.extraShiftMultiplier')}
					value={extraMultiplier}
					onChangeText={setExtraMultiplier}
					placeholder="1"
					keyboardType="decimal-pad"
					error={errors.extra}
				/>
			</SurfaceCard>

			<AppButton label={t('common.save')} onPress={handleSave} />

			{!firstOpen && onDisable ? (
				<AppButton
					label={t('salary.disable')}
					variant="secondary"
					onPress={onDisable}
				/>
			) : null}
			{!firstOpen && onReset ? (
				<AppButton
					label={t('salary.reset')}
					variant="danger"
					onPress={onReset}
				/>
			) : null}
		</View>
	)
}

const styles = StyleSheet.create({
	root: {
		gap: spacing.md,
		paddingBottom: spacing.xxl,
	},
	card: {
		gap: spacing.md,
	},
	section: {
		...typography.label,
	},
	modeRow: {
		flexDirection: 'row',
		gap: spacing.sm,
	},
	modeChip: {
		flex: 1,
		minHeight: touchTarget.min,
		borderRadius: radius.md,
		borderWidth: 1.5,
		alignItems: 'center',
		justifyContent: 'center',
		paddingHorizontal: spacing.sm,
	},
	modeLabel: {
		...typography.bodyStrong,
	},
	preview: {
		...typography.caption,
	},
})
