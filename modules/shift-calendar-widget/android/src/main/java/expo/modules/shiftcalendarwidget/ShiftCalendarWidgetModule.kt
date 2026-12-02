package expo.modules.shiftcalendarwidget

import android.app.LocaleManager
import android.os.Build
import android.os.LocaleList
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONObject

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
			// Picker labels and resource fallbacks follow the in-app locale,
			// even when it differs from the Android system language.
			// LocaleManager persists this across process death and reboot.
			applyApplicationLocale(context, json)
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

	/**
	 * Android 13+ per-app locales drive widget-picker resource strings.
	 * Older APIs still render on-widget copy from the snapshot JSON.
	 * Never starts ads or analytics.
	 */
	private fun applyApplicationLocale(context: android.content.Context, json: String) {
		if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
			return
		}
		val tag = try {
			JSONObject(json).optString("locale", "")
		} catch (_: Exception) {
			return
		}
		if (tag.isBlank()) {
			return
		}
		val locales = LocaleList.forLanguageTags(tag)
		val manager = context.getSystemService(LocaleManager::class.java) ?: return
		if (manager.applicationLocales != locales) {
			manager.applicationLocales = locales
		}
	}
}
