/**
 * Language, week-start and currency preferences.
 * UI language never influences ads/privacy jurisdiction or salary denomination.
 */

import { Alert, Pressable, StyleSheet, Text } from 'react-native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { Screen } from '@/src/components/Screen'
import { SurfaceCard } from '@/src/components/ui'
import {
	salaryHasMonetaryRates,
	withSalaryCurrency,
	type SalaryCurrencyCode,
} from '@/src/domain'
import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import {
	LOCALE_PREFERENCES,
	SUPPORTED_CURRENCIES,
	useI18n,
	type CurrencyCode,
	type LocalePreference,
	type WeekStartPreference,
} from '@/src/i18n'
import type { MoreStackParamList } from '@/src/navigation/types'
import { spacing, typography, useTheme } from '@/src/theme'

type Props = NativeStackScreenProps<MoreStackParamList, 'LanguageSettings'>

function ChoiceRow ({
	label,
	selected,
	onPress,
	colors,
}: {
	label: string
	selected: boolean
	onPress: () => void
	colors: { textPrimary: string; primary: string; border: string }
}) {
	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="radio"
			accessibilityState={{ selected }}
			style={[
				styles.row,
				{ borderBottomColor: colors.border },
			]}
		>
			<Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
				{label}
			</Text>
			<Text style={{ color: colors.primary, fontWeight: '700' }}>
				{selected ? '✓' : ''}
			</Text>
		</Pressable>
	)
}

export function LanguageSettingsScreen (_props: Props) {
	const { colors } = useTheme()
	const {
		t,
		preference,
		weekStart,
		currency,
		setLocalePreference,
		setWeekStartPreference,
		setCurrencyPreference,
		nativeName,
	} = useI18n()
	const { salarySettings, persistSalarySettings } = useAppBootstrap()

	// Salary denomination is authoritative when salary settings exist.
	const activeCurrency: CurrencyCode =
		salarySettings?.currencyCode ?? currency

	const weekOptions: { id: WeekStartPreference; label: string }[] = [
		{ id: 'locale', label: t('weekStart.locale') },
		{ id: 'monday', label: t('weekStart.monday') },
		{ id: 'sunday', label: t('weekStart.sunday') },
	]

	const applyCurrency = async (code: CurrencyCode) => {
		await setCurrencyPreference(code)
		if (salarySettings) {
			await persistSalarySettings(
				withSalaryCurrency(
					salarySettings,
					code as SalaryCurrencyCode,
				),
			)
		}
	}

	const handleCurrencyPress = (code: CurrencyCode) => {
		if (code === activeCurrency) {
			return
		}
		if (salaryHasMonetaryRates(salarySettings)) {
			Alert.alert(
				t('currency.changeConfirmTitle'),
				t('currency.changeConfirmBody', { code }),
				[
					{ text: t('common.cancel'), style: 'cancel' },
					{
						text: t('common.save'),
						onPress: () => {
							void applyCurrency(code)
						},
					},
				],
			)
			return
		}
		void applyCurrency(code)
	}

	return (
		<Screen>
			<Text style={[styles.help, { color: colors.textSecondary }]}>
				{t('language.help')}
			</Text>

			<Text style={[styles.section, { color: colors.textPrimary }]}>
				{t('language.section')}
			</Text>
			<SurfaceCard style={styles.card}>
				{LOCALE_PREFERENCES.map((pref: LocalePreference) => (
					<ChoiceRow
						key={pref}
						label={nativeName(pref)}
						selected={preference === pref}
						onPress={() => {
							void setLocalePreference(pref)
						}}
						colors={colors}
					/>
				))}
			</SurfaceCard>

			<Text style={[styles.section, { color: colors.textPrimary }]}>
				{t('weekStart.title')}
			</Text>
			<Text style={[styles.help, { color: colors.textSecondary }]}>
				{t('weekStart.help')}
			</Text>
			<SurfaceCard style={styles.card}>
				{weekOptions.map((opt) => (
					<ChoiceRow
						key={opt.id}
						label={opt.label}
						selected={weekStart === opt.id}
						onPress={() => {
							void setWeekStartPreference(opt.id)
						}}
						colors={colors}
					/>
				))}
			</SurfaceCard>

			<Text style={[styles.section, { color: colors.textPrimary }]}>
				{t('currency.title')}
			</Text>
			<Text style={[styles.help, { color: colors.textSecondary }]}>
				{t('currency.help')}
			</Text>
			<Text style={[styles.help, { color: colors.textSecondary }]}>
				{t('currency.disclaimer')}
			</Text>
			<SurfaceCard style={styles.card}>
				{SUPPORTED_CURRENCIES.map((code: CurrencyCode) => (
					<ChoiceRow
						key={code}
						label={code}
						selected={activeCurrency === code}
						onPress={() => {
							handleCurrencyPress(code)
						}}
						colors={colors}
					/>
				))}
			</SurfaceCard>
		</Screen>
	)
}

const styles = StyleSheet.create({
	section: {
		...typography.subtitle,
		marginTop: spacing.md,
		marginBottom: spacing.xs,
	},
	help: {
		...typography.caption,
		marginBottom: spacing.sm,
	},
	card: {
		paddingVertical: 0,
		marginBottom: spacing.sm,
	},
	row: {
		minHeight: 48,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		borderBottomWidth: StyleSheet.hairlineWidth,
	},
	rowLabel: {
		...typography.body,
		flex: 1,
		paddingRight: spacing.sm,
	},
})
