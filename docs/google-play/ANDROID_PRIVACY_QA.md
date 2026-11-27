# Android privacy QA — Phase 3.1 update

**Branch:** `feature/google-play-adaptation`  
**Baseline for 3.1:** `3e781aacaa19920e4b3453abb5e0766b033237c6`  
**Device:** OPPO CPH2687RU · Android 16 · ColorOS  
**QA package:** `com.calculatorplatform.shiftcalendar.qa`  
**Yandex Ads SDK:** **8.7.0**  
**Ads during QA:** Demo units only  
**Production GP ads:** disabled  
**Network capture:** **PENDING** (no mitm); pre-consent logcat ≠ packet proof

## Environment

| Item | Value |
|------|-------|
| ADB | `C:\Users\alex1\AppData\Local\Android\Sdk\platform-tools\adb.exe` |
| Strategy | Standalone QA APK with embedded bundle (no Metro) |
| Build script | `scripts/build-qa-apk.ps1` |
| Emulator | **Not used** (owner correction: physical device only) |

## Manifest / native evidence

| Check | Result |
|-------|--------|
| Merged QA release manifest | `evidence/phase-3.1/merged-manifest-qa-release.xml` |
| Location perms | **0** |
| SYSTEM_ALERT_WINDOW | **0** |
| AUTOMATIC_SDK_INITIALIZATION | `false` |
| Gradle | `mobileads:8.7.0`; no AdMob serving; no mediation adapters |
| Runtime | `Yandex Mobile Ads 8.7.0 initialized successfully` after ads consent |

## Scenario matrix

| ID | Scenario | Status |
|----|----------|--------|
| A | Fresh install before consent | **PASS** (device) — `screenshots/00-launch.png` |
| B | Deny both | **PASS** (device) — Back → decline; onboarding ad-free |
| C | Grant ads / deny analytics | **PASS** (device) — demo banners; analytics off |
| D | Grant analytics / deny ads | **PENDING device** — Jest gates PASS |
| E | Cold restart restores consent | **PASS** (device) |
| F | Policy version mismatch | Jest PASS; device not re-forced |
| G | Withdraw mid-session | **PARTIAL** — UI present; full post-ad withdraw not completed |
| H | Clear local data | **BLOCKED** on ColorOS `pm clear`; in-app wipe not re-run |
| I | Persistence failure | Jest PASS |
| J | RuStore product smoke | **PASS** (device) |
| K | Google Play production ads off | **PASS** — validators + Jest |

## Defect fixed during QA

Consent modal actions were clipped on this device (no scroll). Fixed in `src/privacy/ConsentModal.tsx` with bounded `ScrollView`.

## Explicit limitations

- Disabling AppMetrica does not stop ads-SDK embedded telemetry after ads init.  
- Logcat ≠ network proof.  
- ColorOS may block `adb shell pm clear` without elevated rights.
