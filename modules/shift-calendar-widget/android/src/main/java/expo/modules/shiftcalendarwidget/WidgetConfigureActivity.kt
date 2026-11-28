package expo.modules.shiftcalendarwidget

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.Intent
import android.os.Bundle
import android.widget.ArrayAdapter
import android.widget.ListView
import org.json.JSONObject

/**
 * Compact profile picker. Configuration is optional — skipping keeps the
 * active profile from the snapshot.
 */
class WidgetConfigureActivity : Activity() {
	private var widgetId = AppWidgetManager.INVALID_APPWIDGET_ID

	override fun onCreate(savedInstanceState: Bundle?) {
		super.onCreate(savedInstanceState)
		setResult(RESULT_CANCELED)

		widgetId = intent?.extras?.getInt(
			AppWidgetManager.EXTRA_APPWIDGET_ID,
			AppWidgetManager.INVALID_APPWIDGET_ID,
		) ?: AppWidgetManager.INVALID_APPWIDGET_ID

		if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
			finish()
			return
		}

		val snapshot = WidgetSnapshotStore.readSnapshot(this)
		val profiles = snapshot?.optJSONArray("profiles")
		val labels = ArrayList<String>()
		val ids = ArrayList<String?>()

		labels.add(getString(R.string.widget_config_active))
		ids.add(null)

		if (profiles != null) {
			for (i in 0 until profiles.length()) {
				val p: JSONObject = profiles.getJSONObject(i)
				labels.add(p.optString("name", p.optString("id")))
				ids.add(p.optString("id"))
			}
		}

		val list = ListView(this)
		list.adapter = ArrayAdapter(this, android.R.layout.simple_list_item_1, labels)
		list.setOnItemClickListener { _, _, position, _ ->
			WidgetSnapshotStore.setWidgetProfile(this, widgetId, ids[position])
			val manager = AppWidgetManager.getInstance(this)
			// Refresh every variant layout for this id (only one provider owns it).
			manager.updateAppWidget(
				widgetId,
				WidgetRenderer.buildViews(this, widgetId, WidgetRenderer.Variant.SMALL, manager),
			)
			manager.updateAppWidget(
				widgetId,
				WidgetRenderer.buildViews(this, widgetId, WidgetRenderer.Variant.COMPACT, manager),
			)
			manager.updateAppWidget(
				widgetId,
				WidgetRenderer.buildViews(this, widgetId, WidgetRenderer.Variant.MONTHLY, manager),
			)
			val result = Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)
			setResult(RESULT_OK, result)
			finish()
		}
		setContentView(list)
		title = getString(R.string.widget_config_title)
	}
}
