package expo.modules.shiftcalendarwidget

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.os.Bundle
import android.widget.ArrayAdapter
import android.widget.ListView
import org.json.JSONObject
import java.util.Locale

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
		// Configuration UI follows the snapshot locale, not the system language.
		val ui = contextForSnapshotLocale(this, snapshot)
		val profiles = snapshot?.optJSONArray("profiles")
		val labels = ArrayList<String>()
		val ids = ArrayList<String?>()

		labels.add(ui.getString(R.string.widget_config_active))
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
			// Update only the provider that owns this widget id.
			val variant = WidgetRenderer.resolveVariantForWidgetId(this, manager, widgetId)
			if (variant != null) {
				manager.updateAppWidget(
					widgetId,
					WidgetRenderer.buildViews(this, widgetId, variant, manager),
				)
			}
			val result = Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)
			setResult(RESULT_OK, result)
			finish()
		}
		setContentView(list)
		title = ui.getString(R.string.widget_config_title)
	}

	/**
	 * Load translated widget resources for the app-selected locale stored
	 * in the snapshot. User-authored profile names are taken from JSON
	 * and are not passed through translation.
	 */
	private fun contextForSnapshotLocale(base: Context, snapshot: JSONObject?): Context {
		val tag = snapshot?.optString("locale", "") ?: ""
		if (tag.isBlank()) {
			return base
		}
		val config = Configuration(base.resources.configuration)
		config.setLocale(Locale.forLanguageTag(tag))
		return base.createConfigurationContext(config)
	}
}
