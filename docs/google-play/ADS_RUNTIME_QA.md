# Ads + privacy runtime QA — Phase 3.1

**Device:** OPPO CPH2687RU · Android 16 · ColorOS · `adb` serial `6af40c5`  
**Build:** standalone QA APK `com.calculatorplatform.shiftcalendar.qa`  
**SDK:** Yandex Mobile Ads **8.7.0** · demo units only  
**GP production channel:** closed  
**Network packet capture:** **PENDING**

Screenshots: `docs/google-play/evidence/phase-3.1/screenshots/`  
Logs (sanitized excerpts): `docs/google-play/evidence/phase-3.1/logs/`

## Phase 2.2 scenarios A–K

See updated `ANDROID_PRIVACY_QA.md`. Device-executed: A, B, C, E, J, K. Jest-backed: F, I. Partial/blocked: D, G, H. Network: PENDING.

## Banner visual QA

| Screen | Shot | Banner | Notes |
|--------|------|--------|-------|
| Calendar | `13-calendar-demo-banner-clean.png` | Demo sticky | Above tabs; three-button OK |
| Today | `14-today-banner.png` | Demo | |
| Statistics | `15-stats-banner.png` | Demo | |
| More | `16-more-banner.png` | Demo | |
| Profiles | `23-profiles-banner.png` | Demo | |
| MySchedule | `17-myschedule.png` | Demo | |
| Salary | `18-salary.png` | Demo | Form + save above banner |
| SalarySettings | via Salary form / `18` | Demo | Dedicated nav shot soft |
| Notifications | `19-notifications.png` | Demo | |
| Backup | `20-backup.png` | Demo | |
| EditDay | soft / calendar day select | — | Day tap kept calendar chrome; full editor follow-up optional |
| About | `21-about.png` | Demo | |
| Learning | `22-learning-protected.png` | **None** | Protected |
| Privacy | `10-privacy-protected-no-banner.png` | **None** | Protected |
| Onboarding | `04-onboarding-no-banner.png` | **None** | |

Keyboard hide-banner: not fully exercised on device this session (**PARTIAL**).  
Gesture navigation: **PENDING** (device stayed on three-button).

## Interstitial runtime

| Check | Result | Evidence |
|-------|--------|----------|
| No interstitial before Share | **PASS** | `29-system-share-or-pdf.png` |
| PDF + system Share | **PASS** | same |
| Opportunity after return | **PASS** | `30-post-share-interstitial.png` `[DEMO AD]` |
| Duplicate surprise delay | Not observed | |
| Launch threshold accel | PARTIAL | threshold=2; SDK interstitial integrate logged; creative not uniquely attributed |
| Cooldown / session cap | Jest + QA cooldown override | |

## Store isolation

- RuStore production IDs unchanged in source.  
- GP IDs `-7…-12` configured; `optionalAdsEnabled=false`; production resolution null (Jest/validators).  
- QA APK cannot enable production GP demand (`EXPO_PUBLIC_APP_VARIANT=qa` → demo only).

## Install instructions (owner)

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
& $adb install -r .\release-artifacts\qa\shiftcalendar-qa-rustore-latest.apk
& $adb shell monkey -p com.calculatorplatform.shiftcalendar.qa -c android.intent.category.LAUNCHER 1
```

Rebuild: `.\scripts\build-qa-apk.ps1 -Store rustore`
