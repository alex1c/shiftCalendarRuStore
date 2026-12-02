package expo.modules.googleumpconsent

import android.app.Activity
import android.content.Context
import android.content.SharedPreferences
import android.preference.PreferenceManager
import com.google.android.ump.ConsentDebugSettings
import com.google.android.ump.ConsentInformation
import com.google.android.ump.ConsentRequestParameters
import com.google.android.ump.FormError
import com.google.android.ump.UserMessagingPlatform
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Thin Expo façade over Google User Messaging Platform (standalone UMP).
 * Writes IAB TCF keys to SharedPreferences for Yandex Mobile Ads to read.
 * Does not load AdMob ad units.
 */
class GoogleUmpConsentModule : Module() {
	override fun definition() = ModuleDefinition {
		Name("GoogleUmpConsent")

		AsyncFunction("gatherConsent") { debugGeography: String?, promise: Promise ->
			val activity = currentActivity()
			val consentInformation = UserMessagingPlatform.getConsentInformation(activity)
			val params = buildRequestParameters(activity, debugGeography)

			consentInformation.requestConsentInfoUpdate(
				activity,
				params,
				{
					UserMessagingPlatform.loadAndShowConsentFormIfRequired(activity) { formError ->
						promise.resolve(buildSnapshot(activity, consentInformation, formError))
					}
				},
				{ requestError ->
					// Prefer previous-session canRequestAds when update fails.
					promise.resolve(
						buildSnapshot(
							activity,
							consentInformation,
							null,
							updateError = requestError.message ?: "ump_update_failed",
						),
					)
				},
			)
		}

		AsyncFunction("getConsentSnapshot") { promise: Promise ->
			val activity = currentActivity()
			val consentInformation = UserMessagingPlatform.getConsentInformation(activity)
			promise.resolve(buildSnapshot(activity, consentInformation, null))
		}

		AsyncFunction("showPrivacyOptionsForm") { promise: Promise ->
			val activity = currentActivity()
			UserMessagingPlatform.showPrivacyOptionsForm(activity) { formError ->
				if (formError != null) {
					promise.reject(
						"UMP_PRIVACY_OPTIONS",
						formError.message ?: "privacy_options_failed",
						null,
					)
				} else {
					val consentInformation = UserMessagingPlatform.getConsentInformation(activity)
					promise.resolve(buildSnapshot(activity, consentInformation, null))
				}
			}
		}

		AsyncFunction("readTcfSignals") {
			val context = appContext.reactContext
				?: throw IllegalStateException("React context unavailable")
			readTcf(context)
		}

		Function("resetForDebug") {
			val context = appContext.reactContext
				?: throw IllegalStateException("React context unavailable")
			UserMessagingPlatform.getConsentInformation(context).reset()
			null
		}
	}

	private fun currentActivity (): Activity {
		return appContext.currentActivity
			?: throw IllegalStateException("Activity unavailable for Google UMP")
	}

	private fun buildRequestParameters (
		activity: Activity,
		debugGeography: String?,
	): ConsentRequestParameters {
		val builder = ConsentRequestParameters.Builder()
		if (!debugGeography.isNullOrBlank()) {
			val geography = when (debugGeography.trim().uppercase()) {
				"EEA" -> ConsentDebugSettings.DebugGeography.DEBUG_GEOGRAPHY_EEA
				"NOT_EEA", "OTHER" -> ConsentDebugSettings.DebugGeography.DEBUG_GEOGRAPHY_NOT_EEA
				"DISABLED", "NONE" -> ConsentDebugSettings.DebugGeography.DEBUG_GEOGRAPHY_DISABLED
				else -> null
			}
			if (geography != null) {
				val debug = ConsentDebugSettings.Builder(activity)
					.setDebugGeography(geography)
					.build()
				builder.setConsentDebugSettings(debug)
			}
		}
		return builder.build()
	}

	private fun buildSnapshot (
		context: Context,
		consentInformation: ConsentInformation,
		formError: FormError?,
		updateError: String? = null,
	): Map<String, Any?> {
		val status = when (consentInformation.consentStatus) {
			ConsentInformation.ConsentStatus.NOT_REQUIRED -> "NOT_REQUIRED"
			ConsentInformation.ConsentStatus.REQUIRED -> "REQUIRED"
			ConsentInformation.ConsentStatus.OBTAINED -> "OBTAINED"
			else -> "UNKNOWN"
		}
		val privacy = when (consentInformation.privacyOptionsRequirementStatus) {
			ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED -> "REQUIRED"
			ConsentInformation.PrivacyOptionsRequirementStatus.NOT_REQUIRED -> "NOT_REQUIRED"
			else -> "UNKNOWN"
		}
		val tcf = readTcf(context)
		return mapOf(
			"status" to status,
			"canRequestAds" to consentInformation.canRequestAds(),
			"privacyOptionsRequirement" to privacy,
			"formError" to formError?.message,
			"updateError" to updateError,
			"tcf" to tcf,
		)
	}

	private fun readTcf (context: Context): Map<String, Any?> {
		val prefs: SharedPreferences = PreferenceManager.getDefaultSharedPreferences(context)
		return mapOf(
			"tcString" to prefs.getString("IABTCF_TCString", null),
			"gdprApplies" to readOptionalInt(prefs, "IABTCF_gdprApplies"),
			"cmpSdkId" to readOptionalInt(prefs, "IABTCF_CmpSdkID"),
			"purposeConsents" to prefs.getString("IABTCF_PurposeConsents", null),
			"vendorConsents" to prefs.getString("IABTCF_VendorConsents", null),
			"addtlConsent" to prefs.getString("IABTCF_AddtlConsent", null),
		)
	}

	private fun readOptionalInt (prefs: SharedPreferences, key: String): Int? {
		return if (prefs.contains(key)) prefs.getInt(key, 0) else null
	}
}
