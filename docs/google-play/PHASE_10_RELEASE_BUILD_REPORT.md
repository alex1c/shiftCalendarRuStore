# Phase 10 — Signed Google Play release AAB

**Status:** READY FOR GOOGLE PLAY CONSOLE UPLOAD
**Feature freeze:** active
**Upload / publish / main merge:** not performed

## Source integrity

| Check | Status | Evidence |
|-------|--------|----------|
| Approved release SHA | **PASS** | `11633569246c7a3aba15744d8a9794df877d1841` |
| Local == remote HEAD (at build start) | **PASS** | `feature/google-play-adaptation` |
| Working tree clean (at build start) | **PASS** | clean |
| Release config + signing props | **PASS** | `validate-release-config --store=googleplay` with `SHIFT_CALENDAR_SIGNING_PROPERTIES` set |

**Release tooling note (does not change app JS):** `scripts/validate-release-config.cjs` accepts prepared Google Play autolinking (Billing included while `.store-native-prepared` exists). Required for Phase 9.8 prepare workflow during AAB generation.

## Signing

| Item | Status | Notes |
|------|--------|-------|
| `SHIFT_CALENDAR_SIGNING_PROPERTIES` | **PASS** | `D:\secure\android-signing\shiftCalendarRuStore\signing.properties` |
| Keystore / alias | **PASS** | Existing `shift-calendar-release.jks` / `shift-calendar` (no new key generated) |
| Upload certificate SHA-256 | **PASS** | `A6:15:C2:0F:A6:1E:4A:70:46:70:3C:FF:E9:9F:E0:E5:86:1E:0D:C9:57:5B:AB:5A:14:06:FB:15:9A:25:F6:93` |
| Upload certificate SHA-1 | **PASS** | `0C:70:DC:27:8F:DD:F4:7D:70:11:C5:E8:C9:31:73:75:8B:A3:75:BE` |
| Derived universal APK apksigner | **PASS** | v2/v3 verify; SHA-256 digest matches upload cert |
| Google Play **App Signing** certificate | **OWNER ACTION** | Console holds app-signing key after enrollment; not available offline |
| Cross-store vs OPPO installed package | **NOT VERIFIED** | Device has leftover **DEBUGGABLE** `1.0.1` / signature `51ed3f60` on production package id — not the RuStore release upload cert |
| versionCode 4 Console free | **OWNER ACTION** | Planned `1.1.0` / `4`; confirm unused in Play Console before upload |

Upload key ≠ Play app-signing key once Play App Signing is enrolled.

## Artifact

| Field | Value |
|-------|-------|
| Absolute path | `D:\petProject\shiftCalendarRuStore\release-artifacts\google-play\shiftcalendar-googleplay-1.1.0-vc4-20261203-212921.aab` |
| Latest copy | `D:\petProject\shiftCalendarRuStore\release-artifacts\google-play\shiftcalendar-googleplay-latest.aab` |
| Size | 61 655 163 bytes |
| SHA-256 | `02DB1FEC79CBD044DBB8D3305D78AEDA10EF4303096B81AA6F70E84ADF38F6B3` |
| Package | `com.calculatorplatform.shiftcalendar` |
| versionName / versionCode | `1.1.0` / `4` |
| minSdk / targetSdk / compileSdk | 24 / 36 / 36 |

## Bundle / binary verification

| Check | Status | Evidence |
|-------|--------|----------|
| bundletool validate | **PASS** | `bundletool-all-1.18.1.jar validate` |
| Bundle ABIs | **PASS** | `arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64` present |
| Billing Library | **PASS** | merged meta `com.google.android.play.billingclient.version` = **8.3.0**; `com.android.vending.BILLING` |
| Active UMP / AdMob APPLICATION_ID | **PASS** (absent) | no UMP / AdMob APPLICATION_ID in merged manifest |
| AdMob ad-serving | **PASS** (absent) | Yandex-only ads path; AD_ID permission present via Yandex/identifier |
| Manual Yandex init | **PASS** | `AUTOMATIC_SDK_INITIALIZATION=false`, `APPMETRICA_EASY_INTEGRATION_ENABLED=false` |
| Backup | **PASS** | `android:allowBackup="false"` |
| QA package / QAConsentDiag / demo override | **PASS** (absent) | embedded `extra.storeId=googleplay`, `appVariant=production`; JS lacks `.qa` package / `[QAConsentDiag]` / `EXPO_PUBLIC_QA_DEMO_ADS` |
| Production Play units | **PASS** | JS contains `R-M-20020358` (Play production map) |
| Universal APK ZIP alignment | **PASS** | `zipalign -c -v 4` verification successful |
| ELF 16 KB page size (arm64 `.so`) | **PASS** | llvm-readobj: all 19 `lib/arm64-v8a/*.so` PT_LOAD Alignment ≥ 16384 |
| Billing-without-IAP | **EXTERNAL RISK** | unchanged |
| Billing response timeout | **NOT VERIFIED** | unchanged |

## Device smoke (OPPO)

| Check | Status | Notes |
|-------|--------|-------|
| Install release APK | **NOT VERIFIED** | Same `applicationId` as installed package; would overwrite device binary/data. Installed binary is debug 1.0.1, not proven RuStore release. **No install without owner approval.** |
| Production RuStore package preserved | **PASS** | Not uninstalled / not overwritten this phase |

## Owner actions (Russian)

1. **versionCode 4:** в Google Play Console убедиться, что versionCode **4** ещё не занят для `com.calculatorplatform.shiftcalendar`. Если занят — сообщить агенту новый свободный код (не загружать этот AAB).
2. **Play App Signing:** включить / проверить App Signing; зафиксировать SHA-256 **app signing** сертификата Google (отличается от upload-ключа выше).
3. **Загрузка:** загрузить AAB `shiftcalendar-googleplay-1.1.0-vc4-20261203-212921.aab` в закрытый тест только после пунктов 1–2.
4. **OPPO:** не ставить release APK поверх текущего `com.calculatorplatform.shiftcalendar` без явного решения (сейчас на устройстве debug 1.0.1). Для smoke — отдельное устройство/профиль или явное разрешение на замену.
5. **Data Safety / объявления:** вставить по `DATA_SAFETY_DRAFT.md` и `PLAY_CONSOLE_OWNER_INSTRUCTIONS_RU.md` (Ads=Yes, Advertising ID=Yes).

## Remaining gates

- **OWNER ACTION** — Console versionCode 4 + App Signing cert + upload
- **EXTERNAL RISK** — Billing without IAP
- **NOT VERIFIED** — Billing timeout; device release smoke; Play app-signing certificate fingerprint

**Verdict:** READY FOR GOOGLE PLAY CONSOLE UPLOAD
No publication performed. No main merge.
