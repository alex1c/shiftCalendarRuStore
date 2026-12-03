package expo.modules.playbillingcountry

import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.GetBillingConfigParams
import com.android.billingclient.api.PendingPurchasesParams
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Play-only helper: ephemeral Play Country via BillingClient.getBillingConfigAsync.
 *
 * Official restrictions (do not violate from JS either):
 * - Do not store the returned countryCode.
 * - Do not use it for advertising targeting, profiling, or marketing.
 * - Intended for one-shot regulatory consent UI gating only.
 *
 * @see https://developer.android.com/google/play/billing/integrate
 */
class PlayBillingCountryModule : Module() {
	override fun definition() = ModuleDefinition {
		Name("PlayBillingCountry")

		AsyncFunction("getPlayCountryCode") { promise: Promise ->
			val context = appContext.reactContext
			if (context == null) {
				promise.resolve(null)
				return@AsyncFunction
			}

			val pendingParams = PendingPurchasesParams.newBuilder()
				.enableOneTimeProducts()
				.build()

			val client = BillingClient.newBuilder(context)
				.setListener { _, _ -> /* no purchases — listener required by API */ }
				.enablePendingPurchases(pendingParams)
				.build()

			client.startConnection(object : BillingClientStateListener {
				override fun onBillingSetupFinished(billingResult: BillingResult) {
					if (billingResult.responseCode != BillingClient.BillingResponseCode.OK) {
						safeEnd(client)
						promise.resolve(null)
						return
					}

					val params = GetBillingConfigParams.newBuilder().build()
					client.getBillingConfigAsync(params) { configResult, billingConfig ->
						try {
							if (
								configResult.responseCode == BillingClient.BillingResponseCode.OK &&
								billingConfig != null
							) {
								val code = billingConfig.countryCode?.trim()?.uppercase()
								if (code != null && code.length == 2) {
									promise.resolve(code)
								} else {
									promise.resolve(null)
								}
							} else {
								promise.resolve(null)
							}
						} finally {
							safeEnd(client)
						}
					}
				}

				override fun onBillingServiceDisconnected() {
					// Transient disconnect during setup — treat as UNKNOWN.
					safeEnd(client)
					promise.resolve(null)
				}
			})
		}
	}

	private fun safeEnd(client: BillingClient) {
		try {
			client.endConnection()
		} catch (_: Exception) {
			/* ignore */
		}
	}
}
