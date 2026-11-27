/**
 * Privacy settings — policy link, purpose controls, withdraw, contact, local wipe.
 * No BannerAdSlot on this screen; interstitials blocked via protected flow.
 */

import { useState } from 'react'
import {
	Alert,
	Linking,
	Pressable,
	StyleSheet,
	Switch,
	Text,
	View,
} from 'react-native'

import { useAdsProtectedFlow } from '@/src/ads'
import { Screen } from '@/src/components/Screen'
import { SurfaceCard } from '@/src/components/ui'
import { releaseConfig } from '@/src/config/release'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import { usePrivacyConsent } from '@/src/privacy/consent-context'
import type { PurposeDecision } from '@/src/privacy/consent-types'
import { getPrivacyUiStrings } from '@/src/privacy/strings'
import { spacing, typography, useTheme } from '@/src/theme'

export function PrivacySettingsScreen () {
	const { colors } = useTheme()
	const copy = getPrivacyUiStrings('ru')
	// Block interstitials while privacy controls / deletion confirmations are open.
	useAdsProtectedFlow()
	const {
		analytics,
		ads,
		savePurposes,
		withdrawOptional,
		persistError,
		retryPersist,
	} = usePrivacyConsent()
	const [busy, setBusy] = useState(false)

	const adsOn = ads === 'granted'
	const analyticsOn = analytics === 'granted'

	const persistPair = async (next: {
		ads: PurposeDecision
		analytics: PurposeDecision
	}) => {
		setBusy(true)
		try {
			await savePurposes(next)
		} finally {
			setBusy(false)
		}
	}

	const handleClearLocal = () => {
		Alert.alert(
			copy.clearLocalDataConfirmTitle,
			copy.clearLocalDataConfirmBody,
			[
				{ text: copy.cancel, style: 'cancel' },
				{
					text: copy.clearLocalDataConfirmAction,
					style: 'destructive',
					onPress: () => {
						void (async () => {
							setBusy(true)
							try {
								await withdrawOptional()
								const result = await clearAllLocalAppData()
								if (!result.ok) {
									Alert.alert(copy.persistError)
								}
							} finally {
								setBusy(false)
							}
						})()
					},
				},
			],
		)
	}

	return (
		<Screen includeBottomSafeArea>
			<Text style={[styles.title, { color: colors.textPrimary }]}>
				{copy.privacySettingsTitle}
			</Text>

			<SurfaceCard style={styles.card}>
				<Text style={[styles.body, { color: colors.textSecondary }]}>
					{copy.consentBody}
				</Text>
				<Text style={[styles.note, { color: colors.textTertiary }]}>
					{copy.vendorLimitationNote}
				</Text>

				<View style={styles.row}>
					<View style={styles.rowText}>
						<Text style={[styles.label, { color: colors.textPrimary }]}>
							{copy.adsLabel}
						</Text>
						<Text style={[styles.help, { color: colors.textSecondary }]}>
							{copy.adsHelp}
						</Text>
					</View>
					<Switch
						disabled={busy}
						value={adsOn}
						onValueChange={(value) => {
							void persistPair({
								ads: value ? 'granted' : 'denied',
								analytics: analyticsOn ? 'granted' : 'denied',
							})
						}}
						accessibilityLabel={copy.adsLabel}
					/>
				</View>

				<View style={styles.row}>
					<View style={styles.rowText}>
						<Text style={[styles.label, { color: colors.textPrimary }]}>
							{copy.analyticsLabel}
						</Text>
						<Text style={[styles.help, { color: colors.textSecondary }]}>
							{copy.analyticsHelp}
						</Text>
					</View>
					<Switch
						disabled={busy}
						value={analyticsOn}
						onValueChange={(value) => {
							void persistPair({
								ads: adsOn ? 'granted' : 'denied',
								analytics: value ? 'granted' : 'denied',
							})
						}}
						accessibilityLabel={copy.analyticsLabel}
					/>
				</View>

				{persistError ? (
					<Pressable
						onPress={() => {
							void retryPersist()
						}}
						style={styles.linkRow}
					>
						<Text style={[styles.link, { color: colors.danger }]}>
							{copy.persistError} — {copy.retry}
						</Text>
					</Pressable>
				) : null}

				<Pressable
					accessibilityRole="link"
					onPress={() => {
						void Linking.openURL(releaseConfig.privacyPolicyUrl)
					}}
					style={styles.linkRow}
				>
					<Text style={[styles.link, { color: colors.primary }]}>
						{copy.privacyPolicy}
					</Text>
				</Pressable>

				<Pressable
					accessibilityRole="button"
					disabled={busy}
					onPress={() => {
						void withdrawOptional()
					}}
					style={styles.linkRow}
				>
					<Text style={[styles.link, { color: colors.primary }]}>
						{copy.withdrawOptional}
					</Text>
				</Pressable>

				<Pressable
					accessibilityRole="link"
					onPress={() => {
						void Linking.openURL(
							`mailto:${releaseConfig.supportEmail}?subject=${encodeURIComponent('Privacy / data deletion — Shift Calendar')}`,
						)
					}}
					style={styles.linkRow}
				>
					<Text style={[styles.link, { color: colors.primary }]}>
						{copy.contactPrivacy}
					</Text>
				</Pressable>

				<Pressable
					accessibilityRole="button"
					disabled={busy}
					onPress={handleClearLocal}
					style={styles.linkRow}
				>
					<Text style={[styles.link, { color: colors.danger }]}>
						{copy.clearLocalData}
					</Text>
				</Pressable>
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
		paddingVertical: spacing.md,
	},
	body: {
		...typography.body,
		marginBottom: spacing.sm,
	},
	note: {
		...typography.caption,
		marginBottom: spacing.md,
	},
	row: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: spacing.md,
		marginBottom: spacing.md,
	},
	rowText: {
		flex: 1,
	},
	label: {
		...typography.bodyStrong,
		marginBottom: spacing.xxs,
	},
	help: {
		...typography.caption,
	},
	linkRow: {
		minHeight: 48,
		justifyContent: 'center',
	},
	link: {
		...typography.bodyStrong,
	},
})
