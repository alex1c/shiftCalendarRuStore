/** Fixtures persist through the real repository; production acquisition is never mocked. */
import { buildScheduleProfile, createWorkScheduleFromPreset, requireSchedulePreset } from '@/src/domain'
import type { ScheduleProfile } from '@/src/domain/profiles'
import { saveProfiles, saveActiveProfileId } from '@/src/storage'
import { acquireExportSourceContext } from '@/src/export/export-source-context'

export async function seedExportSource (primary?: ScheduleProfile, secondary?: ScheduleProfile | null) {
	const profile = primary ?? buildScheduleProfile({ name: '�', isPrimary: true, accent: 'blue', schedule: createWorkScheduleFromPreset({ preset: requireSchedulePreset('2-2'), startDate: '2026-11-01' }) })
	await saveProfiles(secondary ? [profile, secondary] : [profile])
	await saveActiveProfileId(profile.id)
	return acquireExportSourceContext({ primaryProfileId: profile.id, ...(secondary ? { secondaryProfileId: secondary.id } : {}) })
}
