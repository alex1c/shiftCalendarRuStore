/**
 * Privacy settings — policy link, region-appropriate controls, wipe.
 * No BannerAdSlot on this screen; interstitials blocked via protected flow.
 *
 * Phase 3.2: STANDARD_AD_SUPPORTED hides the universal disable-all-ads toggle.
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
import { useI18n } from '@/src/i18n'
import { getPrivacyUiStrings } from '@/src/privacy/strings'
import { spacing, typography, useTheme } from '@/src/theme'

export function PrivacySettingsScreen () {
	const { colors } = useTheme()
	// Copy follows the active UI locale (display only, not a jurisdiction signal).
	const { locale } = useI18n()
	const copy = getPrivacyUiStrings(locale)
	useAdsProtectedFlow()
	const {
		analytics,
		ads,
		requirement,
		savePurposes,
		withdrawOptional,
		persistError,
		retryPersist,
		umpPrivacyOptionsRequired,
		openUmpPrivacyOptions,
		admobApplicationIdConfigured,
	} = usePrivacyConsent()
	const [busy, setBusy] = useState(false)

	// Phase 9.5: personalization control only — never a global ads kill switch.
	const showPersonalizationToggle =
		!requirement.usesGoogleUmp &&
		(requirement.regional.showPersonalizationControl ||
			requirement.regional.showAdsAvailabilityToggle)
	const standardMode =
		requirement.usesGoogleUmp ||
		!requirement.regional.adsServingRequiresExplicitGrant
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
								if (!result.ok || !result.cancelledNotifications) {
									Alert.alert(copy.persistError)
									return
								}
								// Memory reset is registered by AppBootstrap;
								// empty profiles returns the user to onboarding.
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
				<Text style={[styles.monetization, { color: colors.textPrimary }]}>
					{copy.monetizationNotice}
				</Text>
				<Text style={[styles.body, { color: colors.textSecondary }]}>
					{copy.consentBody}
				</Text>
				<Text style={[styles.note, { color: colors.textTertiary }]}>
					{copy.vendorLimitationNote}
				</Text>

				{requirement.usesGoogleUmp ? (
					<Text style={[styles.help, { color: colors.textSecondary }]}>
						{copy.umpAdsManagedHelp}
					</Text>
				) : null}

				{requirement.usesGoogleUmp && !admobApplicationIdConfigured ? (
					<Text style={[styles.note, { color: colors.danger }]}>
						{copy.umpAdmobIdMissing}
					</Text>
				) : null}

				{showPersonalizationToggle ? (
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
				) : null}

				{umpPrivacyOptionsRequired ? (
					<Pressable
						disabled={busy}
						accessibilityRole="button"
						onPress={() => {
							void openUmpPrivacyOptions()
						}}
						style={styles.linkRow}
					>
						<Text style={[styles.link, { color: colors.primary }]}>
							{copy.umpPrivacyOptions}
						</Text>
					</Pressable>
				) : null}

				{requirement.regional.showAnalyticsToggle ? (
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
									// Analytics is independent. Preserve personalization /
									// notice-ack purpose; do not invent a kill switch.
									ads:
										ads === 'granted'
											? 'granted'
											: ads === 'denied'
												? 'denied'
												: standardMode
													? 'granted'
													: 'denied',
									analytics: value ? 'granted' : 'denied',
								})
							}}
							accessibilityLabel={copy.analyticsLabel}
						/>
					</View>
				) : null}

				{persistError ? (
					<Pressable
						onPress={() => {
							void retryPersist()
						}}
						style={styles.linkRow}
					>
						<Text style={[styles.link, { color: colors.danger }]}>
							{copy.retry}: {copy.persistError}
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

				{showPersonalizationToggle || !standardMode ? (
					<Pressable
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
				) : null}

				<Pressable
					accessibilityRole="link"
					onPress={() => {
						void Linking.openURL(
							`mailto:${releaseConfig.supportEmail}?subject=Privacy`,
						)
					}}
					style={styles.linkRow}
				>
					<Text style={[styles.link, { color: colors.primary }]}>
						{copy.contactPrivacy}
					</Text>
				</Pressable>

				<Pressable
					disabled={busy}
					onPress={handleClearLocal}
					style={styles.linkRow}
				>
					<Text style={[styles.danger, { color: colors.danger }]}>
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
		gap: spacing.sm,
	},
	monetization: {
		...typography.bodyStrong,
		marginBottom: spacing.xs,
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
		minHeight: 44,
		justifyContent: 'center',
	},
	link: {
		...typography.bodyStrong,
	},
	danger: {
		...typography.bodyStrong,
	},
})
