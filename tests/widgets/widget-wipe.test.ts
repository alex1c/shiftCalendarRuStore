/**
 * Widget snapshot wipe coordination with the local-data mutation gate.
 */

import {
	beginLocalDataWipe,
	endLocalDataWipe,
	getLocalDataClearGeneration,
	resetLocalDataMutationGateForTests,
} from '@/src/privacy/local-data-mutation-gate'
import { clearAllLocalAppData } from '@/src/privacy/clear-local-data'
import {
	writeWidgetSnapshotIfGenerationCurrent,
} from '@/src/widgets'

const widgetBridge = jest.requireMock('@/modules/shift-calendar-widget') as {
	writeWidgetSnapshot: jest.Mock
	clearWidgetSnapshot: jest.Mock
	requestWidgetUpdateAll: jest.Mock
	__widgetTestState: { snapshot: string | null }
}

describe('widget snapshot wipe coordination', () => {
	beforeEach(() => {
		resetLocalDataMutationGateForTests()
		widgetBridge.__widgetTestState.snapshot = '{"version":1}'
		widgetBridge.writeWidgetSnapshot.mockClear()
		widgetBridge.clearWidgetSnapshot.mockClear()
		widgetBridge.requestWidgetUpdateAll.mockClear()
	})

	it('clears the native snapshot during complete local deletion', async () => {
		const result = await clearAllLocalAppData()
		expect(result.ok).toBe(true)
		expect(widgetBridge.clearWidgetSnapshot).toHaveBeenCalled()
		expect(widgetBridge.requestWidgetUpdateAll).toHaveBeenCalled()
	})

	it('rejects delayed snapshot writes after wipe generation bump', async () => {
		const staleGeneration = getLocalDataClearGeneration()
		await beginLocalDataWipe()
		endLocalDataWipe()

		const wrote = await writeWidgetSnapshotIfGenerationCurrent(
			'{"version":1,"stale":true}',
			staleGeneration,
		)
		expect(wrote).toBe(false)
	})

	it('blocks snapshot writes while wipe is in progress', async () => {
		const generation = getLocalDataClearGeneration()
		await beginLocalDataWipe()
		const wrote = await writeWidgetSnapshotIfGenerationCurrent(
			'{"version":1,"during":true}',
			generation,
		)
		expect(wrote).toBe(false)
		endLocalDataWipe()
	})
})
