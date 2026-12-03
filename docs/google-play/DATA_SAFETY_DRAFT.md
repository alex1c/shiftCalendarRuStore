# Google Play Data Safety — DRAFT (Phase 9.7 freeze)

**Package:** `com.calculatorplatform.shiftcalendar`  
**Status:** Draft for owner Console paste — not auto-submitted.  
**SDK pins:** Yandex Mobile Ads **8.7.0**; AppMetrica via `@appmetrica/react-native-analytics` **^4.2.0** (verify native analytics version on vendor pages before submit).  
**Privacy URLs:** EN `https://forest-music.ru/privacy/shiftcalendar/` · RU `…/ru.html` (updated **2026-12-03** for Phase 9.5/9.6).  
**References:** [AppMetrica Data Safety](https://yandex.com/support/appmetrica-io/en/data-security/google-data-safety), [Yandex Ads App Privacy](https://ads.yandex.com/helpcenter/en/dev/android/app-privacy-android)

## High-level answers

| Question | Draft answer | Notes |
|----------|--------------|-------|
| Collects/shares data? | **Yes** when optional AppMetrica runs and/or Yandex Ads SDK runs | Local schedules alone are not developer “collection” |
| Encrypted in transit? | **Yes** for HTTPS SDK traffic — VERIFY vendors | |
| User deletion request? | **Yes** — email `rustore-alex1c@yandex.ru` + in-app local clear | Local wipe ≠ vendor wipe |
| Account deletion URL | N/A (no accounts) | |
| Independent security review? | No | |

## Categories (off-device)

| Category | Draft | Condition / honesty |
|----------|-------|---------------------|
| App activity | Yes → AppMetrica | Analytics purpose granted; allowlisted events only |
| Device or other IDs | Likely Yes → SDKs | VERIFY vendor Data Safety for pinned versions |
| Advertising ID | Yes → Yandex Ads (and possibly analytics) | When platform allows; declare Advertising ID usage |
| Approximate location | **Owner VERIFY** | No app GPS/Wi‑Fi/cell APIs; IP residual possible at vendor |
| Personal info / salary / notes / schedules | **No** via app telemetry | Allowlist + denylist; Share exports are user-initiated |
| Photos / contacts / financial accounts | No | |

## Ads declaration

**Contains ads:** **Yes** for monetized Play AAB (`optionalAdsEnabled=true`).  
Demand: **Yandex-only**. No AdMob ad-serving. No active UMP.

## Consent / processing (Phase 9.5 — do not overclaim)

| Topic | Actual behavior |
|-------|-----------------|
| Analytics | Independent durable toggle; ads continue if analytics denied |
| Personalization | Regional first-party control where mode requires it; maps to `setUserConsent` |
| Ads availability | No voluntary global ads kill switch |
| After personalization refuse | Ads may still request with `setUserConsent(false)`; **not** claimed consent-free |
| Play Billing `countryCode` | Ephemeral, Play-only, consent-UI gating; **not** persisted; **not** analytics; **not** physical jurisdiction |
| UNKNOWN | Availability-first; not treated as EEA solely as precaution |
| Certified CMP | Not required solely for Yandex-only demand; revisit if Google publisher demand added |

## Phase 9.6 analytics events (when AppMetrica allowed)

Allowlisted lifecycle names may include: `banner_requested`, `banner_loaded`, `banner_load_failed`, `banner_impression`, `banner_retry`, `interstitial_requested`, `interstitial_loaded`, `interstitial_shown`, `interstitial_impression`, `interstitial_dismissed`, `interstitial_failed` (+ existing coarse product events).  
Properties: store / format / placement / trigger / outcome / retry_attempt / error_category only.  
**Never:** schedule bodies, salary, notes, profile names, `countryCode`.

## Owner must still VERIFY before Console submit

1. Vendor Data Safety pages for exact shipped native versions (IDs / AAID / approximate location).  
2. Final Ads + Advertising ID form answers.  
3. Live privacy URLs after Landing deploy.  
4. Do not paste outdated F4 text that claimed “refuse → no SDK init” for EEA/UNKNOWN — superseded by Phase 9.5.
