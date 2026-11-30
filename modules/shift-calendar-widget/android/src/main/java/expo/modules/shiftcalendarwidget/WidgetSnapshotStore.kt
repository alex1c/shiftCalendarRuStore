package expo.modules.shiftcalendarwidget

import android.content.Context
import org.json.JSONObject
import java.io.File

/**
 * App-private JSON snapshot written by JS and read by AppWidgetProviders.
 * No salary, analytics, or consent data is stored here.
 */
object WidgetSnapshotStore {
	private const val DIR_NAME = "widget"
	private const val FILE_NAME = "snapshot.json"
	private const val PREFS_NAME = "shift_calendar_widget_prefs"
	private const val KEY_PROFILE_PREFIX = "profile_"
	private const val KEY_GENERATION = "clear_generation"

	fun snapshotFile(context: Context): File {
		val dir = File(context.filesDir, DIR_NAME)
		if (!dir.exists()) {
			dir.mkdirs()
		}
		return File(dir, FILE_NAME)
	}

	fun writeSnapshot(context: Context, json: String) {
		snapshotFile(context).writeText(json, Charsets.UTF_8)
	}

	fun readSnapshot(context: Context): JSONObject? {
		val file = snapshotFile(context)
		if (!file.exists()) {
			return null
		}
		val text = file.readText(Charsets.UTF_8)
		if (text.isBlank()) {
			return null
		}
		return try {
			JSONObject(text)
		} catch (_: Exception) {
			null
		}
	}

	/**
	 * Authoritative cleanup: absent snapshot is idempotent success;
	 * a failed delete of an existing file throws (must not report wipe ok).
	 */
	fun clearSnapshot(context: Context) {
		val file = snapshotFile(context)
		if (file.exists()) {
			val deleted = file.delete()
			if (!deleted && file.exists()) {
				throw java.io.IOException(
					"Failed to delete widget snapshot: ${file.absolutePath}",
				)
			}
		}
		// Also drop any temp sibling left by interrupted writes.
		val dir = file.parentFile
		if (dir != null && dir.isDirectory) {
			dir.listFiles()?.forEach { child ->
				if (child.isFile && child.name.startsWith("snapshot")) {
					if (child.exists() && !child.delete() && child.exists()) {
						throw java.io.IOException(
							"Failed to delete widget temp: ${child.absolutePath}",
						)
					}
				}
			}
		}
		// Keep widget instance prefs cleared so deleted profile ids cannot linger.
		val cleared = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
			.edit()
			.clear()
			.commit()
		if (!cleared) {
			throw java.io.IOException("Failed to clear widget profile preferences")
		}
	}

	fun setWidgetProfile(context: Context, widgetId: Int, profileId: String?) {
		val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
		val editor = prefs.edit()
		val key = KEY_PROFILE_PREFIX + widgetId
		if (profileId.isNullOrBlank()) {
			editor.remove(key)
		} else {
			editor.putString(key, profileId)
		}
		editor.apply()
	}

	fun getWidgetProfile(context: Context, widgetId: Int): String? {
		val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
		return prefs.getString(KEY_PROFILE_PREFIX + widgetId, null)
	}

	fun clearWidgetProfile(context: Context, widgetId: Int) {
		setWidgetProfile(context, widgetId, null)
	}

	fun bumpClearGeneration(context: Context): Long {
		val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
		val next = prefs.getLong(KEY_GENERATION, 0L) + 1L
		prefs.edit().putLong(KEY_GENERATION, next).apply()
		return next
	}

	fun getClearGeneration(context: Context): Long {
		val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
		return prefs.getLong(KEY_GENERATION, 0L)
	}
}
