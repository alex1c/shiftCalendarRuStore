# Phase 3.1 — Android advertising & privacy runtime checkpoint

**Status:** PHASE 3.1 PASS WITH CONDITIONS — READY FOR LOCALIZATION  
**Branch:** `feature/google-play-adaptation`  
**Baseline:** `3e781aacaa19920e4b3453abb5e0766b033237c6`  
**Device:** OPPO CPH2687RU · Android 16 · ColorOS · serial `6af40c5`  
**Yandex Mobile Ads:** **8.7.0** (resolved Gradle `com.yandex.android:mobileads:8.7.0`)

Google Play production advertising remains **disabled**.

## Build under test

| Item | Value |
|------|-------|
| Package ID | `com.calculatorplatform.shiftcalendar.qa` |
| Production package preserved | `com.calculatorplatform.shiftcalendar` (side-by-side install verified) |
| APK | `release-artifacts/qa/shiftcalendar-qa-rustore-latest.apk` (~87 MB) |
| Variant | `APP_VARIANT=qa` + embedded JS (no Metro / no Dev Client runtime) |
| Ads | Yandex **demo** units only (`EXPO_PUBLIC_APP_VARIANT=qa`) |
| Store channel in APK | RuStore map + demo units; GP production channel still false in source |
| Signing | Debug keystore (QA only) |
| Analytics | `EXPO_PUBLIC_APPMETRICA_API_KEY` empty for QA |
| QA accelerators | launch threshold pin `2`; interstitial cooldown `5000` ms — compile-time, production-impossible |

Build: `scripts/build-qa-apk.ps1`

## Native SDK evidence

| Check | Result |
|-------|--------|
| Resolved SDK | `mobileads:8.7.0` — `docs/google-play/evidence/phase-3.1/gradle-deps-excerpt.txt` |
| Yandex Maven | `https://ads.maven.yandex.net/` in `android/build.gradle` |
| AdMob serving SDK | **Absent** (`play-services-ads:` not in graph) |
| Mediation adapters | **Absent** (`mobileads-mediation` not in graph) |
| GMS helper | `play-services-ads-identifier` present (AAID helper, not AdMob demand) |
| AppMetrica | Embedded analytics + ad-revenue glue modules (not AdMob serving) |
| Manual init meta | `com.yandex.mobile.ads.AUTOMATIC_SDK_INITIALIZATION=false` |
| Location permissions | **None** in merged QA release manifest |
| SYSTEM_ALERT_WINDOW | **None** in merged QA release manifest |
| allowBackup | `true` on RuStore/QA channel (GP plugin still sets `false` for googleplay production) |
| Runtime log | `Yandex Mobile Ads 8.7.0 initialized successfully` |

Manifest copy: `docs/google-play/evidence/phase-3.1/merged-manifest-qa-release.xml`

## Privacy runtime matrix (device)

| ID | Scenario | Result |
|----|----------|--------|
| A | Fresh install / pending consent | **PASS** — consent modal; both toggles off; `00-launch.png` |
| B | Deny both | **PASS** — system Back → `declineOptional`; onboarding without banners |
| C | Grant ads / deny analytics | **PASS** — privacy toggles; demo banners appear; `11`/`13` |
| D | Grant analytics / deny ads | **NOT DEVICE-EXECUTED** this session (Jest covered) |
| E | Cold restart restores consent | **PASS** — force-stop + relaunch kept schedule + ads |
| F | Policy version mismatch | **Jest PASS** — not re-forced on device |
| G | Withdraw mid-session | **PARTIAL** — UI path present; full withdraw+banner-gone not re-run after interstitial |
| H | Clear local data | **BLOCKED** — ColorOS denies `pm clear` without elevated permission; in-app wipe not re-run |
| I | Persistence failure | **Jest PASS** |
| J | Product regression smoke | **PASS** — onboarding, calendar, today, stats, more, salary form, notifications, backup, about, PDF share |
| K | GP production ads disabled | **PASS** — validators + Jest; QA APK uses demo only |

## Ads runtime

### Banners

Eligible screens captured under `docs/google-play/evidence/phase-3.1/screenshots/` with sticky demo banners above the tab bar (Calendar/Today/Stats/More/MySchedule/Salary/Notifications/Backup/About/Profiles).

Protected: Learning **no banner** (`22-learning-protected.png`); Privacy **no banner** (`10-privacy-protected-no-banner.png`); Onboarding **no banner**.

Three-button navigation: exercised throughout. Gesture navigation: **not switched** on device this session (**PENDING**).

### Share interstitial

| Step | Result |
|------|--------|
| PDF generation | **PASS** — `Moi_grafik_smen_2026-11.pdf` |
| System Share sheet | **PASS** — `29-system-share-or-pdf.png` (no interstitial underneath yet) |
| After dismiss/return | **PASS** — demo interstitial `30-post-share-interstitial.png` (`[DEMO AD]`) |
| Before Share | **PASS** — not shown |

### Launch threshold

QA pin `EXPO_PUBLIC_QA_LAUNCH_THRESHOLD=2`. Cold force-stops recorded; SDK interstitial integration logged. Dedicated launch-threshold creative screenshot not isolated from share path (**PARTIAL** — logic + Jest covered; visual attribution soft).

## Network evidence

| Layer | Result |
|-------|--------|
| Pre-consent logcat | Only `ReactNativeJS: Running "main"` — no YandexAds init lines before grant |
| Post-consent logcat | `Yandex Mobile Ads 8.7.0 initialized` + banner/interstitial integration |
| Packet / TLS capture | **PENDING** — no mitm/certificate install; logcat alone is **not** network proof |

## Defects fixed in 3.1

1. **P0/P1 — Consent actions unreachable on OPPO Android 16**  
   `ConsentModal` lacked a bounded `ScrollView`; save/decline clipped below the fold. Fixed with `useWindowDimensions` + scroll max height.

2. **QA APK packaging**  
   Separate `applicationId` via `withQaApplicationId` (namespace unchanged for BuildConfig). Internal QA compile-time gates for demo ads / accelerators.

## Automated tests

- Phase 2.2: 33 suites / 283 tests  
- Phase 3: 33 suites / 285 tests  
- Phase 3.1: **34 suites / 292 tests**  

Delta explained by `tests/ads/qa-build-gates.test.ts` (+6) and one extra consent override case — not artificial inflation.

TypeScript / Jest / both release validators: **PASS** (run with QA env vars cleared).

## Remaining conditions / owner actions

1. Confirm Yandex dashboard `app-ads.txt` verification.  
2. Optional: packet-level pre-consent network capture (owner-approved tooling).  
3. Re-run in-app local data wipe + consent withdraw after interstitial on device.  
4. Gesture-navigation pass (switch ColorOS nav mode).  
5. When ready: enable GP `optionalAdsEnabled` (separate decision — not done here).  
6. Watch RN Bridgeless `EventEmitter.receiveEvent` warnings on banner `onAdLoaded` (fill still works) — P2.

## Out of scope (unchanged)

Localization · production AAB · merge to main · GP production ads · paid CMP · AdMob.
