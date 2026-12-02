# Phase 9.1 follow-up — OPPO package identity + ads consent matrix

**Date:** 2026-12-02  
**Device:** OPPO CPH2687RU (`6af40c5`)  
**Constraint:** No uninstall, no data clear, no overwrite of production RuStore package.  
**Ads policy:** Investigation only in Phase 9.1 — **no monetization code changes** in that note.  
**Owner update (2026-12-02):** Availability-first commercial policy approved. It supersedes universal consent-before-ads / UNKNOWN-as-EEA precaution. See [`ADS_AVAILABILITY_FIRST_POLICY_PLAN.md`](./ADS_AVAILABILITY_FIRST_POLICY_PLAN.md). Production code still unchanged until that plan’s implementation phase is authorized.

---

## 1. Two installed Shift Calendar apps

| | App A (console-like) | App B (opens normally) |
|--|----------------------|-------------------------|
| **Package** | `com.calculatorplatform.shiftcalendar` | `com.calculatorplatform.shiftcalendar.qa` |
| **Label** | Мой график смен | Мой график смен QA |
| **versionName / versionCode** | **1.0.1 / 2** | **1.1.0 / 4** |
| **minSdk / targetSdk** | 24 / 36 | 24 / 36 |
| **Build type** | **DEBUGGABLE** Expo **dev client** (`application-debuggable`, ~205 MB) | Standalone **release** QA APK (not debuggable, embedded JS, demo ads) |
| **Launcher activity (intent)** | `.MainActivity` | `…qa/com.calculatorplatform.shiftcalendar.MainActivity` |
| **Actual resumed UI** | `expo.modules.devlauncher.launcher.DevLauncherActivity` | `…MainActivity` (app UI) |
| **Other activities** | `expo.modules.devlauncher.compose.AuthActivity`, DevLauncher error activity, `expo-dev-launcher` scheme | Widget configure only (no DevLauncher) |
| **installerPackageName** | null (sideload) | null (sideload) |
| **Signing (dumpsys)** | KeySet 341 / sig `51ed3f60` | KeySet 341 / sig `51ed3f60` (debug keystore family) |

### Launch failure root cause (App A)

`adb shell am start -W -n com.calculatorplatform.shiftcalendar/.MainActivity` returned:

- Status: ok  
- **Activity:** `…/expo.modules.devlauncher.launcher.DevLauncherActivity`  
- Cold launch ~2.1 s  

Manifest contains `android:debuggable` and DevLauncher components. Without Metro / Expo Dev Client connection, the launcher surfaces the **Expo Dev Launcher console**, not the product UI. This is **expected** for a leftover debug/dev-client install on the production applicationId — **not** a Phase 9.1 QA APK defect.

App B (Google Play QA 1.1.0) cold-starts MainActivity in ~0.6 s and remains on the product activity.

**Owner guidance:** Use **Мой график смен QA** (`*.qa`) for physical QA. Leave App A installed (per constraint); treat it as a non-QA debug artifact. A future owned cleanup may remove the debug client **after** explicit approval — not done here.

Production RuStore store binary was **not** modified. The package id matches production, but the installed binary is a **debug/dev-client** 1.0.1, not a Play/RuStore release 1.1.0.

---

## 2. Ads disappear when both privacy switches are off (Google Play QA)

### What the UI claims vs what the switches do

| UI label (EN / RU) | Persisted purpose | Runtime effect on Google Play QA |
|--------------------|-------------------|----------------------------------|
| **Ad personalization (Yandex)** / **Персонализация рекламы** | `ads` purpose | Gates **`adsAllowed`**, banner unit resolution, interstitial eligibility, and **`MobileAds.initialize`** |
| **App analytics (AppMetrica)** / **Аналитика приложения** | `analytics` purpose | Gates AppMetrica only — **independent of ads** |

Help text says declining personalization “does not always mean no ads at all”. On **Google Play QA** (no `EXPO_PUBLIC_PRIVACY_REGION` → region **UNKNOWN**), that help text is **misleading**: denying the `ads` purpose **does** disable all advertising by **our policy gates** (not by fill).

Relevant policy (`resolveRegionalAdsPolicy({ storeId: 'googleplay' })`):

- `effectiveMode`: `UNKNOWN_REGION_RESTRICTED`
- `adsServingRequiresExplicitGrant`: **true**
- `serveAdsWhenPersonalizationDenied`: **false** (production final; QA NPA flag does not reopen this)
- `showAdsAvailabilityToggle`: **true** (this is the switch labeled “personalization”)
- `showPersonalizationControl`: **false** (no separable interest-based-only control)
- `showAnalyticsToggle`: **true**

`AdsProvider` initializes the SDK only when `areStoreAdsChannelEnabled() && adsAllowed`. Withdrawal sets `sdkAvailable=false` and does not request banners/interstitials.

### Four-way matrix (Google Play QA / UNKNOWN — code-authoritative)

| Personalization UI (`ads`) | Analytics | Policy mode | `adsAllowed` | `analyticsAllowed` | `setUserConsent` | SDK `initialize` | Banner requests | Interstitial eligible |
|----------------------------|-----------|-------------|--------------|--------------------|------------------|------------------|-----------------|------------------------|
| ON (granted) | ON | UNKNOWN_REGION_RESTRICTED | yes | yes | **true** | yes (demo units) | yes (if slot mounts) | yes (session policy) |
| ON | OFF | same | yes | **no** | **true** | yes | yes | yes |
| OFF (denied) | ON | same | **no** | yes | **false** / denied path | **blocked** | **none** (unit id null) | **no** |
| OFF | OFF | same | **no** | **no** | denied path | **blocked** | **none** | **no** |

**Conclusion:** Ads vanish when the “personalization” switch is OFF because that switch is wired as a **universal ads-purpose / SDK-init gate**, not as a personalization-only flag. Analytics OFF alone does **not** disable advertising. This matches the owner observation for both-off; root cause is **our policy gates**, not proven lack of fill.

Demo fill when ads are ON is **not** proof of production fill or of lawful consent-free processing.

### Official Yandex docs (reviewed 2026-12-02)

Sources:

- [GDPR | Android SDK 8](https://ads.yandex.com/helpcenter/en/dev/android/gdpr)  
- [SDK integration FAQ](https://ads.yandex.com/helpcenter/en/support/faq/sdk-integration)  
- [TCF v2.0 Consent](https://ads.yandex.com/helpcenter/en/dev/android/tcf-2-0)  

Facts from those pages:

- Pass `setUserConsent` on **every** cold launch.  
- “Data collected from users in GDPR countries is only processed with the user's consent.”  
- Docs **do not** state that `setUserConsent(false)` stops all ad requests.  
- Docs **do not** document a separate guaranteed non-personalized / contextual product mode.  
- TCF/CMP SharedPreferences are supported; owner policy forbids paid CMP / GPS / extra tracking.

Therefore: **serving after personalization refusal with `setUserConsent(false)` is not a documented, verified lawful NPA product path** for this codebase. F4 intentionally kept `serveAdsWhenPersonalizationDenied=false`.

---

## 3. Implementation options (no change applied)

Owner goals: maximize lawful ads; analytics refuse ≠ ads off; personalization refuse should not disable ordinary ads where legal/technical; no universal ads opt-out; no GPS/paid CMP.

| Option | Summary | Pros | Risks / blockers |
|--------|---------|------|------------------|
| **A — Copy-only honesty** | Relabel `privacy.adsLabel` / help to “Advertising (Yandex)” / “Разрешить рекламу” and state that OFF stops all ads on this build | Matches current gates; quick; no legal stretch | Does not increase fill when user wants “no personalization but still ads” |
| **B — Split purposes (UI + storage)** | Separate durable `adsAvailability` vs `adsPersonalization`; keep analytics independent | Matches owner mental model | Needs verified NPA/serve-after-refuse path before personalization-off can keep serving |
| **C — Activate NPA-after-refuse where documented** | Set `serveAdsWhenPersonalizationDenied` / init with `setUserConsent(false)` only under a **verified** regional mode | Aligns with maximize-ads goal if docs/legal OK | **Not verified** in official Yandex docs as consent-free processing; prior F2/F4 rejected as production lawful basis |
| **D — Explicit RU STANDARD for Play (owner-approved)** | `EXPO_PUBLIC_PRIVACY_REGION=RU` or equivalent for RU distribution | STANDARD: monetization notice, no ads-off toggle, `setUserConsent(true)` after ack | Must not be used as fake jurisdiction for EEA users; F3/GeoIP still out of scope |
| **E — Status quo F4** | Keep UNKNOWN refuse → no SDK init | Conservative compliance | Monetization loss when users flip the mislabeled “personalization” switch |

**Owner decision (2026-12-02):** Availability-first policy approved (supersedes Options A–E as the standing commercial rule). Technical matrix, Yandex constraints, and minimum implementation changes are in [`ADS_AVAILABILITY_FIRST_POLICY_PLAN.md`](./ADS_AVAILABILITY_FIRST_POLICY_PLAN.md). ForestMusic-wide rules: `forestMusicDevTools/playbooks/ADS_MONETIZATION_POLICY.md`.

---

## 4. Phase 9.1 boundary

P1 wipe/backup/desugar remediations stay unchanged. This follow-up and the availability-first **plan** do **not** alter advertising policy code, consent gates, or store `optionalAdsEnabled` until an implementation phase is authorized after plan review.
