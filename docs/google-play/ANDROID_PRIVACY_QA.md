# Android privacy QA — Phase 2.2

**Branch:** `feature/google-play-adaptation`  
**Date:** 2026-11-27  
**Device attached during session:** **none** (`adb devices` empty)  
**Network capture:** **PENDING**

Absence of logcat lines is **not** proof of absence of network traffic.

## Environment

| Item | Value |
|------|-------|
| Preferred emulator | FAST AVD / Pixel 4a API 35 |
| Metro | `$env:NODE_OPTIONS="--dns-result-order=ipv4first"`; `npx expo start --localhost --port 8081 --clear` |
| Ads during QA | Demo units only (`__DEV__`); optional `EXPO_PUBLIC_QA_DEMO_ADS=1` for Play channel override (**impossible when `__DEV__` is false**) |
| Production GP ads | Remain disabled (`optionalAdsEnabled: false`) |
| Yandex Ads SDK | 8.4.0 (not upgraded) |

## Manifest / native evidence (completed without device)

| Check | Result |
|-------|--------|
| `expo prebuild` GP app manifest | Location / overlay / legacy storage use `tools:node="remove"`; Yandex auto-init meta `false`; `allowBackup=false` |
| Merged **release** manifest | `docs/google-play/evidence/merged-manifest-googleplay-release.xml` — **0** location perms, **0** SYSTEM_ALERT_WINDOW, `allowBackup=false`, `AUTOMATIC_SDK_INITIALIZATION` present |
| Merged **debug** manifest | May retain SYSTEM_ALERT_WINDOW from `expo-dev-client` — expected for debug only |
| Gradle graph | Yandex `mobileads:8.4.0`; AppMetrica analytics; `play-services-ads-identifier`; `analytics-ad-revenue-admob-v23` revenue glue — **no AdMob serving SDK** |

## Scenario matrix

| ID | Scenario | Status |
|----|----------|--------|
| A | Fresh install before consent — `setUserConsent(false)`, location false, no optional init/ads/analytics | **PENDING** (no device) |
| B | Deny both — no banners/interstitials/app analytics | **PENDING** + covered by Jest gates |
| C | Grant ads / deny analytics — demo ads; no custom AppMetrica events; document ads-SDK telemetry | **PENDING** |
| D | Grant analytics / deny ads — analytics path; no ad requests | **PENDING** + Jest |
| E | Cold restart restores valid consent; no repeat dialog | **PENDING** + Jest persistence |
| F | Policy version mismatch forces re-consent; gates closed | Jest PASS; device **PENDING** |
| G | Withdraw mid-session — banners gone; events blocked | Jest + code guards; device **PENDING** |
| H | Clear local data — schedules gone; notifications cancelled; next launch pending | Jest PASS; device **PENDING** |
| I | Persistence failure — gates fail closed; no stale grant | Code + Jest partial-write; device **PENDING** |
| J | RuStore regression — calendar/salary/stats/reminders/PDF/backup; ad units preserved | Automated unit/validators PASS; UI device **PENDING** |
| K | Google Play — production ads disabled; production unit resolution null | Jest + validators PASS |

## How to complete PENDING items

1. Start Pixel 4a API 35 emulator; confirm `adb devices`.
2. Start Metro with IPv4-first DNS as above; verify `http://127.0.0.1:8081/status`.
3. Install debug client for `APP_STORE=rustore` then `googleplay` (rebuild native after store switch).
4. Capture Charles/mitm or `adb logcat` **plus** packet evidence for scenario A before tapping consent.
5. Exercise B–K with demo ads only; never production impressions.
6. Attach logs under `docs/google-play/evidence/` and flip statuses to PASS/FAIL.

## Explicit limitations

- Disabling application AppMetrica does **not** stop advertising-SDK embedded telemetry after ads init.
- AsyncStorage consent writes are not multi-key transactional; deny journal mitigates grant revival.
- `allowBackup=false` is not a universal D2D transfer kill-switch.
