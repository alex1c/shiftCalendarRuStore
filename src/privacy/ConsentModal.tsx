/**
 * First-run / pending consent dialog — no ads on this surface.
 * Equal accept / decline paths; independent purpose toggles before Save.
 * Protected from interstitials while visible.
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
import { spacing, typography, useTheme } from '@/src/theme'

import { usePrivacyConsent } from './consent-context'
import type { PurposeDecision } from './consent-types'
import { getPrivacyUiStrings, type PrivacyUiLocale } from './strings'

type ConsentModalProps = {
	locale?: PrivacyUiLocale
}

export function ConsentModal ({ locale = 'ru' }: ConsentModalProps) {
	const { colors } = useTheme()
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

	// Local drafts for the open dialog — start unchecked (equal decline path).
	const [adsDraft, setAdsDraft] = useState(false)
	const [analyticsDraft, setAnalyticsDraft] = useState(false)

	// Bound the scroll region explicitly — maxHeight on the card alone does not
	// constrain ScrollView, so actions were clipped on tall ColorOS devices.
	const scrollMaxHeight = Math.round(windowHeight * 0.82)

	const visible =
		ready &&
		requirement.requiresExplicitConsent &&
		(pending || persistError != null)

	// Hold interstitial protection for the entire consent surface lifetime.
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

	return (
		<Modal
			visible
			animationType="fade"
			transparent
			statusBarTranslucent
			onRequestClose={() => {
				// Decline is always available — never trap the user.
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
					 * without it the save / decline actions sit below the clipped card
					 * and consent cannot be completed (observed on OPPO CPH2687RU).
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
						<Text style={[styles.body, { color: colors.textSecondary }]}>
							{copy.consentBody}
						</Text>
						<Text style={[styles.note, { color: colors.textTertiary }]}>
							{copy.essentialWorksWithoutOptional}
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
								value={adsDraft}
								onValueChange={setAdsDraft}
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
								value={analyticsDraft}
								onValueChange={setAnalyticsDraft}
								accessibilityLabel={copy.analyticsLabel}
							/>
						</View>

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

						<Pressable
							accessibilityRole="button"
							onPress={() => {
								void savePurposes({
									ads: toDecision(adsDraft),
									analytics: toDecision(analyticsDraft),
								})
							}}
							style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
						>
							<Text style={styles.primaryBtnText}>{copy.saveChoices}</Text>
						</Pressable>

						<Pressable
							accessibilityRole="button"
							onPress={() => {
								void acceptAll()
							}}
							style={styles.secondaryBtn}
						>
							<Text
								style={[styles.secondaryBtnText, { color: colors.primary }]}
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
