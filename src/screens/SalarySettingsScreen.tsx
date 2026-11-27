/**
 * Edit persisted salary settings. Changes immediately recalculate
 * the salary screen on the way back.
 */

import { Alert } from 'react-native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { SalarySettingsForm } from '@/src/components/SalarySettingsForm'
import { Screen } from '@/src/components/Screen'
import { BannerAdSlot, useAdsProtectedFlow } from '@/src/ads'
import type { SalarySettings } from '@/src/domain'
import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import { useI18n } from '@/src/i18n'
import type { MoreStackParamList } from '@/src/navigation/types'

type Props = NativeStackScreenProps<MoreStackParamList, 'SalarySettings'>

export function SalarySettingsScreen ({ navigation }: Props) {
	const { t } = useI18n()
	const {
		salarySettings,
		persistSalarySettings,
		resetSalarySettings,
	} = useAppBootstrap()
	useAdsProtectedFlow()

	const handleSave = (next: SalarySettings) => {
		void (async () => {
			await persistSalarySettings(next)
			navigation.goBack()
		})()
	}

	const handleDisable = () => {
		if (!salarySettings) {
			return
		}
		Alert.alert(
			t('salary.disableTitle'),
			t('salary.disableBody'),
			[
				{ text: t('common.cancel'), style: 'cancel' },
				{
					text: t('salary.disableAction'),
					onPress: () => {
						void (async () => {
							await persistSalarySettings({
								...salarySettings,
								enabled: false,
								updatedAt: new Date().toISOString(),
							})
							navigation.goBack()
						})()
					},
				},
			],
		)
	}

	const handleReset = () => {
		Alert.alert(
			t('salary.resetTitle'),
			t('salary.resetBody'),
			[
				{ text: t('common.cancel'), style: 'cancel' },
				{
					text: t('common.reset'),
					style: 'destructive',
					onPress: () => {
						void (async () => {
							await resetSalarySettings()
							navigation.goBack()
						})()
					},
				},
			],
		)
	}

	return (
		<Screen
			includeBottomSafeArea={false}
			footer={<BannerAdSlot placement="salary_settings" />}
		>
			<SalarySettingsForm
				initial={salarySettings}
				onSave={handleSave}
				onDisable={handleDisable}
				onReset={handleReset}
			/>
		</Screen>
	)
}
