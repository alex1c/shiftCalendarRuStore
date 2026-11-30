package expo.modules.shiftcalendarwidget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.graphics.Color
import android.os.Bundle
import android.util.TypedValue
import android.view.View
import android.widget.RemoteViews
import org.json.JSONObject
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

/**
 * Builds RemoteViews from the on-disk snapshot without starting React Native.
 *
 * Visual rules (Phase 5.2.1):
 * - Neutral cream/dark surfaces — never paint the whole widget with a shift color.
 * - Soft shift chips with snapshot-supplied high-contrast foregrounds.
 * - Explicit primary/secondary ink for structural text.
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
			manager.updateAppWidget(id, buildViews(context, id, variant, manager))
		}
	}

	/**
	 * Resolve which layout variant owns [widgetId].
	 * Returns null for missing / invalid ids so configuration is a no-op.
	 */
	fun resolveVariantForWidgetId(
		context: Context,
		manager: AppWidgetManager,
		widgetId: Int,
	): Variant? {
		if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
			return null
		}
		val info = try {
			manager.getAppWidgetInfo(widgetId)
		} catch (_: RuntimeException) {
			null
		} ?: return null
		val className = info.provider?.className ?: return null
		return when {
			className.endsWith("SmallShiftWidgetProvider") -> Variant.SMALL
			className.endsWith("CompactShiftWidgetProvider") -> Variant.COMPACT
			className.endsWith("MonthlyShiftWidgetProvider") -> Variant.MONTHLY
			else -> null
		}
	}

	fun buildViews(
		context: Context,
		widgetId: Int,
		variant: Variant,
		manager: AppWidgetManager? = null,
	): RemoteViews {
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

		/*
		 * Home-screen widgets always use the light neutral chrome + light chips.
		 * System dark mode often yields muddy brown fills and weak secondary ink
		 * against busy wallpapers; light surfaces keep WCAG contrast predictable.
		 */
		val dark = false
		val options = manager?.getAppWidgetOptions(widgetId)
		return when (variant) {
			Variant.SMALL -> buildSmall(context, widgetId, snapshot, profile, today, dark)
			Variant.COMPACT -> buildCompact(context, widgetId, snapshot, profile, today, dark, options)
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
		views.setTextColor(R.id.widget_empty_message, context.getColor(R.color.widget_text_secondary_light))
		views.setOnClickPendingIntent(
			R.id.widget_root,
			WidgetDeepLinks.openAppPendingIntent(context, WidgetDeepLinks.PATH_TODAY, 9001),
		)
		return views
	}

	private fun inkPrimary(context: Context, dark: Boolean): Int {
		return context.getColor(
			if (dark) R.color.widget_text_primary_dark else R.color.widget_text_primary_light,
		)
	}

	private fun inkSecondary(context: Context, dark: Boolean): Int {
		return context.getColor(
			if (dark) R.color.widget_text_secondary_dark else R.color.widget_text_secondary_light,
		)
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

	private fun formatHours(day: JSONObject?, use24: Boolean): String {
		if (day == null) return "—"
		if (!day.optBoolean("isWork", false)) return "—"
		val start = day.optString("startTime", null) ?: return "—"
		val end = day.optString("endTime", null) ?: return "—"
		return if (use24) "$start–$end" else "${to12(start)}–${to12(end)}"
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

	private fun chipBg(day: JSONObject?, dark: Boolean): Int {
		if (day == null) return Color.TRANSPARENT
		val key = if (dark) "colorBgDark" else "colorBgLight"
		return parseColorSafe(day.optString(key, "#E8E2D6"))
	}

	private fun parseColorSafe(value: String): Int {
		return try {
			Color.parseColor(value)
		} catch (_: Exception) {
			Color.GRAY
		}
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
		val primary = inkPrimary(context, dark)
		val secondary = inkSecondary(context, dark)

		val localeTag = snapshot.optString("locale", Locale.getDefault().toLanguageTag())
		val locale = Locale.forLanguageTag(localeTag)
		val dateLabel = today.format(DateTimeFormatter.ofPattern("EEE d MMM", locale))

		views.setTextViewText(R.id.widget_date, dateLabel)
		views.setTextColor(R.id.widget_date, secondary)

		// Title/hours ink is always primary on the cream surface / soft chip —
		// never yellow snapshot foregrounds (those fail on washed chip fills).
		views.setTextViewText(R.id.widget_shift_name, todayDay?.optString("label") ?: "—")
		views.setTextColor(R.id.widget_shift_name, primary)

		val hours = formatHours(todayDay, use24)
		views.setTextViewText(R.id.widget_hours, hours)
		if (todayDay != null) {
			views.setInt(R.id.widget_hours, "setBackgroundColor", chipBg(todayDay, dark))
		}
		views.setTextColor(R.id.widget_hours, primary)

		val tomorrowPrefix = copy?.optString("tomorrow") ?: "Tomorrow"
		val tomorrowLabel = tomorrowDay?.optString("label") ?: "—"
		views.setTextViewText(R.id.widget_tomorrow, "$tomorrowPrefix: $tomorrowLabel")
		views.setTextColor(R.id.widget_tomorrow, secondary)

		// RemoteViews: child TextViews do not bubble clicks to the root on many
		// OEM launchers (including ColorOS). Bind the same PendingIntent to every
		// visible child so the whole card opens Today.
		bindClick(
			views,
			WidgetDeepLinks.openAppPendingIntent(
				context,
				WidgetDeepLinks.PATH_TODAY,
				1000 + widgetId,
			),
			R.id.widget_root,
			R.id.widget_date,
			R.id.widget_shift_name,
			R.id.widget_hours,
			R.id.widget_tomorrow,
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
		options: Bundle?,
	): RemoteViews {
		val views = RemoteViews(context.packageName, R.layout.widget_compact)
		val days = dayMap(profile)
		val use24 = snapshot.optBoolean("use24HourClock", true)
		val todayIso = today.format(ISO)
		val todayDay = dayAt(days, todayIso)
		val primary = inkPrimary(context, dark)
		val secondary = inkSecondary(context, dark)
		val copy = snapshot.optJSONObject("copy")

		views.setTextViewText(R.id.widget_profile, profile.optString("name", ""))
		views.setTextColor(R.id.widget_profile, secondary)

		val currentLabel = todayDay?.optString("label") ?: "—"
		val hours = formatHours(todayDay, use24)
		val todayPrefix = copy?.optString("today") ?: "Today"
		views.setTextViewText(R.id.widget_current, "$todayPrefix: $currentLabel · $hours")
		views.setTextColor(R.id.widget_current, primary)

		// Localized column headers (reuse copy keys / short English fallbacks).
		views.setTextViewText(R.id.widget_col_date, " ")
		views.setTextViewText(R.id.widget_col_shift, " ")
		views.setTextViewText(R.id.widget_col_hours, " ")

		val rowIds = intArrayOf(
			R.id.widget_row_0, R.id.widget_row_1, R.id.widget_row_2,
			R.id.widget_row_3, R.id.widget_row_4, R.id.widget_row_5, R.id.widget_row_6,
		)
		val dateIds = intArrayOf(
			R.id.widget_date_0, R.id.widget_date_1, R.id.widget_date_2,
			R.id.widget_date_3, R.id.widget_date_4, R.id.widget_date_5, R.id.widget_date_6,
		)
		val shiftIds = intArrayOf(
			R.id.widget_shift_0, R.id.widget_shift_1, R.id.widget_shift_2,
			R.id.widget_shift_3, R.id.widget_shift_4, R.id.widget_shift_5, R.id.widget_shift_6,
		)
		val hoursIds = intArrayOf(
			R.id.widget_hours_0, R.id.widget_hours_1, R.id.widget_hours_2,
			R.id.widget_hours_3, R.id.widget_hours_4, R.id.widget_hours_5, R.id.widget_hours_6,
		)

		val localeTag = snapshot.optString("locale", Locale.getDefault().toLanguageTag())
		val locale = Locale.forLanguageTag(localeTag)
		val shortFmt = DateTimeFormatter.ofPattern("EEE d", locale)

		val minHeight = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
		val minWidth = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
		// Rough mapping: taller widgets show more rows (3–7).
		val visibleRows = when {
			minHeight >= 180 -> 7
			minHeight >= 140 -> 5
			minHeight >= 110 -> 4
			else -> 3
		}
		// Wide compact widgets (~4 cells) can show full localized shift names;
		// narrow sizes keep short labels to avoid clipping.
		val useFullShiftName = minWidth >= 180

		for (i in rowIds.indices) {
			if (i >= visibleRows) {
				views.setViewVisibility(rowIds[i], View.GONE)
				continue
			}
			views.setViewVisibility(rowIds[i], View.VISIBLE)
			val date = today.plusDays(i.toLong())
			val iso = date.format(ISO)
			val day = dayAt(days, iso)
			views.setTextViewText(dateIds[i], date.format(shortFmt))
			views.setTextViewText(shiftIds[i], compactShiftLabel(day, useFullShiftName))
			views.setTextViewText(hoursIds[i], formatHours(day, use24))

			val isToday = iso == todayIso
			if (isToday) {
				views.setInt(rowIds[i], "setBackgroundColor", context.getColor(R.color.widget_today_bg_light))
				views.setTextColor(dateIds[i], context.getColor(R.color.widget_today_ring))
				views.setTextColor(shiftIds[i], primary)
				views.setTextColor(hoursIds[i], secondary)
			} else {
				views.setInt(rowIds[i], "setBackgroundColor", Color.TRANSPARENT)
				views.setTextColor(dateIds[i], primary)
				views.setTextColor(shiftIds[i], primary)
				views.setTextColor(hoursIds[i], secondary)
			}
		}

		bindClick(
			views,
			WidgetDeepLinks.openAppPendingIntent(
				context,
				WidgetDeepLinks.PATH_CALENDAR,
				2000 + widgetId,
			),
			R.id.widget_root,
			R.id.widget_profile,
			R.id.widget_current,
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
		val primary = inkPrimary(context, dark)
		val secondary = inkSecondary(context, dark)

		val localeTag = snapshot.optString("locale", Locale.getDefault().toLanguageTag())
		val locale = Locale.forLanguageTag(localeTag)
		// Prefer snapshot labels (already title-cased); fall back to locale LLLL.
		val rawMonth = monthLabels?.optString(today.monthValue - 1)?.takeIf { it.isNotBlank() }
			?: today.format(DateTimeFormatter.ofPattern("LLLL", locale))
		val monthName = capitalizeHeading(rawMonth, locale)
		views.setTextViewText(R.id.widget_month_title, "$monthName ${today.year}")
		views.setTextColor(R.id.widget_month_title, primary)

		val todayDay = dayAt(days, today.format(ISO))
		val hours = formatHours(todayDay, snapshot.optBoolean("use24HourClock", true))
		val summary = buildString {
			append(todayDay?.optString("label") ?: "—")
			if (hours != "—") {
				append(" · ")
				append(hours)
			}
		}
		views.setTextViewText(R.id.widget_month_summary, summary)
		views.setTextColor(R.id.widget_month_summary, secondary)

		val wdIds = intArrayOf(
			R.id.widget_wd_0, R.id.widget_wd_1, R.id.widget_wd_2, R.id.widget_wd_3,
			R.id.widget_wd_4, R.id.widget_wd_5, R.id.widget_wd_6,
		)
		for (i in 0..6) {
			val labelIndex = if (weekStartsOn == 1) (i + 1) % 7 else i
			views.setTextViewText(wdIds[i], weekdayLabels?.optString(labelIndex) ?: "")
			views.setTextColor(wdIds[i], secondary)
		}

		val grid = buildMonthGrid(today.year, today.monthValue, weekStartsOn)
		val cellIds = IntArray(42) { idx ->
			context.resources.getIdentifier("cell_$idx", "id", context.packageName)
		}
		val todayIso = today.format(ISO)
		val legend = LinkedHashSet<String>()

		for (i in 0 until 42) {
			val cell = grid[i]
			val id = cellIds[i]
			if (id == 0) continue
			if (!cell.inMonth) {
				views.setTextViewText(id, "")
				views.setInt(id, "setBackgroundColor", Color.TRANSPARENT)
				continue
			}
			val day = dayAt(days, cell.iso)
			val short = day?.optString("shortLabel") ?: ""
			val text = if (short.isBlank()) "${cell.day}" else "${cell.day}\n$short"
			views.setTextViewText(id, text)
			// Slightly larger date type when the cell has room (was 11sp).
			views.setTextViewTextSize(id, TypedValue.COMPLEX_UNIT_SP, 12f)

			val isToday = cell.iso == todayIso
			if (isToday) {
				// Outline drawable is more distinctive than a flat mint wash alone.
				views.setInt(id, "setBackgroundResource", R.drawable.widget_cell_today)
				views.setTextColor(id, context.getColor(R.color.widget_today_ring))
			} else if (day != null) {
				views.setInt(id, "setBackgroundColor", chipBg(day, dark))
				// Dark ink on soft pastel cells — predictable ≥4.5:1 on washed chips.
				views.setTextColor(id, primary)
			} else {
				views.setInt(id, "setBackgroundColor", Color.TRANSPARENT)
				views.setTextColor(id, secondary)
			}

			if (day != null) {
				val label = day.optString("label", "")
				if (short.isNotBlank() && label.isNotBlank() && legend.size < 3) {
					legend.add("$short $label")
				}
			}
		}

		views.setTextViewText(R.id.widget_legend, legend.joinToString(" · "))
		views.setTextColor(R.id.widget_legend, secondary)

		bindClick(
			views,
			WidgetDeepLinks.openAppPendingIntent(
				context,
				WidgetDeepLinks.PATH_CALENDAR,
				3000 + widgetId,
			),
			R.id.widget_root,
			R.id.widget_month_title,
			R.id.widget_month_summary,
			R.id.widget_legend,
		)
		return views
	}

	/**
	 * Compact shift column: full localized name when width allows, else short label.
	 */
	private fun compactShiftLabel(day: JSONObject?, useFullName: Boolean): String {
		if (day == null) return "—"
		val full = day.optString("label", "").trim()
		val short = day.optString("shortLabel", "").trim()
		return when {
			useFullName && full.isNotEmpty() -> full
			short.isNotEmpty() -> short
			full.isNotEmpty() -> full
			else -> "—"
		}
	}

	/** Locale-aware first-letter title case for month headings. */
	private fun capitalizeHeading(value: String, locale: Locale): String {
		val trimmed = value.trim()
		if (trimmed.isEmpty()) return value
		val first = trimmed.substring(0, 1).uppercase(locale)
		return first + trimmed.substring(1)
	}

	/**
	 * Attach one launch PendingIntent to every listed view id.
	 * Required because RemoteViews children do not inherit the parent's click.
	 */
	private fun bindClick(views: RemoteViews, intent: PendingIntent, vararg ids: Int) {
		for (id in ids) {
			views.setOnClickPendingIntent(id, intent)
		}
	}

	private data class GridCell(val iso: String, val day: Int, val inMonth: Boolean)

	private fun buildMonthGrid(year: Int, month: Int, weekStartsOn: Int): List<GridCell> {
		val first = LocalDate.of(year, month, 1)
		val jsDow = first.dayOfWeek.value % 7
		val leading = if (weekStartsOn == 1) {
			(jsDow + 6) % 7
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
