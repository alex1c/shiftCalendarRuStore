/**
 * Backup / restore screen — export share sheet + import with preview.
 *
 * Restore never runs on file pick alone; the user must confirm the
 * destructive replace after reviewing the preview card.
 */

import { useCallback, useState } from 'react'
import { Alert, StyleSheet, Text, View } from 'react-native'

import { Screen } from '@/src/components/Screen'
import { AppButton, SurfaceCard } from '@/src/components/ui'
import { BannerAdSlot, useAdsProtectedFlow } from '@/src/ads'
import {
	ANALYTICS_EVENTS,
	trackEvent,
} from '@/src/analytics'
import {
	applyBackupRestore,
	exportAndShareBackup,
	pickAndParseBackup,
} from '@/src/backup'
import {
	buildBackupPayload,
	calendarDateFromDate,
	type BackupErrorCode,
	type BackupPayload,
} from '@/src/domain'
import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import {
	formatDayMonthYear,
	useI18n,
	type MessageKey,
} from '@/src/i18n'
import { spacing, typography, useTheme } from '@/src/theme'

/** Locale-independent facts about a picked file; labels are built at render. */
type PendingRestore = {
	backup: BackupPayload
}

/** Maps a backup error code to its catalog key. */
function backupErrorKey (code: BackupErrorCode): MessageKey {
	return `backup.error.${code}` as MessageKey
}

export function BackupScreen () {
	const { colors } = useTheme()
	const { t, locale } = useI18n()
	const {
		profiles,
		activeProfile,
		salarySettings,
		notificationSettings,
		reloadAfterRestore,
	} = useAppBootstrap()
	useAdsProtectedFlow()
	const [busy, setBusy] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [status, setStatus] = useState<string | null>(null)
	const [pending, setPending] = useState<PendingRestore | null>(null)

	const handleCreate = useCallback(() => {
		if (busy) {
			return
		}
		if (profiles.length === 0) {
			setError(t('backup.createFirst'))
			setStatus(null)
			return
		}
		setBusy(true)
		setError(null)
		setStatus(null)
		void (async () => {
			try {
				const payload = buildBackupPayload({
					profiles,
					activeProfileId: activeProfile?.id ?? null,
					salarySettings,
					notificationSettings,
				})
				const exported = await exportAndShareBackup(payload)
				setStatus(t('backup.fileReady', { fileName: exported.fileName }))
				setPending(null)
				trackEvent(ANALYTICS_EVENTS.backupCreated)
			} catch (err) {
				console.warn('[backup] export failed', err)
				setError(t('backup.createFailed'))
			} finally {
				setBusy(false)
			}
		})()
	}, [
		activeProfile,
		busy,
		notificationSettings,
		profiles,
		salarySettings,
		t,
	])

	const handlePick = useCallback(() => {
		if (busy) {
			return
		}
		setBusy(true)
		setError(null)
		setStatus(null)
		void (async () => {
			try {
				const parsed = await pickAndParseBackup()
				if (parsed == null) {
					return
				}
				if (!parsed.ok) {
					setPending(null)
					// Use the error code, not the Russian domain message.
					setError(t(backupErrorKey(parsed.code)))
					return
				}
				setPending({ backup: parsed.value })
			} catch (err) {
				console.warn('[backup] pick failed', err)
				setPending(null)
				setError(t('backup.error.corrupt'))
			} finally {
				setBusy(false)
			}
		})()
	}, [busy, t])

	const runRestore = useCallback(() => {
		if (!pending || busy) {
			return
		}
		setBusy(true)
		setError(null)
		void (async () => {
			try {
				const result = await applyBackupRestore(pending.backup)
				if (!result.ok) {
					setError(t(backupErrorKey(result.code)))
					return
				}
				await reloadAfterRestore()
				setPending(null)
				setStatus(t('backup.restoredStatus'))
			} catch (err) {
				console.warn('[backup] apply restore failed', err)
				setError(t('backup.error.restore_failed'))
			} finally {
				setBusy(false)
			}
		})()
	}, [busy, pending, reloadAfterRestore, t])

	const handleRestorePress = useCallback(() => {
		if (!pending) {
			return
		}
		Alert.alert(
			t('backup.restoreConfirmTitle'),
			t('backup.restoreConfirmBody'),
			[
				{ text: t('common.cancel'), style: 'cancel' },
				{
					text: t('backup.restore'),
					style: 'destructive',
					onPress: () => {
						runRestore()
					},
				},
			],
		)
	}, [pending, runRestore, t])

	// Preview labels are derived from the payload so they follow the locale.
	let previewLines: {
		createdAt: string
		profileCount: number
		primaryName: string
		salary: string
		notifications: string
	} | null = null
	if (pending) {
		const data = pending.backup.data
		const created = new Date(pending.backup.createdAt)
		previewLines = {
			createdAt: Number.isNaN(created.getTime())
				? pending.backup.createdAt
				: formatDayMonthYear(calendarDateFromDate(created), locale),
			profileCount: data.profiles.length,
			// Profile names are user-authored and shown as stored.
			primaryName:
				data.profiles.find((profile) => profile.isPrimary)?.name ?? '—',
			salary: data.salarySettings?.enabled
				? t('backup.valueConfigured')
				: t('backup.valueNotConfigured'),
			notifications: data.notificationSettings?.enabled
				? t('backup.valueOn')
				: t('backup.valueOff'),
		}
	}

	return (
		<Screen
			includeBottomSafeArea={false}
			contentStyle={styles.content}
			footer={<BannerAdSlot placement="backup" />}
		>
			<Text style={[styles.lead, { color: colors.textSecondary }]}>
				{t('backup.lead')}
			</Text>

			<SurfaceCard style={styles.card}>
				<Text style={[styles.section, { color: colors.textTertiary }]}>
					{t('backup.createSection')}
				</Text>
				<Text style={[styles.body, { color: colors.textSecondary }]}>
					{t('backup.createHelp')}
				</Text>
				<AppButton
					label={busy ? t('common.wait') : t('backup.create')}
					disabled={busy}
					onPress={handleCreate}
				/>
			</SurfaceCard>

			<SurfaceCard style={styles.card}>
				<Text style={[styles.section, { color: colors.textTertiary }]}>
					{t('backup.restoreSection')}
				</Text>
				<Text style={[styles.body, { color: colors.textSecondary }]}>
					{t('backup.restoreHelp')}
				</Text>
				<AppButton
					label={t('backup.restoreFromFile')}
					variant="secondary"
					disabled={busy}
					onPress={handlePick}
				/>
			</SurfaceCard>

			{previewLines ? (
				<SurfaceCard style={styles.card}>
					<Text style={[styles.section, { color: colors.textTertiary }]}>
						{t('backup.previewSection')}
					</Text>
					<Text style={[styles.bodyStrong, { color: colors.textPrimary }]}>
						{t('backup.previewFrom', { date: previewLines.createdAt })}
					</Text>
					<Text style={[styles.body, { color: colors.textSecondary }]}>
						{t('backup.previewProfiles', {
							count: previewLines.profileCount,
						})}
					</Text>
					<Text style={[styles.body, { color: colors.textSecondary }]}>
						{t('backup.previewPrimary', {
							name: previewLines.primaryName,
						})}
					</Text>
					<Text style={[styles.body, { color: colors.textSecondary }]}>
						{t('backup.previewSalary', { value: previewLines.salary })}
					</Text>
					<Text style={[styles.body, { color: colors.textSecondary }]}>
						{t('backup.previewNotifications', {
							value: previewLines.notifications,
						})}
					</Text>
					<Text style={[styles.warn, { color: colors.danger }]}>
						{t('backup.replaceWarning')}
					</Text>
					<AppButton
						label={busy ? t('backup.restoring') : t('backup.restore')}
						disabled={busy}
						onPress={handleRestorePress}
					/>
					<AppButton
						label={t('common.cancel')}
						variant="ghost"
						disabled={busy}
						onPress={() => {
							setPending(null)
						}}
					/>
				</SurfaceCard>
			) : null}

			{error ? (
				<SurfaceCard style={styles.card}>
					<Text style={[styles.body, { color: colors.danger }]}>
						{error}
					</Text>
				</SurfaceCard>
			) : null}

			{status ? (
				<SurfaceCard style={styles.card}>
					<Text style={[styles.body, { color: colors.primary }]}>
						{status}
					</Text>
				</SurfaceCard>
			) : null}

			<View style={styles.bottomSpacer} />
		</Screen>
	)
}

const styles = StyleSheet.create({
	content: {
		paddingBottom: spacing.xxl,
		gap: spacing.sm,
	},
	lead: {
		...typography.body,
		marginBottom: spacing.xs,
	},
	card: {
		gap: spacing.sm,
		marginBottom: spacing.sm,
	},
	section: {
		...typography.label,
	},
	body: {
		...typography.body,
	},
	bodyStrong: {
		...typography.bodyStrong,
	},
	warn: {
		...typography.caption,
	},
	bottomSpacer: {
		height: spacing.xl,
	},
})
