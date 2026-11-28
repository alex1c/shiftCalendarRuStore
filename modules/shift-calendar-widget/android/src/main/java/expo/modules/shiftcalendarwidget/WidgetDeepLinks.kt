package expo.modules.shiftcalendarwidget

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build

/**
 * Safe deep links — no profile ids, names, or schedule payloads in the URL.
 */
object WidgetDeepLinks {
	const val PATH_TODAY = "today"
	const val PATH_CALENDAR = "calendar"

	fun openAppPendingIntent(context: Context, path: String, requestCode: Int): PendingIntent {
		val packageName = context.packageName
		// Prefer the launcher activity via MAIN/LAUNCHER, then overlay the deep link.
		val launch = context.packageManager.getLaunchIntentForPackage(packageName)
			?: Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).setPackage(packageName)
		launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
		// Scheme matches Expo app.json / QA overlay (shiftcalendar vs shiftcalendarqa).
		val scheme = if (packageName.endsWith(".qa")) "shiftcalendarqa" else "shiftcalendar"
		launch.data = Uri.parse("$scheme://$path")
		val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
			PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
		} else {
			PendingIntent.FLAG_UPDATE_CURRENT
		}
		return PendingIntent.getActivity(context, requestCode, launch, flags)
	}
}
