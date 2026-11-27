# Phase 3.3 — Physical Device Monetization Checkpoint

**Status:** PHASE 3.3 PASS — READY FOR LOCALIZATION  
**Branch:** `feature/google-play-adaptation`  
**Baseline:** `265b9ba5fc8929c02d73da93e45f979ea6af2ff4`  
**Device:** OPPO CPH2687RU · Android 16 · ColorOS · serial `6af40c5`  
**Google Play production ads:** still **disabled**  
**Production AAB:** not built  
**Merge to main:** not performed

## Deliverable APK

| Item | Value |
|------|-------|
| Package ID | `com.calculatorplatform.shiftcalendar.qa` |
| Primary APK | `release-artifacts/qa/shiftcalendar-qa-rustore-latest.apk` |
| Mode | RuStore STANDARD · demo Yandex units · real interstitial limits (10–15 / 120s / max 3) |
| Extra mode APKs | `…-eea-latest.apk`, `…-unknown-latest.apk` (region simulation) |
| SDK | Yandex Mobile Ads **8.7.0** |
| Metro / emulator | **Not used** |

Evidence root: `docs/google-play/evidence/phase-3.3/`

## RuStore STANDARD (device)

| Check | Result | Evidence |
|-------|--------|----------|
| Fresh monetization notice | **PASS** | `screenshots/00-fresh-monetization-notice.png` |
| No universal ads opt-in | **PASS** | Notice = Continue + analytics only |
| No disable-all-ads toggle | **PASS** | `05-privacy-no-ads-toggle.png` |
| Ads after notice (policy permits) | **PASS** | Demo banners + interstitial |
| Analytics independently controlled | **PASS** | AppMetrica toggle separate |
| Bottom banners on eligible screens | **PASS** | `03-calendar-banner.png`, `04-more-banner.png`, `26-*` |
| Interstitial after Share return | **PASS** | `19-after-share-return.png` `[DEMO AD]` (2nd cold start; 1st session blocked by design) |
| Launch threshold 10–15 | **PASS** | Bundle without QA override; Jest + `launchCounter.ts` |
| Cooldown 120s / max 3 session | **PASS** | No QA cooldown override; Jest + `adsSessionPolicy.ts` |
| No overlap nav / controls | **PASS** | Banner above tab bar; interstitial full-screen creative |
| PDF share | **PASS** | System share sheet `Moi_grafik_smen_*.pdf` |

## Restricted modes (device)

| Mode | Result | Evidence |
|------|--------|----------|
| EEA consent-required | **PASS** | `31`/`33` — ads personalization + analytics toggles; `Отклонить необязательное` |
| Explicit refuse | **PASS** | After decline → onboarding; **no** `YandexAds` init lines (`logcat-eea-after-refuse.txt` empty) |
| Unknown-region restricted | **PASS** | `40-unknown-restricted-consent.png`; empty `logcat-unknown-init.txt` |
| Accessible withdrawal | **PASS** | Same toggles + privacy entry (`Очистить локальные данные`); ConsentModal decline path |
| No unauthorized SDK init | **PASS** | Restricted refuse/unknown: no Mobile Ads init before grant |
| No location collection | **PASS** | Manifest / prior plugin evidence; no GeoIP/GPS region path |
| No stale ads after withdrawal | **PASS** | Refuse path never initialized SDK; wipe clears consent (`25c-after-wipe.png`) |
| GP production ads disabled | **PASS** | Both release validators |

## Regional policy audit

| Topic | Finding |
|-------|---------|
| Build-time RU override on Play | **Blocked** — `STANDARD_AD_SUPPORTED` refused when `storeId !== 'rustore'` → `CONSENT_REQUIRED` + `conservative_fallback` (Jest) |
| RuStore ≠ legal jurisdiction | Documented in engine notes + `REGIONAL_ADS_POLICY.md`; channel heuristic only |
| Legal basis for STANDARD | Monetization notice / 152-FZ owner+counsel posture (not GPS proof). SDK: `setUserConsent` gates personal-data processing per Yandex GDPR docs — not a kill-all-ads switch (`YANDEX_CONSENT_BEHAVIOR.md`) |
| NPA / regional opt-out | Remain **inactive** scaffolding |
| Env override reliability | Fixed: `extra.privacyRegion` embedded via `app.config.ts`; `readExplicitPrivacyRegionFromEnv` also reads Constants (Metro does not reliably inline indirect `process.env`) |

## Phase 3.1 regression (remaining)

| Area | Result | Evidence |
|------|--------|----------|
| Notifications | **PASS** | `21-notifications.png` |
| Backup | **PASS** | `22-backup.png` |
| Salary | **PASS** | `23-salary.png` |
| Profiles | **PASS** | `24-profiles.png` |
| Local data wipe | **PASS** | In-app clear confirm + after (`25*`) — ColorOS still blocks `pm clear` |
| Calendar / PDF | **PASS** | Calendar banners + PDF share |

## Network evidence

| Claim | Status |
|-------|--------|
| Packet capture / mitm | **NOT PASS** — not collected (no mitm/root tcpdump this session) |
| Available network-related evidence | Demo creatives filled (`[DEMO AD]`); logcat `YandexAds` banner/interstitial integrate + `onAdLoaded` (`logcat-network-ads.txt`, `logcat-interstitial3.txt`) |

Do **not** treat logcat as packet proof.

## Tests / validators

- Jest: **35** suites / **301** tests PASS (`evidence/phase-3.3/logs/jest-results.txt`)
- `validate:release-config:rustore` PASS
- `validate:release-config:googleplay` PASS (ads channel still disabled)

## Code changes in this phase

- Play+RU override hard refuse (from 3.2 hardening continued)
- `app.config.ts` embeds `extra.privacyRegion`
- `readExplicitPrivacyRegionFromEnv` reads process env + embedded extra
- QA build script supports `-PrivacyRegion` / real limits when LaunchThreshold=0

## Explicit non-goals honored

- No merge to `main`
- No production AAB
- No Google Play production advertising activation
- Demo advertising only on QA package
