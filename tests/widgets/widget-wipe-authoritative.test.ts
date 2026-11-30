/**
 * B-04 — authoritative widget cleanup through the deletion orchestrator.
 */

import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import {
	endLocalDataWipe,
	getLocalDataClearGeneration,
	resetLocalDataMutationGateForTests,
} from '@/src/privacy/local-data-mutation-gate'
import {
	wipeWidgetSnapshotForDeletion,
	writeWidgetSnapshotIfGenerationCurrent,
} from '@/src/widgets'

const widgetBridge = jest.requireMock('@/modules/shift-calendar-widget') as {
	writeWidgetSnapshot: jest.Mock
	clearWidgetSnapshot: jest.Mock
	requestWidgetUpdateAll: jest.Mock
	__widgetTestState: {
		snapshot: string | null
		clearMode: null | 'throw' | 'fail'
	}
}

describe('B-04 widget deletion orchestrator', () => {
	beforeEach(() => {
		resetLocalDataMutationGateForTests()
		widgetBridge.__widgetTestState.snapshot = '{"version":1,"secrets":true}'
		widgetBridge.__widgetTestState.clearMode = null
		widgetBridge.writeWidgetSnapshot.mockClear()
		widgetBridge.clearWidgetSnapshot.mockClear()
		widgetBridge.requestWidgetUpdateAll.mockClear()
	})

	it('succeeds and clears snapshot on happy path', async () => {
		const result = await clearAllLocalAppData()
		expect(result.ok).toBe(true)
		expect(widgetBridge.__widgetTestState.snapshot).toBeNull()
		expect(widgetBridge.clearWidgetSnapshot).toHaveBeenCalled()
	})

	it('treats already-absent snapshot as success', async () => {
		widgetBridge.__widgetTestState.snapshot = null
		const wipe = await wipeWidgetSnapshotForDeletion()
		expect(wipe.ok).toBe(true)
	})

	it('fails complete deletion when native clear throws', async () => {
		widgetBridge.__widgetTestState.clearMode = 'throw'
		const result = await clearAllLocalAppData()
		expect(result.ok).toBe(false)
		expect(result.error).toMatch(/native_clear/)
		// Gate must be released; clear native failure mode then retry.
		widgetBridge.__widgetTestState.clearMode = null
		const after = await wipeWidgetSnapshotForDeletion()
		expect(after.ok).toBe(true)
	})

	it('fails complete deletion on explicit native cleanup failure', async () => {
		widgetBridge.__widgetTestState.clearMode = 'fail'
		const result = await clearAllLocalAppData()
		expect(result.ok).toBe(false)
		expect(result.error).toBe('native_clear_failed')
	})

	it('rejects delayed snapshot write after failed wipe generation bump', async () => {
		widgetBridge.__widgetTestState.clearMode = 'throw'
		const before = getLocalDataClearGeneration()
		await clearAllLocalAppData()
		const wrote = await writeWidgetSnapshotIfGenerationCurrent(
			'{"stale":true}',
			before,
		)
		expect(wrote).toBe(false)
		endLocalDataWipe()
	})

	it('allows retry then normal mutation after gate release', async () => {
		widgetBridge.__widgetTestState.clearMode = 'throw'
		const first = await clearAllLocalAppData()
		expect(first.ok).toBe(false)
		widgetBridge.__widgetTestState.clearMode = null
		const second = await clearAllLocalAppData()
		expect(second.ok).toBe(true)
		const gen = getLocalDataClearGeneration()
		const wrote = await writeWidgetSnapshotIfGenerationCurrent(
			'{"version":2}',
			gen,
		)
		expect(wrote).toBe(true)
	})
})
