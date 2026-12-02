# Google UMP + Yandex Mobile Ads — minimal integration plan

**Status:** **PAUSED by owner (2026-12-02)** — Yandex-only international monetization; **do not** configure AdMob / Privacy & messaging. Plan + Phase 9.3 artifacts **preserved** for possible future use.  
**Active research:** ForestMusic [`YANDEX_INTERNATIONAL_MONETIZATION.md`](../../../forestMusicDevTools/playbooks/YANDEX_INTERNATIONAL_MONETIZATION.md)  
**Date:** 2026-12-02  
**Prior decision (superseded for now):** Prefer Google User Messaging Platform for regional consent instead of custom country-detection.  
**Aligns with:** [`ADS_AVAILABILITY_FIRST_POLICY_PLAN.md`](./ADS_AVAILABILITY_FIRST_POLICY_PLAN.md), ForestMusic [`ADS_MONETIZATION_POLICY.md`](../../../forestMusicDevTools/playbooks/ADS_MONETIZATION_POLICY.md)  
**Reusable DevTools playbook (paused):** `forestMusicDevTools/playbooks/GOOGLE_UMP_YANDEX.md`  
**Owner guide (RU, unused while paused):** [`ADMOB_UMP_OWNER_GUIDE_RU.md`](./ADMOB_UMP_OWNER_GUIDE_RU.md)  
**Report:** [`PHASE_9_3_REPORT.md`](./PHASE_9_3_REPORT.md)

Official sources reviewed:

- [Yandex TCF v2.0 (Android SDK 8)](https://ads.yandex.com/helpcenter/en/dev/android/tcf-2-0) ([RU](https://ads.yandex.com/helpcenter/ru/dev/android/tcf-2-0))
- [Yandex GDPR / setUserConsent](https://ads.yandex.com/helpcenter/en/dev/android/gdpr)
- [Google UMP Android](https://developers.google.com/admob/android/privacy)
- [ConsentStatus](https://developers.google.com/admob/android/privacy/api/reference/com/google/android/ump/ConsentInformation.ConsentStatus)
- [Google EU / CMP FAQ](https://developers.google.com/admob/android/privacy/gdpr)

---

## 1. Compatibility verdict

| Question | Result |
|----------|--------|
| Does Yandex Mobile Ads **8** read IAB TCF from SharedPreferences? | **Yes** — documented keys below |
| Can Google UMP supply those keys? | **Yes** — UMP is a Google-certified CMP that writes TCF / AC strings for privacy messages |
| Must the app serve AdMob ads to use UMP? | **No** — UMP does not require loading AdMob ad units. It **does** require an **AdMob app ID** + Privacy & messaging configuration |
| Soft blockers before implementation | AdMob account + app registration; GDPR message including **Yandex** as ad partner / vendor; Expo native module or config-plugin for UMP + manifest meta-data; Play-only wiring (RuStore stays first-party STANDARD) |
| Hard blockers found in official docs? | **None** that forbid UMP + Yandex-only monetization |

Yandex SharedPreferences keys (must exist before ad requests):

| Key | Role |
|-----|------|
| `IABTCF_TCString` | Encoded TC string |
| `IABTCF_gdprApplies` | 1 / 0 / unset |
| `IABTCF_CmpSdkID` | Certified CMP id |
| `IABTCF_PurposeConsents` | Purpose bitstring |
| `IABTCF_VendorConsents` | Vendor bitstring |
| `IABTCF_AddtlConsent` | AC string (ad tech partners) |

Yandex Open Bidding docs cite **AC Vendor ID `1033`** for Yandex. Owner must **VERIFY** the live IAB GVL / AdMob Privacy & messaging partner list includes Yandex and that vendor/purpose consents cover Yandex before shipping.

---

## 2. ConsentStatus semantics (do not collapse)

| Status | Meaning (Google) | ForestMusic ads gate (target) | Personalization |
|--------|------------------|-------------------------------|-----------------|
| `UNKNOWN` | Before successful `requestConsentInfoUpdate` (or stale) | Do **not** treat as EEA refuse. Prefer wait for update; see fallback §6 | Undefined |
| `NOT_REQUIRED` | Consent form not required | **Enable ordinary Yandex ads** (availability-first) | No UMP personalization requirement; `setUserConsent(true)` after RuStore-style monetization notice on Play when ads channel on, or product default `true` for unrestricted |
| `REQUIRED` | Form required, not yet completed | Show **only** Google standard form via `loadAndShowConsentFormIfRequired`; **no** duplicate first-party GDPR dialog | After form, read TCF — not a kill switch by itself |
| `OBTAINED` | Consent gathering completed | `canRequestAds()` may be true | **Personalized vs non-personalized undefined** per Google. **Never** treat OBTAINED as unconditional personalization. Derive personalization from TCF purposes + Yandex vendor bit / AC string |

`canRequestAds()` returns true for `NOT_REQUIRED` or `OBTAINED` after `requestConsentInfoUpdate`. Use it as **“ads requests may proceed under UMP policy”**, not as “user allowed personalized ads.”

Privacy options: when `getPrivacyOptionsRequirementStatus() == REQUIRED`, expose Google’s `showPrivacyOptionsForm` entry point in Settings (not a custom ads kill switch).

---

## 3. TCF vs `setUserConsent()`

Both layers remain:

1. **TCF (UMP → SharedPreferences)** — Yandex SDK **automatically** reads IAB keys before requests. Do not hand-write fake TC strings.
2. **`MobileAds.setUserConsent(boolean)`** — Yandex GDPR docs still require passing consent **every cold launch**. Official TCF page does not say TCF replaces `setUserConsent`.

**Recommended mapping (implementation phase):**

| Condition | `setUserConsent` |
|-----------|------------------|
| Play + `NOT_REQUIRED` | `true` (ordinary ads / unrestricted personalization default under availability-first) |
| Play + `OBTAINED` / after form, TCF indicates Yandex vendor + required purposes for personalized processing | `true` |
| Play + `OBTAINED` / form done but personalization purposes or Yandex vendor not consented | `false` — **still allow** Yandex ad requests (contextual / non-personalized path); do not block initialize |
| Play + UMP error / no prior session (`canRequestAds` false, status unknown) | See §6 fallback |
| RuStore | **Do not run UMP**; keep STANDARD monetization notice + `setUserConsent(true)` after ack |

Do **not** assume `setUserConsent(false)` eliminates all regulated processing.

---

## 4. Minimal Play integration shape

```mermaid
flowchart TD
  launch[ColdLaunch_Play] --> umpUpdate[UMP_requestConsentInfoUpdate]
  umpUpdate --> status{ConsentStatus}
  status -->|NOT_REQUIRED| adsOn[Enable_Yandex_ads]
  status -->|REQUIRED| form[loadAndShowConsentFormIfRequired]
  form --> obtained[Status_OBTAINED_or_error]
  status -->|OBTAINED| readTcf[Read_TCF_via_UMP_prefs]
  obtained --> readTcf
  readTcf --> mapConsent[Map_setUserConsent_from_TCF]
  mapConsent --> yandexInit[Yandex_initialize_and_request]
  adsOn --> yandexInit
  status -->|UNKNOWN_or_UMP_fail| fallback[Fallback_section_6]
  fallback --> yandexInit
```

App / native responsibilities (later phase):

1. AdMob **APPLICATION_ID** in AndroidManifest (Expo config plugin) — **without** enabling AdMob mediation or AdMob units unless owner later chooses.
2. Dependency `com.google.android.ump:user-messaging-platform` (pin current stable at implementation time; docs show 4.0.0 as example).
3. Native or Expo module: `requestConsentInfoUpdate`, `loadAndShowConsentFormIfRequired`, `showPrivacyOptionsForm`, `canRequestAds`, `getConsentStatus`, debug geography for QA only.
4. Wire Play bootstrap **before** [`AdsProvider`](../../src/ads/AdsProvider.tsx) initialize; set `hasGoogleCertifiedCmpIntegration: true` in [`cmp-adapter.ts`](../../src/privacy/cmp-adapter.ts) when UMP succeeded.
5. Remove Play first-party ads kill switch / duplicate GDPR dialog once UMP owns regulated UX (keep analytics toggle; keep monetization notice if still desired for transparency).
6. RuStore flavor: skip UMP entirely; preserve current STANDARD path.

---

## 5. AdMob CMP configuration checklist (owner / Console)

1. Create/register the Play app in **AdMob** (even if **zero** AdMob ad units are served).
2. Privacy & messaging → GDPR message → publish.
3. Confirm **Yandex** appears in ad partners / vendors covered by the message (VERIFY against current AdMob UI + IAB list; AC id **1033** cited in Yandex bidding docs).
4. Confirm purposes required for ads vs personalization match product intent.
5. Add privacy-options entry point in-app when UMP reports it required.
6. Data Safety / privacy policy: disclose UMP, AdMob app id presence, Yandex ads, AppMetrica separately.

---

## 6. Fallback when UMP is unavailable

Triggers: network failure, `requestConsentInfoUpdate` error, missing AdMob id in misconfigured build, form error with `canRequestAds() == false` and no usable prior session.

**Permitted fallback (availability-first, no voluntary kill switch):**

1. Prefer **previous session** UMP result if `canRequestAds()` is true (Google documents this).
2. Else for Play: allow Yandex initialize + requests with `setUserConsent(false)` and **no** custom GeoIP; log/metric the fallback; do **not** show a second first-party GDPR wall that blocks all ads.
3. Never invent `setUserConsent(true)` when GDPR may apply and no TCF/`NOT_REQUIRED` exists.
4. RuStore unaffected.

This is intentionally more ad-available than F4’s “UNKNOWN → block SDK,” consistent with the owner availability-first decision, while remaining honest about consent.

---

## 7. Analytics

AppMetrica remains **independent**. UMP GDPR forms are for ads/privacy messaging configured in AdMob — do not wire analytics deny into `adsAllowed` / Yandex init. Keep first-party analytics toggle (or future AppMetrica consent APIs) separate.

---

## 8. RuStore

| Store | UMP | Ads UX |
|-------|-----|--------|
| Google Play | Preferred regional CMP | UMP forms when required; ordinary Yandex when `NOT_REQUIRED` |
| RuStore | **Off** | Existing STANDARD monetization notice; no UMP; no AdMob APPLICATION_ID required for RuStore-only builds if flavored out |

Preserve RuStore monetization behavior; gate UMP and AdMob meta-data behind `APP_STORE=googleplay` / Play product flavor.

---

## 9. Relation to custom country detection

This plan **replaces** the previously proposed Play Billing / SIM jurisdiction service as the **primary** regulated-region detector for Play. UMP’s `requestConsentInfoUpdate` decides whether consent/privacy options are required.

Optional weak signals remain **QA/debug only** (UMP `setDebugGeography`), not production GeoIP.

---

## 10. Soft / hard blockers summary

| Item | Severity | Notes |
|------|----------|-------|
| AdMob account + APPLICATION_ID | Soft | Required for UMP messages; not the same as serving AdMob ads |
| Yandex listed in CMP partners | Soft | Owner VERIFY before ship; AC **1033** documented by Yandex bidding |
| Expo/React Native UMP bridge | Soft | No first-party module in repo today; need thin native module or community package audit |
| Play Services / UMP minSdk 21 | Soft | App minSdk 24 — OK |
| Yandex TCF auto-read | None | Documented for SDK 8 |
| Serving Yandex without AdMob units | None | Supported if AdMob id present for UMP only |
| Paid third-party CMP | N/A | UMP is Google’s free certified CMP SDK — fits “no paid CMP” |
| Duplicate consent dialogs | Process | Must delete Play first-party ads opt-in wall when UMP ships |

---

## 11. Implementation phase outline (not authorized yet)

1. AdMob app + GDPR message + Yandex partner VERIFY.  
2. Expo config plugin: UMP dependency + Play-only APPLICATION_ID.  
3. Native UMP façade + JS bootstrap.  
4. Map status → ads availability + `setUserConsent`; privacy options in Settings.  
5. Disable Play first-party ads kill switch / duplicate GDPR; keep analytics independent; RuStore unchanged.  
6. Tests: status matrix, fallback, RuStore skip; physical OPPO QA with UMP debug geography EEA vs not-EEA.  
7. Update privacy policy / Data Safety; bump `CONSENT_POLICY_VERSION`.

**Out of scope until approval:** production code, QA APK, emulator, Codex, AAB, custom GeoIP, GPS, paid CMP.
