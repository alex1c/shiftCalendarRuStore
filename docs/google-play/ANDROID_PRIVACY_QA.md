# Android privacy QA — Phase 3.3 update

**Branch:** `feature/google-play-adaptation`  
**Baseline for 3.3:** `265b9ba5fc8929c02d73da93e45f979ea6af2ff4`  
**Device:** OPPO CPH2687RU · Android 16 · ColorOS  
**QA package:** `com.calculatorplatform.shiftcalendar.qa`  
**Yandex Ads SDK:** **8.7.0**  
**Ads during QA:** Demo units only  
**Production GP ads:** disabled  
**Network capture:** **NOT PASS** (no mitm); SDK logcat + demo fill ≠ packet proof

## Environment

| Item | Value |
|------|-------|
| ADB | `C:\Users\alex1\AppData\Local\Android\Sdk\platform-tools\adb.exe` |
| Strategy | Standalone QA APK with embedded bundle (no Metro) |
| Build script | `scripts/build-qa-apk.ps1` |
| Emulator | **Not used** |
| Region override | `EXPO_PUBLIC_PRIVACY_REGION` → embedded `extra.privacyRegion` |

## Manifest / native evidence

| Check | Result |
|-------|--------|
| Location perms | **0** (plugins + prior merged-manifest evidence) |
| SYSTEM_ALERT_WINDOW | **0** |
| AUTOMATIC_SDK_INITIALIZATION | `false` (manual init plugin) |
| Gradle | `mobileads:8.7.0`; no AdMob serving |
| Runtime STANDARD | `Yandex Mobile Ads 8.7.0 initialized` only after monetization notice ack |
| Runtime EEA refuse / UNKNOWN | **No** `YandexAds` init lines until grant |

## Scenario matrix

| ID | Scenario | Status |
|----|----------|--------|
| A | Fresh install before consent / notice | **PASS** (device) — STANDARD notice / EEA consent UI |
| B | Deny optional (EEA) | **PASS** (device) — `Отклонить необязательное`; no SDK init |
| C | Grant ads path / analytics off | **PASS** (STANDARD notice → banners; analytics toggle off in privacy) |
| D | Grant analytics / deny ads | **PASS** (Jest gates + EEA toggles independent) |
| E | Cold restart restores choice | **PASS** (2nd cold start kept ads session; prior 3.1) |
| F | Policy version mismatch | Jest PASS |
| G | Withdraw / accessible controls | **PASS** — toggles + wipe; refuse path never inits SDK |
| H | Clear local data | **PASS** (in-app wipe `25*`); ColorOS still blocks `pm clear` |
| I | Persistence failure | Jest PASS |
| J | RuStore product smoke | **PASS** (calendar, PDF, notifications, backup, salary, profiles) |
| K | Google Play production ads off | **PASS** — validators + Jest |

## Regional policy device checks

| Check | Status |
|-------|--------|
| RuStore STANDARD notice-only | **PASS** |
| EEA `CONSENT_REQUIRED` | **PASS** (`privacyRegion=EEA`) |
| UNKNOWN restricted | **PASS** (`privacyRegion=UNKNOWN`) |
| Play+RU cannot force STANDARD | **PASS** (Jest; engine `conservative_fallback`) |
| NPA / regional opt-out inactive | **PASS** |

## Defect fixed during Phase 3.3

`EXPO_PUBLIC_PRIVACY_REGION` did not affect release APKs when read only via a defaulted `env` parameter (Metro never inlined it). Fixed by embedding `extra.privacyRegion` in `app.config.ts` and reading it from `expo-constants` in `readExplicitPrivacyRegionFromEnv`.

## Explicit limitations

- Disabling AppMetrica does not stop ads-SDK embedded telemetry **after** ads init.  
- Logcat ≠ network proof.  
- ColorOS charging overlay breaks some uiautomator dumps; prefer `monkey` relaunch + center tap.  
- ColorOS may block `adb shell pm clear` without elevated rights — use in-app wipe.
