# Ads + privacy runtime QA — Phase 3.3

**Device:** OPPO CPH2687RU · Android 16 · ColorOS · `adb` serial `6af40c5`  
**Build:** standalone QA APK `com.calculatorplatform.shiftcalendar.qa`  
**SDK:** Yandex Mobile Ads **8.7.0** · demo units only  
**GP production channel:** closed  
**Network packet capture:** **NOT PASS** (no mitm). Available evidence = demo creatives + SDK logcat only.

Screenshots: `docs/google-play/evidence/phase-3.3/screenshots/`  
Logs: `docs/google-play/evidence/phase-3.3/logs/`  
Report: `PHASE_3_3_REPORT.md`

## Install (owner)

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
& $adb install -r .\release-artifacts\qa\shiftcalendar-qa-rustore-latest.apk
& $adb shell monkey -p com.calculatorplatform.shiftcalendar.qa -c android.intent.category.LAUNCHER 1
```

Rebuild STANDARD (real limits):  
`.\scripts\build-qa-apk.ps1 -Store rustore -LaunchThreshold 0 -InterstitialCooldownMs -1`

Region simulation (embeds `extra.privacyRegion`):  
`.\scripts\build-qa-apk.ps1 -Store rustore -PrivacyRegion EEA -SkipPrebuild`  
`.\scripts\build-qa-apk.ps1 -Store rustore -PrivacyRegion UNKNOWN -SkipPrebuild`

## Banner visual QA (Phase 3.3)

| Screen | Shot | Banner | Notes |
|--------|------|--------|-------|
| Calendar | `03-calendar-banner.png` | Demo sticky | Above tabs; three-button OK |
| More | `04-more-banner.png` | Demo | |
| Today / Stats | `26-banner-*` | Demo (when on tab) | ColorOS charging overlay may spoil dumps |
| Notifications | `21-notifications.png` | Eligible chrome | |
| Backup | `22-backup.png` | | |
| Salary | `23-salary.png` | | |
| Profiles | `24-profiles.png` | | |
| Privacy | `05-privacy-no-ads-toggle.png` | **None** (protected / notice copy) | No disable-all-ads |
| Onboarding / Learning | protected | **None** | |

## Interstitial runtime

| Check | Result | Evidence |
|-------|--------|----------|
| First-launch session blocks interstitial | **PASS** (by design) | Fresh install share attempt |
| PDF + system Share | **PASS** | Share sheet with `Moi_grafik_smen_*.pdf` |
| Opportunity after return (2nd+ launch) | **PASS** | `19-after-share-return.png` `[DEMO AD]` |
| Launch threshold 10–15 | **PASS** | No `EXPO_PUBLIC_QA_LAUNCH_THRESHOLD` in deliverable APK |
| Cooldown 120s / max 3 | **PASS** | No QA cooldown override; Jest |

## Store / regional isolation

- RuStore STANDARD: notice → ads; analytics toggle only.  
- EEA / UNKNOWN: consent-required UI; refuse → **no** YandexAds init.  
- `EXPO_PUBLIC_PRIVACY_REGION=RU` on Google Play **cannot** unlock STANDARD (engine + Jest).  
- QA APK cannot enable production GP demand (`EXPO_PUBLIC_APP_VARIANT=qa` → demo only).

## Phase 2.2 / 3.1 carry-forward

See `ANDROID_PRIVACY_QA.md` for updated scenario matrix (H wipe now device-PASS via in-app clear).
