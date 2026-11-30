/**
 * More tab home — schedules, salary, notifications, backup, language, learning, about.
 */

import { StyleSheet, Text, View } from 'react-native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { Screen } from '@/src/components/Screen'
import { SecondaryLink, SurfaceCard } from '@/src/components/ui'
import { BannerAdSlot } from '@/src/ads'
import { useI18n } from '@/src/i18n'
import type { MoreStackParamList } from '@/src/navigation/types'
import { spacing, typography, useTheme } from '@/src/theme'

type Props = NativeStackScreenProps<MoreStackParamList, 'MoreHome'>

export function MoreScreen ({ navigation }: Props) {
	const { colors } = useTheme()
	const { t } = useI18n()

	return (
		<Screen
			includeBottomSafeArea={false}
			footer={<BannerAdSlot placement="more" />}
		>
			<Text style={[styles.title, { color: colors.textPrimary }]}>
				{t('more.title')}
			</Text>
			<SurfaceCard style={styles.card}>
				<View>
					<SecondaryLink
						label={t('more.profiles')}
						onPress={() => navigation.navigate('MySchedules')}
					/>
					<SecondaryLink
						label={t('more.mySchedule')}
						onPress={() => navigation.navigate('MySchedule')}
					/>
					<SecondaryLink
						label={t('more.compare')}
						onPress={() => navigation.navigate('CompareSchedules')}
					/>
					<SecondaryLink
						label={t('more.salary')}
						onPress={() => navigation.navigate('Salary')}
					/>
					<SecondaryLink
						label={t('more.notifications')}
						onPress={() => navigation.navigate('Notifications')}
					/>
					<SecondaryLink
						label={t('more.backup')}
						onPress={() => navigation.navigate('Backup')}
					/>
					<SecondaryLink
						label={t('more.language')}
						onPress={() => navigation.navigate('LanguageSettings')}
					/>
					<SecondaryLink
						label={t('more.learning')}
						onPress={() => navigation.navigate('Learning')}
					/>
					<SecondaryLink
						label={t('more.privacy')}
						onPress={() => navigation.navigate('Privacy')}
					/>
					<SecondaryLink
						label={t('more.about')}
						onPress={() => navigation.navigate('About')}
					/>
				</View>
			</SurfaceCard>
		</Screen>
	)
}

const styles = StyleSheet.create({
	title: {
		...typography.title,
		marginBottom: spacing.md,
	},
	card: {
		paddingVertical: spacing.xs,
	},
})
