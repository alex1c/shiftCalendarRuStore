# Google Play Data Safety — DRAFT (not Console-final)

**Package:** `com.calculatorplatform.shiftcalendar`  
**Status:** Draft for owner review — verify against AppMetrica + Yandex Ads guides for **exact shipped versions** before Console submission.  
**SDK pins to declare against:** Yandex Mobile Ads **8.7.0**; AppMetrica analytics **8.5.1** (via `@appmetrica/react-native-analytics`).  
**References:** [AppMetrica Data Safety](https://yandex.com/support/appmetrica-io/en/data-security/google-data-safety), [Yandex Ads App Privacy](https://ads.yandex.com/helpcenter/en/dev/android/app-privacy-android)  
**Phase 6.2:** Privacy live at `https://forest-music.ru/privacy/shiftcalendar/`. Google-certified CMP is **not** required for **current** Yandex-only demand; first-party consent gate remains. If Google publisher demand for personalized ads in EEA/UK/CH is added later, revisit CMP. See `MONETIZATION_LAUNCH_DECISION.md` and `PLAY_CONSOLE_OWNER_ANSWERS_RU.md`.

## Proposed high-level answers

| Question | Draft answer | Notes |
|----------|--------------|-------|
| Collects/shares required data types? | **Yes** when optional SDKs run after consent | Local-only schedules are not “collected” solely for being on device |
| Encrypted in transit? | **Yes** for HTTPS SDK traffic — VERIFY vendors | |
| User data deletion request? | **Yes** via email `rustore-alex1c@yandex.ru` | Local wipe ≠ vendor wipe |
| Account deletion URL | N/A (no accounts) | |
| Independent security review? | No | Unless obtained later |

## Categories (external transfers only)

| Category | Collected/Shared | Condition |
|----------|------------------|-----------|
| App activity (allowlisted events) | Yes → AppMetrica | Analytics purpose granted |
| Device or other IDs | Likely Yes → SDKs | Purpose granted — VERIFY |
| Advertising ID | Likely Yes → Yandex Ads | Ads purpose granted — VERIFY |
| Approximate location | **Do not assert Yes/No yet** | No app location APIs; IP residual VERIFY with vendors |
| Personal info (names, salary, notes, schedules) | **No off-device via app telemetry** | Allowlist + denylist |
| Photos / contacts / financial | No | |

## Ads declaration

App contains ads (Yandex). Google Play ads declaration: **Yes** when shipping a monetized AAB.  
Cabinet units `-7…-12`: **owner PASS** (2026-12-01) — formats confirmed; Max Revenue CPM.  
Play production channel flag remains **`optionalAdsEnabled=false`** until explicit F4 owner flip (`F4_PRODUCTION_ADS_ACTIVATION.md`).

## Consent

Independent purposes: Advertising (Yandex), Application analytics (AppMetrica). First-party durable gate; **not** a Google-certified / IAB TCF CMP.

Google’s certified-CMP requirement applies when using **Google publisher products** (AdMob / Ad Manager / AdSense) for personalized ads in EEA/UK/CH — **not** solely because the app is listed on Google Play. This app does **not** serve AdMob demand today. If AdMob personalized demand is added later for those regions, adopt a Google-certified CMP before enabling it.

Privacy URL publication is **done** (Phase 6.2). Packet capture remains **NOT PASS** and is **not** a hard activation blocker if Console answers stay vendor-honest.
