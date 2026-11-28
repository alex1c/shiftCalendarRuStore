package expo.modules.shiftcalendarwidget

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Expo bridge — write/clear snapshot and request RemoteViews refresh.
 * Never initializes ads or analytics SDKs.
 */
class ShiftCalendarWidgetModule : Module() {
	override fun definition() = ModuleDefinition {
		Name("ShiftCalendarWidget")

		AsyncFunction("writeSnapshot") { json: String ->
			val context = appContext.reactContext
				?: throw IllegalStateException("No Android context")
			WidgetSnapshotStore.writeSnapshot(context, json)
			WidgetRenderer.refreshAll(context)
		}

		AsyncFunction("clearSnapshot") {
			val context = appContext.reactContext
				?: throw IllegalStateException("No Android context")
			WidgetSnapshotStore.bumpClearGeneration(context)
			WidgetSnapshotStore.clearSnapshot(context)
			WidgetRenderer.refreshAll(context)
		}

		AsyncFunction("requestUpdateAll") {
			val context = appContext.reactContext
				?: throw IllegalStateException("No Android context")
			WidgetRenderer.refreshAll(context)
		}

		AsyncFunction("setWidgetProfile") { widgetId: Int, profileId: String? ->
			val context = appContext.reactContext
				?: throw IllegalStateException("No Android context")
			WidgetSnapshotStore.setWidgetProfile(context, widgetId, profileId)
			WidgetRenderer.refreshAll(context)
		}

		AsyncFunction("getWidgetProfile") { widgetId: Int ->
			val context = appContext.reactContext
				?: throw IllegalStateException("No Android context")
			WidgetSnapshotStore.getWidgetProfile(context, widgetId)
		}
	}
}
