/**
 * Rich schedule-template metadata for international catalog + portable JSON.
 * Persisted schedules still store only presetId + cycle + shiftTypes.
 */

export type ScheduleTemplateCategory =
	| 'popular'
	| 'fixed'
	| 'rotating'
	| 'extended'
	| 'weekly'

export type ScheduleTemplateDefinition = {
	/** Stable locale-independent id (also WorkSchedule.presetId). */
	id: string
	/** Fallback Russian display name (catalogs override via i18n). */
	name: string
	/** Fallback Russian short description. */
	description: string
	cycle: string[]
	category: ScheduleTemplateCategory
	/** Search / discoverability strings (not persisted). */
	aliases: string[]
	/**
	 * UI hint only — employers often change clock times.
	 * Null means “varies; do not imply a fixed paid length”.
	 */
	typicalDurationHours: number | null
	/** True when the id existed before Phase 5.1. */
	legacy?: boolean
	/** Human notes for docs / QA (English). */
	notes?: string
}
