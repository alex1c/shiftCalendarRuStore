# Yandex Mobile Ads SDK 8.7.0 — consent behavior (verified sources)

**SDK pin:** `yandex-mobile-ads@8.7.0` / native `com.yandex.android:mobileads:8.7.0`  
**RN wrapper APIs used:** `MobileAds.setUserConsent`, `MobileAds.setLocationConsent`, `MobileAds.initialize`

## Official sources

| Topic | URL |
|-------|-----|
| GDPR / setUserConsent | https://ads.yandex.com/helpcenter/en/dev/android/gdpr |
| Integration / init order | https://ads.yandex.com/helpcenter/en/dev/android/quick-start |
| Advertising ID | https://ads.yandex.com/helpcenter/en/dev/android/ad-id |
| SDK FAQ (GDPR) | https://ads.yandex.com/helpcenter/en/support/faq/sdk-integration |
| Data safety helper | https://ads.yandex.com/helpcenter/en/dev/android/app-privacy-android |
| Migration to SDK 8 (API renames) | https://ads.yandex.com/helpcenter/en/dev/android/release/8-0-0-migration |
| TCF v2.0 SharedPreferences keys | https://ads.yandex.com/helpcenter/en/dev/android/tcf-2-0 |
| GDPR (Unity — “located in EEA/CH” restriction wording) | https://ads.yandex.com/helpcenter/en/dev/unity/gdpr |
| Phase 6.2 monetization geography addendum | `MONETIZATION_GEOGRAPHY_INVESTIGATION.md` |

## What `setUserConsent` is documented to mean

Exact official statement (GDPR page):

> Data collected from users in GDPR countries is only processed with the user's consent.

Also:

> The user's consent to the processing of their personal data must be passed to the SDK with every app launch.

Documented scope of GDPR page: **EEA and Switzerland** (and FAQ repeats extraterritorial application to processing of those persons’ data).

### Verified

1. Call `setUserConsent` **before** SDK initialize / on every launch.
2. `true` / `false` are the supported values in the public API.
3. Location is a **separate** API (`setLocationConsent` / SDK 8 `setLocationTracking` naming in native migration docs). ForestMusic always passes **false**.
4. Advertising ID permission affects **relevance** of ads; removing it “may impact your revenue” (official warning) — not documented as “no ads”.

### Not verified in official docs (do not claim)

1. That `setUserConsent(false)` **disables all ad requests** or **guarantees zero impressions**.
2. That `setUserConsent(false)` is a product-guaranteed **non-personalized ads (NPA) mode** with contractual fill SLAs.
3. That the SDK exposes a **region detector** (UMP-like) for GDPR applicability to the **app**.
4. That declining personalization is equivalent to declining **all advertising**.
5. That “contextual” ads without consent are lawful under ePrivacy Art. 5(3) when advertising identifiers / similar device access occur.

Sample dialogs in Yandex docs accept/decline consent and still proceed with SDK usage patterns; that is **illustrative**, not a written guarantee of NPA fill.

### TCF / CMP geography signal (optional path)

Yandex **does** read `IABTCF_gdprApplies` (0/1/unset) and related TCF keys from `SharedPreferences` when a **certified CMP** writes them ([TCF v2.0](https://ads.yandex.com/helpcenter/en/dev/android/tcf-2-0)). That is **not** a built-in Yandex geolocation API and is **not** integrated in this app (no paid/certified CMP).

Unity GDPR docs state the SDK can restrict collection for users **located in** EEA/CH without consent — implying vendor-side location handling when consent is false — still without exposing an applicability callback to the publisher app.

## ForestMusic interpretation (engineering)

| Concept | Mapping |
|---------|---------|
| Personalized / GDPR personal-data processing for ads | `MobileAds.setUserConsent(boolean)` |
| Advertising availability / serving | App-level regional policy + store channel + durable notice/grant |
| Application analytics | AppMetrica + independent analytics purpose |
| Ads SDK embedded telemetry | Disclosed; not independently kill-switched by first-party toggles |

## Implication for Phase 3.2 modes

| Mode | Runtime activation | Reason |
|------|--------------------|--------|
| `STANDARD_AD_SUPPORTED` | **Verified — activated (RuStore heuristic)** | GDPR page scopes consent obligation to EEA/CH persons; RuStore edition is Russia-oriented distribution |
| `CONSENT_REQUIRED` | **Verified — activated** | Matches Yandex “pass consent every launch” + Google EU consent / Play User Data expectations for personalization |
| `UNKNOWN_REGION_RESTRICTED` | **Verified — activated as conservative** | No reliable jurisdiction signal → consent-required serving |
| `NON_PERSONALIZED_AD_SUPPORTED` | **Scaffold only** | Would require treating `setUserConsent(false)` as lawful NPA-while-serving; **not officially guaranteed** |
| `REGIONAL_OPT_OUT_REQUIRED` | **Scaffold only** | US state opt-out patterns need counsel + verified SDK behavior |

**Option F (owner policy):** treat personalization refusal / UNKNOWN conservative personalization as **`setUserConsent(false)` while keeping ad availability**, aligned with official sample flows that still initialize the SDK after Decline and with Data Safety “opt out of personalized ads” language — **after** device fill QA (strategy F2). Until F1/F2 land, runtime may still couple UNKNOWN/EEA refuse to no-serve; do not enable production Play ads on assumptions alone.

See `YANDEX_ADS_IMPLEMENTATION_STRATEGY.md`.
