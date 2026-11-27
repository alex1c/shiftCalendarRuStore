/**
 * About screen — product name, developer, version, privacy pointer.
 * Store-specific URLs come from `releaseConfig` (RuStore vs Google Play).
 */

import { Linking, Pressable, StyleSheet, Text } from 'react-native'

import { BannerAdSlot } from '@/src/ads'
import { Screen } from '@/src/components/Screen'
import { SurfaceCard } from '@/src/components/ui'
import { releaseConfig } from '@/src/config/release'
import { useI18n } from '@/src/i18n'
import { spacing, typography, useTheme } from '@/src/theme'

export function AboutScreen () {
	const { colors } = useTheme()
	const { t } = useI18n()
	const otherAppsUrl = releaseConfig.otherAppsUrl

	return (
		<Screen
			includeBottomSafeArea={false}
			footer={<BannerAdSlot placement="about" />}
		>
			<SurfaceCard>
				{/* Brand and developer names come from release config. */}
				<Text style={[styles.name, { color: colors.textPrimary }]}>
					{releaseConfig.appDisplayName}
				</Text>
				<Text style={[styles.meta, { color: colors.textSecondary }]}>
					{releaseConfig.developerName}
				</Text>
				<Text style={[styles.meta, { color: colors.textSecondary }]}>
					{t('common.version', { version: releaseConfig.versionName })}
				</Text>
				<Text style={[styles.body, { color: colors.textSecondary }]}>
					{t('about.description')}
				</Text>
				<Pressable
					accessibilityRole="link"
					accessibilityLabel={t('about.openDeveloperSite')}
					onPress={() => {
						void Linking.openURL(releaseConfig.developerUrl)
					}}
					style={styles.linkRow}
				>
					<Text style={[styles.link, { color: colors.primary }]}>
						{releaseConfig.developerUrl}
					</Text>
				</Pressable>
				<Pressable
					accessibilityRole="link"
					accessibilityLabel={t('about.openPrivacy')}
					onPress={() => {
						void Linking.openURL(releaseConfig.privacyPolicyUrl)
					}}
					style={styles.linkRow}
				>
					<Text style={[styles.link, { color: colors.primary }]}>
						{t('about.privacy')}
					</Text>
				</Pressable>
				<Pressable
					accessibilityRole="link"
					accessibilityLabel={t('about.writeDeveloper')}
					onPress={() => {
						void Linking.openURL(
							`mailto:${releaseConfig.supportEmail}`,
						)
					}}
					style={styles.linkRow}
				>
					<Text style={[styles.link, { color: colors.primary }]}>
						{releaseConfig.supportEmail}
					</Text>
				</Pressable>
				{otherAppsUrl ? (
					<Pressable
						accessibilityRole="link"
						accessibilityLabel={t('about.otherApps')}
						onPress={() => {
							void Linking.openURL(otherAppsUrl)
						}}
						style={styles.linkRow}
					>
						<Text style={[styles.link, { color: colors.primary }]}>
							{t('about.otherApps')}
						</Text>
					</Pressable>
				) : null}
			</SurfaceCard>
		</Screen>
	)
}

const styles = StyleSheet.create({
	name: {
		...typography.title,
		marginBottom: spacing.xs,
	},
	meta: {
		...typography.caption,
		marginBottom: spacing.xxs,
	},
	body: {
		...typography.body,
		marginTop: spacing.md,
	},
	linkRow: {
		marginTop: spacing.sm,
		minHeight: 48,
		justifyContent: 'center',
	},
	link: {
		...typography.bodyStrong,
	},
})
