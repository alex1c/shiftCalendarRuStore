import AsyncStorage from '@react-native-async-storage/async-storage'
import { captureRef } from 'react-native-view-shot'
import * as Sharing from 'expo-sharing'
import { buildMonthExportModel, buildScheduleProfile, createWorkScheduleFromPreset, requireSchedulePreset } from '@/src/domain'
import { acquireExportSourceContext, captureCalendarPng, shareCalendarPng, createCalendarPdf, createCalendarIcs, runShareExportWithInterstitial } from '@/src/export'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import { resetLocalDataMutationGateForTests, beginLocalDataWipe, endLocalDataWipe } from '@/src/privacy/local-data-mutation-gate'
import { saveProfiles } from '@/src/storage'
import { seedExportSource } from './source-fixture'
import * as Print from 'expo-print'
import { File } from 'expo-file-system'
import { STORAGE_KEYS } from '@/src/storage/keys'

const fsState = jest.requireMock('expo-file-system') as {
	__resetFsStore: () => void
	__fsStore: Map<string, { kind: string }>
}

function expectNoExternalEffects () {
	expect(captureRef).not.toHaveBeenCalled()
	expect(Print.printToFileAsync).not.toHaveBeenCalled()
	expect(Sharing.shareAsync).not.toHaveBeenCalled()
	expect([...fsState.__fsStore.values()].filter(entry => entry.kind === 'file')).toHaveLength(0)
}

function profile () {
	return buildScheduleProfile({ name: 'PRE-WIPE PRIVATE PROFILE', isPrimary: true, accent: 'blue', schedule: createWorkScheduleFromPreset({ preset: requireSchedulePreset('2-2'), startDate: '2026-11-01' }) })
}

beforeEach(async () => {
	resetLocalDataMutationGateForTests()
	await AsyncStorage.clear()
	fsState.__resetFsStore()
	jest.clearAllMocks()
	jest.mocked(Sharing.isAvailableAsync).mockResolvedValue(true)
})

it.each([false, true])('B/C: snapshot and cloned preview stay stale (comparison=%s)', async comparison => {
	const primary = profile()
	const peer = { ...profile(), id: 'peer', name: 'Peer', isPrimary: false }
	const source = await seedExportSource(primary, comparison ? peer : null)
	const model = buildMonthExportModel({ year: 2026, month: 11, source })
	expect((await clearAllLocalAppData()).ok).toBe(true)
	const fresh = await seedExportSource({ ...profile(), id: 'new', name: 'NEW' })
	expect(() => buildMonthExportModel({ year: 2026, month: 11, source })).toThrow('EXPORT_ABORTED_WIPE')
	await expect(captureCalendarPng({} as never, { ...model })).rejects.toThrow('EXPORT_ABORTED_WIPE')
	await expect(captureCalendarPng({} as never, { ...model, source: fresh, sourceEpoch: fresh.sourceEpoch })).rejects.toThrow('EXPORT_SOURCE_PROVENANCE_REQUIRED')
	expect(() => buildMonthExportModel({ year: 2026, month: 11, source: fresh, primary } as never)).toThrow('EXPORT_SOURCE_PROVENANCE_REQUIRED')
	expect(() => buildMonthExportModel({ year: 2026, month: 11, source: { ...fresh } })).toThrow('EXPORT_SOURCE_PROVENANCE_REQUIRED')
	expect(captureRef).not.toHaveBeenCalled()
	expect(Sharing.shareAsync).not.toHaveBeenCalled()
	expectNoExternalEffects()
})

it('D: missing or forged provenance cannot start generation', async () => {
	await expect(createCalendarPdf({ year: 2026, month: 11 } as never)).rejects.toThrow('EXPORT_SOURCE_PROVENANCE_REQUIRED')
	await expect(createCalendarIcs({} as never)).rejects.toThrow('EXPORT_SOURCE_PROVENANCE_REQUIRED')
	expect(() => buildMonthExportModel({ year: 2026, month: 11, source: { sourceEpoch: 0, primary: profile() } } as never)).toThrow('EXPORT_SOURCE_PROVENANCE_REQUIRED')
	expect(Print.printToFileAsync).not.toHaveBeenCalled()
	expect(captureRef).not.toHaveBeenCalled()
	expectNoExternalEffects()
})

it('E: acquisition during wipe rejects', async () => {
	await saveProfiles([profile()])
	await beginLocalDataWipe()
	try { await expect(acquireExportSourceContext()).rejects.toThrow('EXPORT_ABORTED_WIPE') }
	finally { endLocalDataWipe() }
})

it('F: old provider IDs cannot acquire deleted data before onboarding', async () => {
	const retained = profile()
	await saveProfiles([retained])
	expect((await clearAllLocalAppData()).ok).toBe(true)
	await expect(acquireExportSourceContext({ primaryProfileId: retained.id })).rejects.toThrow('EXPORT_SOURCE_UNAVAILABLE')
	await expect(acquireExportSourceContext({ primaryProfileId: retained } as never)).rejects.toThrow('EXPORT_SOURCE_PROVENANCE_REQUIRED')
	expect(captureRef).not.toHaveBeenCalled()
})

it('G: fresh post-reset data exports all formats with one ad opportunity', async () => {
	await clearAllLocalAppData()
	const source = await seedExportSource({ ...profile(), name: 'POST-RESET' })
	const model = buildMonthExportModel({ year: 2026, month: 11, source })
	const png = await captureCalendarPng({} as never, model)
	const pdf = await createCalendarPdf({ year: 2026, month: 11, source })
	const ics = await createCalendarIcs({ source, range: { startDate: '2026-11-01', endDate: '2026-11-02' }, formatSummary: day => day.shift.name })
	for (const created of [png, pdf, ics]) expect(new File(created.uri).exists).toBe(true)
	expect(pdf.model.primaryName).toBe('POST-RESET')
	const requestInterstitial = jest.fn(() => true)
	const result = await runShareExportWithInterstitial({ setShareSheet: jest.fn(), requestInterstitial }, () => shareCalendarPng(png.uri, 'Share', png.exportEpoch), png.exportEpoch)
	expect(result.shared).toBe(true)
	await new Promise(resolve => setTimeout(resolve, 450))
	expect(Sharing.shareAsync).toHaveBeenCalledTimes(1)
	expect(requestInterstitial).toHaveBeenCalledTimes(1)
})

it('H: delayed callbacks stay stale after successive wipes and onboarding', async () => {
	const source = await seedExportSource()
	const model = buildMonthExportModel({ year: 2026, month: 11, source })
	const requestInterstitial = jest.fn(() => true)
	const callback = () => runShareExportWithInterstitial({ setShareSheet: jest.fn(), requestInterstitial }, async () => {
		const created = await captureCalendarPng({} as never, model)
		await shareCalendarPng(created.uri, 'Share', created.exportEpoch)
	}, source.sourceEpoch)
	await clearAllLocalAppData()
	await clearAllLocalAppData()
	await seedExportSource({ ...profile(), id: 'new' })
	expect((await callback()).shared).toBe(false)
	await new Promise(resolve => setTimeout(resolve, 450))
	expect(captureRef).not.toHaveBeenCalled()
	expect(Sharing.shareAsync).not.toHaveBeenCalled()
	expect(requestInterstitial).not.toHaveBeenCalled()
})

it('A: retained profile plus a freshly acquired context cannot capture or share after wipe', async () => {
	const retained = profile()
	await saveProfiles([retained])
	expect((await clearAllLocalAppData()).ok).toBe(true)
	const attempt = async () => {
		const source = await acquireExportSourceContext()
		// Reproduce the old public API attack, including bypassing TS at a JS boundary.
		const model = buildMonthExportModel({ year: 2026, month: 11, primary: retained, sourceEpoch: source.sourceEpoch } as never)
		const created = await captureCalendarPng({} as never, model)
		await shareCalendarPng(created.uri, 'Share', created.exportEpoch)
	}
	await expect(attempt()).rejects.toThrow(/EXPORT_/)
	expect(captureRef).not.toHaveBeenCalled()
	expect(Sharing.shareAsync).not.toHaveBeenCalled()
	expectNoExternalEffects()
})

it('I: an in-flight authoritative read drains and cannot publish across deletion', async () => {
	const retained = profile()
	await saveProfiles([retained])
	let release!: () => void
	let entered!: () => void
	const started = new Promise<void>(resolve => { entered = resolve })
	const barrier = new Promise<void>(resolve => { release = resolve })
	const original = jest.mocked(AsyncStorage.getItem).getMockImplementation()!
	const reader = jest.spyOn(AsyncStorage, 'getItem').mockImplementation(async key => {
		const raw = await original(key)
		if (key === STORAGE_KEYS.profiles) { entered(); await barrier }
		return raw
	})
	try {
		const acquiring = acquireExportSourceContext({ primaryProfileId: retained.id })
		const outcome = acquiring.then(() => 'unexpected source', error => error.message)
		await started
		let finished = false
		const deleting = clearAllLocalAppData().then(result => { finished = true; return result })
		await Promise.resolve()
		expect(finished).toBe(false)
		await expect(acquireExportSourceContext()).rejects.toThrow('EXPORT_ABORTED_WIPE')
		release()
		expect(await outcome).toBe('EXPORT_ABORTED_WIPE')
		expect((await deleting).ok).toBe(true)
	} finally { release(); reader.mockRestore() }
	await expect(acquireExportSourceContext({ primaryProfileId: retained.id })).rejects.toThrow('EXPORT_SOURCE_UNAVAILABLE')
	expectNoExternalEffects()
})
