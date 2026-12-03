/**
 * First-run / pending consent dialog — no ads on this surface.
 *
 * F4 final:
 * - STANDARD (RuStore / explicit RU): monetization notice + optional analytics.
 * - UNKNOWN / CONSENT_REQUIRED: explicit ads grant before SDK; analytics independent.
 */

import { useEffect, useState } from 'react'
import {
	Linking,
	Modal,
	Pressable,
	ScrollView,
	StyleSheet,
	Switch,
	Text,
	useWindowDimensions,
	View,
} from 'react-native'

import { useAds } from '@/src/ads'
import { releaseConfig } from '@/src/config/release'
import { useI18n } from '@/src/i18n'
import { spacing, typography, useTheme } from '@/src/theme'

import { usePrivacyConsent } from './consent-context'
import type { PurposeDecision } from './consent-types'
import { getPrivacyUiStrings } from './strings'

export function ConsentModal () {
	const { colors } = useTheme()
	const { locale } = useI18n()
	const copy = getPrivacyUiStrings(locale)
	const { enterProtected, exitProtected } = useAds()
	const { height: windowHeight } = useWindowDimensions()
	const {
		ready,
		pending,
		requirement,
		persistError,
		savePurposes,
		acceptAll,
		declineOptional,
		retryPersist,
	} = usePrivacyConsent()

	const standardMode =
		requirement.usesGoogleUmp ||
		!requirement.regional.adsServingRequiresExplicitGrant
	// Personalization opt-in only — never a global ads kill switch (Phase 9.5).
	const showPersonalizationToggle =
		!requirement.usesGoogleUmp &&
		(requirement.regional.showPersonalizationControl ||
			requirement.regional.firstRunShowsAdsOptIn) &&
		requirement.regional.firstRunShowsAdsOptIn

	// Local drafts — STANDARD starts with analytics off; ads notice is separate.
	const [adsDraft, setAdsDraft] = useState(false)
	const [analyticsDraft, setAnalyticsDraft] = useState(false)

	const visible =
		ready &&
		requirement.requiresExplicitConsent &&
		(pending || persistError != null)

	const scrollMaxHeight = Math.round(windowHeight * 0.82)

	useEffect(() => {
		if (!visible) {
			return
		}
		enterProtected()
		return () => {
			exitProtected()
		}
	}, [visible, enterProtected, exitProtected])

	if (!visible) {
		return null
	}

	const toDecision = (enabled: boolean): PurposeDecision =>
		enabled ? 'granted' : 'denied'

	const handleContinueStandard = () => {
		// STANDARD / US opt-out: notice ack → ads purpose granted (+ default consent).
		// AVAILABILITY_FIRST (UNKNOWN): notice ack with personalization denied so
		// setUserConsent(false) until the user grants personalization in settings.
		const availabilityFirstDefaultDeny =
			requirement.regional.personalizationRequiresExplicitGrant &&
			!requirement.regional.firstRunShowsAdsOptIn
		void savePurposes({
			ads: availabilityFirstDefaultDeny ? 'denied' : 'granted',
			analytics: toDecision(analyticsDraft),
		})
	}

	return (
		<Modal
			visible
			animationType="fade"
			transparent
			statusBarTranslucent
			onRequestClose={() => {
				if (standardMode) {
					// Still acknowledge ad-supported app; decline only analytics.
					void savePurposes({
						ads: 'granted',
						analytics: 'denied',
					})
					return
				}
				void declineOptional()
			}}
		>
			<View style={styles.backdrop}>
				<View
					style={[
						styles.card,
						{ backgroundColor: colors.surface, borderColor: colors.border },
					]}
					accessibilityViewIsModal
				>
					{/*
					 * ScrollView is required on tall Android 15/16 / ColorOS devices:
					 * without it actions sit below the clipped card.
					 */}
					<ScrollView
						bounces={false}
						showsVerticalScrollIndicator
						keyboardShouldPersistTaps="handled"
						style={{ maxHeight: scrollMaxHeight }}
						contentContainerStyle={styles.scrollContent}
					>
						<Text style={[styles.title, { color: colors.textPrimary }]}>
							{copy.consentTitle}
						</Text>

						<Text style={[styles.monetization, { color: colors.textPrimary }]}>
							{copy.monetizationNotice}
						</Text>

						<Text style={[styles.body, { color: colors.textSecondary }]}>
							{copy.consentBody}
						</Text>
						<Text style={[styles.note, { color: colors.textTertiary }]}>
							{copy.essentialWorksWithoutOptional}
						</Text>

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
									value={adsDraft}
									onValueChange={setAdsDraft}
									accessibilityLabel={copy.adsLabel}
								/>
							</View>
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
									value={analyticsDraft}
									onValueChange={setAnalyticsDraft}
									accessibilityLabel={copy.analyticsLabel}
								/>
							</View>
						) : null}

						<Text style={[styles.note, { color: colors.textTertiary }]}>
							{copy.vendorLimitationNote}
						</Text>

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

						{persistError ? (
							<Text style={[styles.error, { color: colors.danger }]}>
								{copy.persistError}
							</Text>
						) : null}

						{standardMode ? (
							<Pressable
								accessibilityRole="button"
								onPress={handleContinueStandard}
								style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
							>
								<Text style={styles.primaryBtnText}>
									{copy.continueWithAds}
								</Text>
							</Pressable>
						) : (
							<>
								<Pressable
									accessibilityRole="button"
									onPress={() => {
										void savePurposes({
											ads: toDecision(adsDraft),
											analytics: toDecision(analyticsDraft),
										})
									}}
									style={[
										styles.primaryBtn,
										{ backgroundColor: colors.primary },
									]}
								>
									<Text style={styles.primaryBtnText}>
										{copy.saveChoices}
									</Text>
								</Pressable>

								<Pressable
									accessibilityRole="button"
									onPress={() => {
										void acceptAll()
									}}
									style={styles.secondaryBtn}
								>
									<Text
										style={[
											styles.secondaryBtnText,
											{ color: colors.primary },
										]}
									>
										{copy.acceptAll}
									</Text>
								</Pressable>

								<Pressable
									accessibilityRole="button"
									onPress={() => {
										if (persistError) {
											void retryPersist()
											return
										}
										void declineOptional()
									}}
									style={styles.secondaryBtn}
								>
									<Text
										style={[
											styles.secondaryBtnText,
											{ color: colors.textSecondary },
										]}
									>
										{persistError ? copy.retry : copy.declineOptional}
									</Text>
								</Pressable>
							</>
						)}
					</ScrollView>
				</View>
			</View>
		</Modal>
	)
}

const styles = StyleSheet.create({
	backdrop: {
		flex: 1,
		backgroundColor: 'rgba(0,0,0,0.45)',
		justifyContent: 'center',
		padding: spacing.lg,
	},
	card: {
		borderRadius: 16,
		borderWidth: 1,
		padding: spacing.lg,
	},
	scrollContent: {
		paddingBottom: spacing.md,
	},
	title: {
		...typography.title,
		marginBottom: spacing.sm,
	},
	monetization: {
		...typography.bodyStrong,
		marginBottom: spacing.sm,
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
		marginBottom: spacing.sm,
	},
	link: {
		...typography.bodyStrong,
	},
	error: {
		...typography.caption,
		marginBottom: spacing.sm,
	},
	primaryBtn: {
		minHeight: 48,
		borderRadius: 12,
		alignItems: 'center',
		justifyContent: 'center',
		marginBottom: spacing.sm,
	},
	primaryBtnText: {
		...typography.bodyStrong,
		color: '#fff',
	},
	secondaryBtn: {
		minHeight: 44,
		alignItems: 'center',
		justifyContent: 'center',
		marginBottom: spacing.xs,
	},
	secondaryBtnText: {
		...typography.bodyStrong,
	},
})
