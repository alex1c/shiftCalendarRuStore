import { seedExportSource } from '@/tests/export/source-fixture'
/**
 * PDF + notification localization overlays preserve structure.
 */

import {
	buildMonthExportModel,
	buildNotificationPlan,
	defaultNotificationSettings,
	buildScheduleProfile,
} from '@/src/domain'
import { DEFAULT_SHIFT_TYPES } from '@/src/domain/shift-types'
import { localizeCalendarExportModel } from '@/src/i18n/localize-pdf'
import { localizeNotificationPlanSafe } from '@/src/i18n/localize-notifications'

describe('PDF localization', () => {
	it('localizes titles while keeping profile names', async () => {
		const schedule = {
			id: 's1',
			presetId: '2-2',
			name: '2/2',
			cycle: ['day', 'day', 'off', 'off'],
			startDate: '2026-11-01',
			shiftTypes: DEFAULT_SHIFT_TYPES,
			createdAt: '2026-01-01T00:00:00.000Z',
			updatedAt: '2026-01-01T00:00:00.000Z',
		}
		const profile = buildScheduleProfile({
			name: 'Alex',
			schedule: schedule as never,
			accent: 'blue',
			isPrimary: true,
		})
		const model = buildMonthExportModel({
			year: 2026,
			month: 11,
			source: await seedExportSource(profile)
		})
		const en = localizeCalendarExportModel(model, 'en')
		expect(en.primaryName).toBe('Alex')
		expect(en.appTitle.toLowerCase()).toContain('shift')
		expect(en.weekdayLabels).toHaveLength(7)
	})
})

describe('notification localization', () => {
	it('preserves keys while rewriting titles', () => {
		const schedule = {
			id: 's1',
			presetId: '2-2',
			name: '2/2',
			cycle: ['day', 'day', 'off', 'off'],
			startDate: '2026-11-27',
			shiftTypes: DEFAULT_SHIFT_TYPES,
			createdAt: '2026-01-01T00:00:00.000Z',
			updatedAt: '2026-01-01T00:00:00.000Z',
		}
		const profile = buildScheduleProfile({
			name: 'Primary',
			schedule: schedule as never,
			accent: 'blue',
			isPrimary: true,
		})
		const settings = {
			...defaultNotificationSettings(new Date('2026-11-27T08:00:00')),
			enabled: true,
		}
		const plan = buildNotificationPlan({
			profiles: [profile],
			settings,
			now: new Date('2026-11-27T08:00:00'),
		})
		const localized = localizeNotificationPlanSafe(plan, 'en')
		expect(localized.map((i) => i.key)).toEqual(plan.map((i) => i.key))
		for (const item of localized) {
			expect(item.title.length).toBeGreaterThan(0)
			expect(item.body.length).toBeGreaterThan(0)
		}
	})
})
