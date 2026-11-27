/**
 * Name step when adding a secondary schedule profile.
 */

import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { Screen } from '@/src/components/Screen'
import { AppButton, AppTextField } from '@/src/components/ui'
import {
	MAX_PROFILE_NAME_LENGTH,
	sanitizeProfileName,
} from '@/src/domain'
import { useOnboardingDraft } from '@/src/features/onboarding/OnboardingDraft'
import { useI18n } from '@/src/i18n'
import type { OnboardingStackParamList } from '@/src/navigation/types'
import { spacing, typography, useTheme } from '@/src/theme'

type Props = NativeStackScreenProps<OnboardingStackParamList, 'ProfileName'>

export function ProfileNameScreen ({ navigation }: Props) {
	const { colors } = useTheme()
	const { t } = useI18n()
	const { setProfileOwnerName } = useOnboardingDraft()
	// Suggested name for the second schedule, in the UI language. The user
	// may replace it with any text; it is never translated afterwards.
	const defaultName = t('onboarding.profileName.examplePlaceholder')
	const [name, setName] = useState(defaultName)

	const handleNext = () => {
		const next = sanitizeProfileName(name, defaultName)
		setProfileOwnerName(next)
		navigation.navigate('PresetSelect')
	}

	return (
		<Screen>
			<Text style={[styles.title, { color: colors.textPrimary }]}>
				{t('onboarding.profileName.question')}
			</Text>
			<Text style={[styles.lead, { color: colors.textSecondary }]}>
				{t('onboarding.profileName.examples')}
			</Text>
			<AppTextField
				label={t('onboarding.profileName.fieldLabel')}
				value={name}
				onChangeText={setName}
				placeholder={defaultName}
				maxLength={MAX_PROFILE_NAME_LENGTH}
			/>
			<View style={styles.actions}>
				<AppButton label={t('common.next')} onPress={handleNext} />
			</View>
		</Screen>
	)
}

const styles = StyleSheet.create({
	title: {
		...typography.display,
		marginBottom: spacing.sm,
	},
	lead: {
		...typography.body,
		marginBottom: spacing.lg,
	},
	actions: {
		marginTop: spacing.lg,
		paddingBottom: spacing.xl,
	},
})
