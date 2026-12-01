/**
 * Share Schedule — PDF / PNG / ICS with period presets and image preview.
 * Uses one shared share-return interstitial controller.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
	Alert,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	View,
} from 'react-native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { CalendarExportImageView } from '@/src/components/CalendarExportImageView'
import { Screen } from '@/src/components/Screen'
import { AppButton, SurfaceCard } from '@/src/components/ui'
import { BannerAdSlot, useAds, useAdsProtectionFlag } from '@/src/ads'
import { ANALYTICS_EVENTS, trackEvent } from '@/src/analytics'
import { releaseConfig } from '@/src/config/release'
import {
	buildMonthExportModel,
	MAX_ICS_EXPORT_DAYS,
	resolveExportPeriodPreset,
	type ExportPeriodPresetId,
	type ScheduleProfile,
} from '@/src/domain'
import { createAndShareCalendarPdf } from '@/src/export'
import { resolveExportBranding } from '@/src/export/branding'
import {
	captureAndShareCalendarPng,
	EXPORT_IMAGE_TARGET_WIDTH_PX,
} from '@/src/export/CalendarImageService'
import { createAndShareCalendarIcs } from '@/src/export/CalendarIcsService'
import { runShareExportWithInterstitial } from '@/src/export/ShareExportController'
import {
	acquireExportSourceContext,
	assertExportSourceContextCurrent,
	EXPORT_ABORTED_WIPE,
	EXPORT_SOURCE_PROVENANCE_REQUIRED,
	type ExportSourceContext,
} from '@/src/export/export-source-context'
import {
	getExportPreviewSession,
	isExportEpochCurrent,
	subscribeExportPreviewSession,
} from '@/src/export/export-wipe-coordination'
import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import {
	formatMonthYear,
	resolveWeekStartsOn,
	useI18n,
	weekdayLabelsForWeekStart,
} from '@/src/i18n'
import {
	formatIcsEventDescription,
	formatIcsEventSummary,
} from '@/src/i18n/localize-ics'
import { localizeCalendarExportModel } from '@/src/i18n/localize-pdf'
import type { CalendarStackParamList } from '@/src/navigation/types'
import { spacing, typography, useTheme } from '@/src/theme'

type Props = NativeStackScreenProps<CalendarStackParamList, 'ShareExport'>
type FormatId = 'pdf' | 'png' | 'ics'

const ICS_PRESETS: ExportPeriodPresetId[] = [
	'current_month',
	'next_3_months',
	'next_6_months',
	'next_12_months',
]

const PRESET_KEYS = {
	current_month: 'export.preset.current_month',
	next_3_months: 'export.preset.next_3_months',
	next_6_months: 'export.preset.next_6_months',
	next_12_months: 'export.preset.next_12_months',
} as const

export function ShareExportScreen ({ route }: Props) {
	const { colors } = useTheme()
	const { t, locale, weekStart } = useI18n()
	const { profiles, activeProfile } = useAppBootstrap()
	const { setShareSheet, requestInterstitial, recordInteraction } = useAds()
	const imageRef = useRef<View>(null)

	const year = route.params?.year ?? new Date().getFullYear()
	const month = route.params?.month ?? new Date().getMonth() + 1
	const combined = route.params?.combined === true
	const peerId = route.params?.peerId ?? null

	const [format, setFormat] = useState<FormatId>('pdf')
	const [icsPreset, setIcsPreset] =
		useState<ExportPeriodPresetId>('current_month')
	const [busy, setBusy] = useState(false)
	const [previewSession, setPreviewSession] = useState(
		getExportPreviewSession,
	)
	useAdsProtectionFlag(busy)

	useEffect(() => {
		return subscribeExportPreviewSession(() => {
			// Wipe begin: invalidate preview session so models rebind only
			// from post-reset live data (never refresh a stale model epoch).
			setPreviewSession(getExportPreviewSession())
		})
	}, [])

	const primary: ScheduleProfile | null = useMemo(() => {
		if (route.params?.profileId) {
			return (
				profiles.find((p) => p.id === route.params?.profileId) ??
				activeProfile
			)
		}
		return activeProfile
	}, [activeProfile, profiles, route.params?.profileId])

	const secondary = useMemo(() => {
		if (!combined || !peerId) return null
		return profiles.find((p) => p.id === peerId) ?? null
	}, [combined, peerId, profiles])

	const weekStartsOn = resolveWeekStartsOn(weekStart, locale)
	const weekdayLabels = weekdayLabelsForWeekStart(locale, weekStartsOn)
	const branding = useMemo(() => resolveExportBranding(locale), [locale])

	const primaryId = primary?.id ?? null
	/**
	 * Read a repository snapshot by ID when selection/state changes. Never
	 * attach a generation token to profile objects retained by this render.
	 */
	const [acquiredSource, setAcquiredSource] = useState<ExportSourceContext | null>(null)
	useEffect(() => {
		let cancelled = false
		const request = primaryId == null
			? Promise.resolve(null)
			: acquireExportSourceContext({
				primaryProfileId: primaryId,
				...(secondary ? { secondaryProfileId: secondary.id } : {}),
			})
		void request.then(source => {
			if (!cancelled) setAcquiredSource(source)
		}).catch(() => {
			if (!cancelled) setAcquiredSource(null)
		})
		return () => { cancelled = true }
	}, [primaryId, secondary, profiles, previewSession])
	const boundSource = acquiredSource?.primary.id === primaryId &&
		(acquiredSource?.secondary?.id ?? null) === (secondary?.id ?? null)
		? acquiredSource : null

	const imageModel = useMemo(() => {
		if (!primary || boundSource == null || !isExportEpochCurrent(boundSource.sourceEpoch)) {
			return null
		}
		const raw = buildMonthExportModel({
			year,
			month,
			weekStartsOn,
			weekdayLabels,
			source: boundSource,
		})
		const localized = localizeCalendarExportModel(raw, locale)
		return {
			...localized,
			appTitle: releaseConfig.appDisplayName,
			monthLabel: formatMonthYear(year, month, locale),
			weekdayLabels,
			sourceEpoch: boundSource.sourceEpoch,
		}
	}, [
		primary,
		year,
		month,
		weekStartsOn,
		weekdayLabels,
		locale,
		boundSource,
	])

	const handleError = useCallback(
		(error: unknown) => {
			const code = error instanceof Error ? error.message : 'UNKNOWN'
			let message = t('export.failed')
			if (code === 'SHARE_UNAVAILABLE') {
				message = t('calendar.shareUnavailable')
			} else if (code === 'EXPORT_ABORTED_WIPE') {
				message = t('export.abortedWipe')
			} else if (code.startsWith('ICS_RANGE_')) {
				message = t('export.rangeInvalid', {
					days: String(MAX_ICS_EXPORT_DAYS),
				})
			}
			Alert.alert(t('calendar.shareTitle'), message)
		},
		[t],
	)

	const runExport = useCallback(async () => {
		if (!primary || busy) return
		setBusy(true)
		try {
			// Open preview / bound epoch must still match the live wipe session.
			if (previewSession !== getExportPreviewSession()) {
				throw new Error(EXPORT_ABORTED_WIPE)
			}
			if (boundSource == null) {
				throw new Error(EXPORT_SOURCE_PROVENANCE_REQUIRED)
			}
			assertExportSourceContextCurrent(boundSource)

			// Epoch is null until create publishes it — never treat 0 as
			// "unset" because generation 0 is a live wipe epoch.
			const epochBox = { current: null as number | null }
			const result = await runShareExportWithInterstitial(
				{ setShareSheet, requestInterstitial },
				async () => {
					if (format === 'pdf') {
						const created = await createAndShareCalendarPdf({
							year,
							month,
							weekStartsOn,
							weekdayLabels,
							source: boundSource,
						})
						epochBox.current = created.exportEpoch
					} else if (format === 'png') {
						if (!imageRef.current || !imageModel) {
							throw new Error('IMAGE_PREVIEW_MISSING')
						}
						assertExportSourceContextCurrent(boundSource)
						const created = await captureAndShareCalendarPng(
							imageRef.current,
							imageModel,
							t('export.shareImageTitle'),
							branding.shareMessage,
						)
						epochBox.current = created.exportEpoch
					} else {
						const resolved = resolveExportPeriodPreset(
							icsPreset,
							year,
							month,
						)
						if (!resolved.ok) {
							throw new Error(`ICS_RANGE_${resolved.code}`)
						}
						const created = await createAndShareCalendarIcs(
							{
								range: resolved.range,
								formatSummary: (day) =>
									formatIcsEventSummary(day, locale),
								formatDescription: (day) =>
									formatIcsEventDescription(day, locale),
								source: boundSource,
							},
							t('export.shareIcsTitle'),
						)
						epochBox.current = created.exportEpoch
					}
					// Share completed (success or cancel indistinguishable on Android).
					trackEvent(ANALYTICS_EVENTS.pdfShared)
					recordInteraction()
				},
				() => epochBox.current,
			)
			if (result.error) {
				handleError(result.error)
			}
		} finally {
			setBusy(false)
		}
	}, [
		primary,
		busy,
		setShareSheet,
		requestInterstitial,
		format,
		year,
		month,
		weekStartsOn,
		weekdayLabels,
		imageModel,
		t,
		branding.shareMessage,
		icsPreset,
		locale,
		previewSession,
		boundSource,
		recordInteraction,
		handleError,
	])

	if (!primary) {
		return null
	}

	const formatOptions: { id: FormatId; label: string }[] = [
		{ id: 'pdf', label: t('calendar.sharePdf') },
		{ id: 'png', label: t('calendar.shareImage') },
		{ id: 'ics', label: t('export.formatIcs') },
	]

	return (
		<Screen
			includeBottomSafeArea={false}
			footer={<BannerAdSlot placement="calendar" />}
		>
			<Text style={[styles.title, { color: colors.textPrimary }]}>
				{t('calendar.shareTitle')}
			</Text>
			<Text style={[styles.hint, { color: colors.textSecondary }]}>
				{t('export.periodHint', {
					month: formatMonthYear(year, month, locale),
				})}
			</Text>

			<SurfaceCard style={styles.card}>
				<Text style={[styles.label, { color: colors.textSecondary }]}>
					{t('export.formatLabel')}
				</Text>
				<View style={styles.chipRow}>
					{formatOptions.map((option) => {
						const selected = format === option.id
						return (
							<Pressable
								key={option.id}
								accessibilityRole="button"
								accessibilityState={{ selected }}
								onPress={() => setFormat(option.id)}
								style={[
									styles.chip,
									{
										backgroundColor: selected
											? colors.primaryMuted
											: colors.surfaceMuted,
										borderColor: selected
											? colors.primary
											: colors.border,
									},
								]}
							>
								<Text
									style={{
										color: colors.textPrimary,
										...typography.label,
									}}
								>
									{option.label}
								</Text>
							</Pressable>
						)
					})}
				</View>
			</SurfaceCard>

			{format === 'ics' ? (
				<SurfaceCard style={styles.card}>
					<Text style={[styles.label, { color: colors.textSecondary }]}>
						{t('export.icsPeriod')}
					</Text>
					{ICS_PRESETS.map((preset) => {
						const selected = icsPreset === preset
						return (
							<Pressable
								key={preset}
								accessibilityRole="button"
								accessibilityState={{ selected }}
								onPress={() => setIcsPreset(preset)}
								style={styles.presetRow}
							>
								<Text
									style={{
										color: selected
											? colors.primary
											: colors.textPrimary,
										...typography.body,
									}}
								>
									{t(PRESET_KEYS[preset as keyof typeof PRESET_KEYS])}
								</Text>
							</Pressable>
						)
					})}
					<Text style={[styles.hint, { color: colors.textTertiary }]}>
						{t('export.icsLeaveDefault')}
					</Text>
					<Text style={[styles.hint, { color: colors.textTertiary }]}>
						{t('export.icsNotSync')}
					</Text>
				</SurfaceCard>
			) : null}

			{format === 'png' && imageModel ? (
				<SurfaceCard style={styles.card}>
					<Text style={[styles.label, { color: colors.textSecondary }]}>
						{t('export.imagePreview')}
					</Text>
					<ScrollView
						horizontal
						style={styles.previewScroll}
						contentContainerStyle={styles.previewContent}
					>
						{/* Full-width composition; visually scaled for preview. */}
						<View style={styles.previewScale}>
							<CalendarExportImageView
								ref={imageRef}
								model={imageModel}
								brandLine={branding.brandLine}
								siteLine={branding.siteLine}
								width={EXPORT_IMAGE_TARGET_WIDTH_PX}
							/>
						</View>
					</ScrollView>
					<Text style={[styles.hint, { color: colors.textTertiary }]}>
						{t('export.imagePrivacy')}
					</Text>
				</SurfaceCard>
			) : null}

			{format === 'pdf' ? (
				<SurfaceCard style={styles.card}>
					<Text style={[styles.body, { color: colors.textSecondary }]}>
						{t('export.pdfHint')}
					</Text>
					{secondary ? (
						<Text style={[styles.body, { color: colors.textTertiary }]}>
							{t('export.combinedHint', {
								a: primary.name,
								b: secondary.name,
							})}
						</Text>
					) : null}
				</SurfaceCard>
			) : null}

			<AppButton
				label={busy ? t('export.working') : t('export.shareAction')}
				onPress={() => {
					void runExport()
				}}
				disabled={busy || !boundSource || !isExportEpochCurrent(boundSource.sourceEpoch)}
			/>
			{format === 'ics' ? (
				<Text style={[styles.hint, { color: colors.textTertiary }]}>
					{t('export.rangeMax', {
						days: String(MAX_ICS_EXPORT_DAYS),
					})}
				</Text>
			) : null}
		</Screen>
	)
}

const styles = StyleSheet.create({
	title: {
		...typography.title,
		marginBottom: spacing.xs,
	},
	hint: {
		...typography.caption,
		marginBottom: spacing.sm,
	},
	card: {
		marginBottom: spacing.md,
		gap: spacing.xs,
	},
	label: {
		...typography.label,
	},
	chipRow: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.xs,
	},
	chip: {
		paddingHorizontal: spacing.sm,
		paddingVertical: spacing.xs,
		borderRadius: 8,
		borderWidth: 1,
	},
	presetRow: {
		paddingVertical: spacing.xs,
	},
	body: {
		...typography.body,
	},
	previewScroll: {
		maxHeight: 280,
	},
	previewContent: {
		paddingVertical: spacing.xs,
	},
	previewScale: {
		transform: [{ scale: 0.32 }],
		width: EXPORT_IMAGE_TARGET_WIDTH_PX * 0.32,
		marginBottom: -EXPORT_IMAGE_TARGET_WIDTH_PX * 0.55,
	},
})
