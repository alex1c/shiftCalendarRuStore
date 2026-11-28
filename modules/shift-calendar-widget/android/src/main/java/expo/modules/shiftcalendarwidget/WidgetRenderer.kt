package expo.modules.shiftcalendarwidget

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.res.Configuration
import android.graphics.Color
import android.view.View
import android.widget.RemoteViews
import org.json.JSONObject
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

/**
 * Builds RemoteViews from the on-disk snapshot without starting React Native.
 */
object WidgetRenderer {
	private val ISO: DateTimeFormatter = DateTimeFormatter.ISO_LOCAL_DATE

	enum class Variant { SMALL, COMPACT, MONTHLY }

	fun refreshAll(context: Context) {
		val manager = AppWidgetManager.getInstance(context)
		updateVariant(context, manager, Variant.SMALL, SmallShiftWidgetProvider::class.java)
		updateVariant(context, manager, Variant.COMPACT, CompactShiftWidgetProvider::class.java)
		updateVariant(context, manager, Variant.MONTHLY, MonthlyShiftWidgetProvider::class.java)
	}

	fun updateVariant(
		context: Context,
		manager: AppWidgetManager,
		variant: Variant,
		clazz: Class<*>,
	) {
		val ids = manager.getAppWidgetIds(ComponentName(context, clazz))
		for (id in ids) {
			manager.updateAppWidget(id, buildViews(context, id, variant))
		}
	}

	fun buildViews(context: Context, widgetId: Int, variant: Variant): RemoteViews {
		val snapshot = WidgetSnapshotStore.readSnapshot(context)
		if (snapshot == null) {
			return emptyViews(context, R.string.widget_setup_fallback)
		}

		val today = LocalDate.now()
		val todayIso = today.format(ISO)
		val horizonStart = snapshot.optString("horizonStart", "")
		val horizonEnd = snapshot.optString("horizonEnd", "")
		if (horizonStart.isBlank() || horizonEnd.isBlank() ||
			todayIso < horizonStart || todayIso > horizonEnd
		) {
			val copy = snapshot.optJSONObject("copy")
			val msg = copy?.optString("expired")
				?: context.getString(R.string.widget_expired_fallback)
			return emptyViews(context, msg)
		}

		val profile = resolveProfile(context, widgetId, snapshot)
		if (profile == null) {
			val copy = snapshot.optJSONObject("copy")
			val msg = copy?.optString("profileDeleted")
				?: copy?.optString("setupRequired")
				?: context.getString(R.string.widget_setup_fallback)
			return emptyViews(context, msg)
		}

		val dark = isDark(context)
		return when (variant) {
			Variant.SMALL -> buildSmall(context, widgetId, snapshot, profile, today, dark)
			Variant.COMPACT -> buildCompact(context, widgetId, snapshot, profile, today, dark)
			Variant.MONTHLY -> buildMonthly(context, widgetId, snapshot, profile, today, dark)
		}
	}

	private fun emptyViews(context: Context, messageResOrText: Any): RemoteViews {
		val views = RemoteViews(context.packageName, R.layout.widget_empty)
		val text = when (messageResOrText) {
			is Int -> context.getString(messageResOrText)
			else -> messageResOrText.toString()
		}
		views.setTextViewText(R.id.widget_empty_message, text)
		views.setOnClickPendingIntent(
			R.id.widget_root,
			WidgetDeepLinks.openAppPendingIntent(context, WidgetDeepLinks.PATH_TODAY, 9001),
		)
		return views
	}

	private fun resolveProfile(
		context: Context,
		widgetId: Int,
		snapshot: JSONObject,
	): JSONObject? {
		val profiles = snapshot.optJSONArray("profiles") ?: return null
		if (profiles.length() == 0) {
			return null
		}
		val preferred = WidgetSnapshotStore.getWidgetProfile(context, widgetId)
		val activeId = snapshot.optString("activeProfileId", null)
		val targetId = when {
			!preferred.isNullOrBlank() -> preferred
			!activeId.isNullOrBlank() -> activeId
			else -> profiles.getJSONObject(0).optString("id")
		}
		for (i in 0 until profiles.length()) {
			val p = profiles.getJSONObject(i)
			if (p.optString("id") == targetId) {
				return p
			}
		}
		// Explicit profile deleted — fall back to active, then first.
		if (!preferred.isNullOrBlank()) {
			for (i in 0 until profiles.length()) {
				val p = profiles.getJSONObject(i)
				if (p.optString("id") == activeId) {
					return p
				}
			}
			return profiles.getJSONObject(0)
		}
		return null
	}

	private fun dayMap(profile: JSONObject): JSONObject {
		return profile.optJSONObject("days") ?: JSONObject()
	}

	private fun dayAt(days: JSONObject, iso: String): JSONObject? {
		return if (days.has(iso)) days.getJSONObject(iso) else null
	}

	private fun formatHours(
		day: JSONObject?,
		use24: Boolean,
	): String {
		if (day == null) return ""
		val start = day.optString("startTime", null) ?: return ""
		val end = day.optString("endTime", null) ?: return ""
		if (day.optBoolean("is24h", false)) {
			return "$start–$end"
		}
		return if (use24) {
			"$start–$end"
		} else {
			"${to12(start)}–${to12(end)}"
		}
	}

	private fun to12(hhmm: String): String {
		val parts = hhmm.split(":")
		if (parts.size < 2) return hhmm
		val h = parts[0].toIntOrNull() ?: return hhmm
		val m = parts[1]
		val am = h < 12
		val h12 = when {
			h == 0 -> 12
			h > 12 -> h - 12
			else -> h
		}
		return "$h12:$m ${if (am) "AM" else "PM"}"
	}

	private fun colorOf(day: JSONObject?, dark: Boolean, bg: Boolean): Int {
		if (day == null) return Color.TRANSPARENT
		val key = when {
			dark && bg -> "colorBgDark"
			dark && !bg -> "colorFgDark"
			!dark && bg -> "colorBgLight"
			else -> "colorFgLight"
		}
		return try {
			Color.parseColor(day.optString(key, "#888888"))
		} catch (_: Exception) {
			Color.GRAY
		}
	}

	private fun isDark(context: Context): Boolean {
		val mode = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
		return mode == Configuration.UI_MODE_NIGHT_YES
	}

	private fun buildSmall(
		context: Context,
		widgetId: Int,
		snapshot: JSONObject,
		profile: JSONObject,
		today: LocalDate,
		dark: Boolean,
	): RemoteViews {
		val views = RemoteViews(context.packageName, R.layout.widget_small)
		val days = dayMap(profile)
		val todayIso = today.format(ISO)
		val tomorrowIso = today.plusDays(1).format(ISO)
		val todayDay = dayAt(days, todayIso)
		val tomorrowDay = dayAt(days, tomorrowIso)
		val copy = snapshot.optJSONObject("copy")
		val use24 = snapshot.optBoolean("use24HourClock", true)

		val localeTag = snapshot.optString("locale", Locale.getDefault().toLanguageTag())
		val locale = Locale.forLanguageTag(localeTag)
		val dateLabel = today.format(
			DateTimeFormatter.ofPattern("EEE d MMM", locale),
		)

		views.setTextViewText(R.id.widget_date, dateLabel)
		views.setTextViewText(
			R.id.widget_shift_name,
			todayDay?.optString("label") ?: "—",
		)
		views.setTextViewText(R.id.widget_hours, formatHours(todayDay, use24))
		val tomorrowPrefix = copy?.optString("tomorrow") ?: "Tomorrow"
		val tomorrowLabel = tomorrowDay?.optString("label") ?: "—"
		views.setTextViewText(R.id.widget_tomorrow, "$tomorrowPrefix: $tomorrowLabel")

		if (todayDay != null) {
			views.setInt(R.id.widget_root, "setBackgroundColor", colorOf(todayDay, dark, true))
			views.setTextColor(R.id.widget_shift_name, colorOf(todayDay, dark, false))
		}

		views.setOnClickPendingIntent(
			R.id.widget_root,
			WidgetDeepLinks.openAppPendingIntent(
				context,
				WidgetDeepLinks.PATH_TODAY,
				1000 + widgetId,
			),
		)
		return views
	}

	private fun buildCompact(
		context: Context,
		widgetId: Int,
		snapshot: JSONObject,
		profile: JSONObject,
		today: LocalDate,
		dark: Boolean,
	): RemoteViews {
		val views = RemoteViews(context.packageName, R.layout.widget_compact)
		val days = dayMap(profile)
		val copy = snapshot.optJSONObject("copy")
		val use24 = snapshot.optBoolean("use24HourClock", true)
		val todayIso = today.format(ISO)
		val todayDay = dayAt(days, todayIso)

		views.setTextViewText(R.id.widget_profile, profile.optString("name", ""))
		val currentLabel = todayDay?.optString("label") ?: "—"
		val hours = formatHours(todayDay, use24)
		views.setTextViewText(
			R.id.widget_current,
			if (hours.isBlank()) currentLabel else "$currentLabel · $hours",
		)

		val dayIds = intArrayOf(
			R.id.widget_day_0, R.id.widget_day_1, R.id.widget_day_2,
			R.id.widget_day_3, R.id.widget_day_4, R.id.widget_day_5, R.id.widget_day_6,
		)
		val localeTag = snapshot.optString("locale", Locale.getDefault().toLanguageTag())
		val locale = Locale.forLanguageTag(localeTag)
		val shortFmt = DateTimeFormatter.ofPattern("EEE d", locale)

		for (i in dayIds.indices) {
			val date = today.plusDays(i.toLong())
			val iso = date.format(ISO)
			val day = dayAt(days, iso)
			val line = "${date.format(shortFmt)} · ${day?.optString("shortLabel") ?: day?.optString("label") ?: "—"}"
			views.setTextViewText(dayIds[i], line)
			views.setViewVisibility(dayIds[i], View.VISIBLE)
			if (day != null) {
				views.setTextColor(dayIds[i], colorOf(day, dark, false))
			}
		}

		views.setOnClickPendingIntent(
			R.id.widget_root,
			WidgetDeepLinks.openAppPendingIntent(
				context,
				WidgetDeepLinks.PATH_CALENDAR,
				2000 + widgetId,
			),
		)
		return views
	}

	private fun buildMonthly(
		context: Context,
		widgetId: Int,
		snapshot: JSONObject,
		profile: JSONObject,
		today: LocalDate,
		dark: Boolean,
	): RemoteViews {
		val views = RemoteViews(context.packageName, R.layout.widget_monthly)
		val days = dayMap(profile)
		val weekStartsOn = snapshot.optInt("weekStartsOn", 1)
		val monthLabels = snapshot.optJSONArray("monthLabels")
		val weekdayLabels = snapshot.optJSONArray("weekdayLabels")
		val monthName = monthLabels?.optString(today.monthValue - 1)
			?: today.month.name.lowercase().replaceFirstChar { it.titlecase() }
		views.setTextViewText(R.id.widget_month_title, "$monthName ${today.year}")

		val todayDay = dayAt(days, today.format(ISO))
		val summary = todayDay?.optString("label") ?: ""
		views.setTextViewText(R.id.widget_month_summary, summary)

		val wdIds = intArrayOf(
			R.id.widget_wd_0, R.id.widget_wd_1, R.id.widget_wd_2, R.id.widget_wd_3,
			R.id.widget_wd_4, R.id.widget_wd_5, R.id.widget_wd_6,
		)
		for (i in 0..6) {
			val labelIndex = if (weekStartsOn == 1) {
				(i + 1) % 7
			} else {
				i
			}
			val label = weekdayLabels?.optString(labelIndex) ?: ""
			views.setTextViewText(wdIds[i], label)
		}

		val grid = buildMonthGrid(today.year, today.monthValue, weekStartsOn)
		val cellIds = IntArray(42) { idx ->
			context.resources.getIdentifier("cell_$idx", "id", context.packageName)
		}

		for (i in 0 until 42) {
			val cell = grid[i]
			val id = cellIds[i]
			if (id == 0) continue
			val day = dayAt(days, cell.iso)
			val short = day?.optString("shortLabel") ?: ""
			val text = if (cell.inMonth) {
				if (short.isBlank()) "${cell.day}" else "${cell.day}\n$short"
			} else {
				""
			}
			views.setTextViewText(id, text)
			if (!cell.inMonth) {
				views.setTextViewText(id, "")
				continue
			}
			if (day != null) {
				views.setInt(id, "setBackgroundColor", colorOf(day, dark, true))
				views.setTextColor(id, colorOf(day, dark, false))
			}
			if (cell.iso == today.format(ISO)) {
				views.setTextColor(id, context.getColor(R.color.widget_today_ring))
			}
		}

		views.setOnClickPendingIntent(
			R.id.widget_root,
			WidgetDeepLinks.openAppPendingIntent(
				context,
				WidgetDeepLinks.PATH_CALENDAR,
				3000 + widgetId,
			),
		)
		return views
	}

	private data class GridCell(val iso: String, val day: Int, val inMonth: Boolean)

	/**
	 * Six-week grid matching the JS `buildMonthGrid` civil-date algorithm.
	 */
	private fun buildMonthGrid(year: Int, month: Int, weekStartsOn: Int): List<GridCell> {
		val first = LocalDate.of(year, month, 1)
		val jsDow = first.dayOfWeek.value % 7 // Sunday=0 … Saturday=6
		val leading = if (weekStartsOn == 1) {
			(jsDow + 6) % 7 // Monday-first
		} else {
			jsDow
		}
		val start = first.minusDays(leading.toLong())
		val daysInMonth = first.lengthOfMonth()
		val cells = ArrayList<GridCell>(42)
		for (i in 0 until 42) {
			val date = start.plusDays(i.toLong())
			val inMonth = i >= leading && i < leading + daysInMonth
			cells.add(GridCell(date.format(ISO), date.dayOfMonth, inMonth))
		}
		return cells
	}
}
