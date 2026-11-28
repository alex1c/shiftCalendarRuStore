package expo.modules.shiftcalendarwidget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent

/** Compact multi-day upcoming schedule widget. */
class CompactShiftWidgetProvider : AppWidgetProvider() {
	override fun onUpdate(
		context: Context,
		appWidgetManager: AppWidgetManager,
		appWidgetIds: IntArray,
	) {
		for (id in appWidgetIds) {
			appWidgetManager.updateAppWidget(
				id,
				WidgetRenderer.buildViews(context, id, WidgetRenderer.Variant.COMPACT),
			)
		}
	}

	override fun onDeleted(context: Context, appWidgetIds: IntArray) {
		for (id in appWidgetIds) {
			WidgetSnapshotStore.clearWidgetProfile(context, id)
		}
	}

	override fun onReceive(context: Context, intent: Intent) {
		super.onReceive(context, intent)
		when (intent.action) {
			Intent.ACTION_DATE_CHANGED,
			Intent.ACTION_TIMEZONE_CHANGED,
			Intent.ACTION_LOCALE_CHANGED,
			Intent.ACTION_BOOT_COMPLETED,
			-> WidgetRenderer.refreshAll(context)
		}
	}
}
