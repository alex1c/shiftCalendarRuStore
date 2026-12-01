/**
 * Wipe epoch aborts in-flight ICS generation.
 */

import {
	beginLocalDataWipe,
	endLocalDataWipe,
} from '@/src/privacy/local-data-mutation-gate'
import {
	acquireExportSourceContext,
	createCalendarIcs,
} from '@/src/export'
import {
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	emptyOverrideMap,
	monthDateRange,
	requireSchedulePreset,
} from '@/src/domain'

describe('ICS wipe abort', () => {
	it('throws EXPORT_ABORTED_WIPE while wipe is active', async () => {
		const profile = buildScheduleProfile({
			name: 'A',
			schedule: createWorkScheduleFromPreset({
				preset: requireSchedulePreset('2-2'),
				startDate: '2026-11-01',
			}),
			overrides: emptyOverrideMap(),
			accent: 'blue',
			isPrimary: true,
		})
		const source = acquireExportSourceContext()
		await beginLocalDataWipe()
		try {
			await expect(
				createCalendarIcs({
					schedule: profile.schedule,
					overrides: profile.overrides,
					range: monthDateRange(2026, 11),
					profileId: profile.id,
					calendarName: 'A',
					formatSummary: (day) => day.shift.shortName,
					source,
				}),
			).rejects.toThrow('EXPORT_ABORTED_WIPE')
		} finally {
			endLocalDataWipe()
		}
	})
})
