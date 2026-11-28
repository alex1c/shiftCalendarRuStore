/**
 * Built-in schedule presets offered on first launch and when editing.
 * Catalog definitions live in schedule-templates; this module is the
 * SchedulePreset bridge used across the app.
 */

import type { SchedulePreset } from '@/src/types'
import { SCHEDULE_TEMPLATE_DEFINITIONS } from './schedule-templates/catalog'

export const CUSTOM_PRESET_ID = 'custom'

export const SCHEDULE_PRESETS: SchedulePreset[] = SCHEDULE_TEMPLATE_DEFINITIONS.map(
	(template) => ({
		id: template.id,
		name: template.name,
		description: template.description,
		cycle: [...template.cycle],
		category: template.category,
		aliases: [...template.aliases],
		typicalDurationHours: template.typicalDurationHours,
	}),
)

const PRESET_BY_ID = new Map(
	SCHEDULE_PRESETS.map((preset) => [preset.id, preset]),
)

export function getSchedulePreset (id: string): SchedulePreset | undefined {
	return PRESET_BY_ID.get(id)
}

export function requireSchedulePreset (id: string): SchedulePreset {
	const preset = getSchedulePreset(id)
	if (!preset) {
		throw new Error(`Unknown schedule preset: ${id}`)
	}
	return preset
}

/**
 * Case-insensitive match against id, name, and aliases for the picker search.
 */
export function filterSchedulePresets (
	query: string,
	presets: readonly SchedulePreset[] = SCHEDULE_PRESETS,
): SchedulePreset[] {
	const needle = query.trim().toLowerCase()
	if (!needle) {
		return [...presets]
	}
	return presets.filter((preset) => {
		if (preset.id.toLowerCase().includes(needle)) {
			return true
		}
		if (preset.name.toLowerCase().includes(needle)) {
			return true
		}
		if (preset.description.toLowerCase().includes(needle)) {
			return true
		}
		return (preset.aliases ?? []).some((alias) =>
			alias.toLowerCase().includes(needle),
		)
	})
}
