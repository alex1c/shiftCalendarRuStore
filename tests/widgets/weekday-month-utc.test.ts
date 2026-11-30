/**
 * B-07 — widget weekday/month labels use UTC anchors (timezone-isolated).
 */

import { buildWidgetSnapshot } from '@/src/widgets/build-snapshot'
import {
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	emptyOverrideMap,
	requireSchedulePreset,
} from '@/src/domain'

const STAMP = new Date('2026-06-15T12:00:00.000Z')

function snapshotFor (tz: string) {
	const previous = process.env.TZ
	process.env.TZ = tz
	try {
		const profile = buildScheduleProfile({
			name: 'P',
			schedule: createWorkScheduleFromPreset({
				preset: requireSchedulePreset('2-2'),
				startDate: '2026-06-01',
				now: STAMP,
			}),
			overrides: emptyOverrideMap(),
			accent: 'blue',
			isPrimary: true,
		})
		return buildWidgetSnapshot({
			profiles: [profile],
			activeProfileId: profile.id,
			locale: 'en',
			weekStartsOn: 0,
			use24HourClock: true,
		})
	} finally {
		if (previous === undefined) {
			delete process.env.TZ
		} else {
			process.env.TZ = previous
		}
	}
}

describe('B-07 widget UTC label anchors', () => {
	const zones = [
		'UTC',
		'America/Los_Angeles',
		'America/New_York',
		'Europe/Berlin',
		'Asia/Jakarta',
		'Pacific/Kiritimati',
		'Pacific/Pago_Pago',
	]

	it.each(zones)('keeps Sunday-first weekday[0] stable in %s', (tz) => {
		const snap = snapshotFor(tz)
		// English short Sunday under UTC formatting.
		expect(snap.weekdayLabels[0].toLowerCase().startsWith('sun')).toBe(
			true,
		)
		expect(snap.weekdayLabels[6].toLowerCase().startsWith('sat')).toBe(
			true,
		)
	})

	it.each(zones)('keeps January as monthLabels[0] in %s', (tz) => {
		const snap = snapshotFor(tz)
		expect(snap.monthLabels[0].toLowerCase().startsWith('jan')).toBe(true)
		expect(snap.monthLabels[11].toLowerCase().startsWith('dec')).toBe(
			true,
		)
	})

	it('exposes seven weekdays and twelve months', () => {
		const snap = snapshotFor('America/Los_Angeles')
		expect(snap.weekdayLabels).toHaveLength(7)
		expect(snap.monthLabels).toHaveLength(12)
	})
})
