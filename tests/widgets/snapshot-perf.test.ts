/**
 * Snapshot horizon performance — size and generation time for −45…+400.
 */

import {
	buildScheduleProfile,
	createWorkScheduleFromPreset,
	emptyOverrideMap,
	requireSchedulePreset,
} from '@/src/domain'
import {
	buildWidgetSnapshot,
	serializeWidgetSnapshot,
} from '@/src/widgets'

describe('expanded widget snapshot performance', () => {
	function makeProfiles (count: number) {
		const presets = ['2-2', 'panama-223', '24-48'] as const
		return Array.from({ length: count }, (_, index) => {
			const schedule = createWorkScheduleFromPreset({
				preset: requireSchedulePreset(presets[index % presets.length]),
				startDate: '2026-01-01',
			})
			return buildScheduleProfile({
				name: `P${index}`,
				schedule,
				overrides: emptyOverrideMap(),
				accent: 'blue',
				isPrimary: index === 0,
			})
		})
	}

	it('keeps single-profile JSON under 1.5 MiB and builds under 2s', () => {
		const profiles = makeProfiles(1)
		const started = Date.now()
		const snap = buildWidgetSnapshot({
			profiles,
			activeProfileId: profiles[0].id,
			locale: 'ru',
			weekStartsOn: 1,
			use24HourClock: true,
			anchorDate: '2026-11-28',
		})
		const elapsed = Date.now() - started
		const json = serializeWidgetSnapshot(snap)
		const bytes = Buffer.byteLength(json, 'utf8')
		expect(Object.keys(snap.profiles[0].days).length).toBe(446)
		expect(bytes).toBeLessThan(1.5 * 1024 * 1024)
		expect(elapsed).toBeLessThan(2000)
		// Surface measurements for the phase report.
		console.log(
			`[widget-snapshot-perf] profiles=1 bytes=${bytes} ms=${elapsed}`,
		)
	})

	it('keeps three-profile JSON under 4 MiB and builds under 5s', () => {
		const profiles = makeProfiles(3)
		const started = Date.now()
		const snap = buildWidgetSnapshot({
			profiles,
			activeProfileId: profiles[0].id,
			locale: 'en',
			weekStartsOn: 1,
			use24HourClock: true,
			anchorDate: '2026-11-28',
		})
		const elapsed = Date.now() - started
		const json = serializeWidgetSnapshot(snap)
		const bytes = Buffer.byteLength(json, 'utf8')
		expect(bytes).toBeLessThan(4 * 1024 * 1024)
		expect(elapsed).toBeLessThan(5000)
		console.log(
			`[widget-snapshot-perf] profiles=3 bytes=${bytes} ms=${elapsed}`,
		)
	})
})
