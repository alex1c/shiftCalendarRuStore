# PHASE R1 — RuStore 1.1.0 release preparation

**Branch:** `release/rustore-1.1.0`
**Base SHA:** `11633569246c7a3aba15744d8a9794df877d1841`
**Date:** 2026-12-04
**Scope:** RuStore release prep only. No production AAB until versionCode confirmed.
**Google Play branch / AAB:** untouched.

## Configuration

| Item | Value |
|------|--------|
| versionName | `1.1.0` (pending Console confirmation) |
| versionCode | `4` (pending Console confirmation; prior published evidence = 3) |
| package | `com.calculatorplatform.shiftcalendar` |
| APP_STORE | `rustore` |
| Signing | existing `shift-calendar` keystore / alias |
| Privacy | `https://forest-music.ru/privacy/shiftcalendar/ru.html` |
| SDK | Yandex Mobile Ads **8.7.0** |
| Rewarded | not implemented |
| GP units `-7…-12` | unchanged / unused on RuStore |

## Final RuStore ad unit mapping (owner-approved 2026-12-04)

| Placement | Unit | Notes |
|-----------|------|--------|
| All eligible banners | `R-M-20020358-3` | Do not reactivate `-1`, `-2`, `-4` |
| Share-return interstitial | `R-M-20020358-5` | |
| Periodic launch interstitial | `R-M-20020358-13` | New dedicated unit; commercial fill not yet verified |
| Rewarded | `R-M-20020358-6` | Reserved only — no UI |

Frequency policy (unchanged Phase 9.6–9.8.1): banner retry 30/60/120 (max 3); cold-launch 6–10; shared interstitial cooldown **90s**; shared session cap **5**; protected screens; lifecycle analytics; impression gate; init generation safety. Share and launch share the same cooldown and session counter.

## Revenue baseline (for post-release comparison)

**Window:** 2026-11-05 → 2026-12-04 (30 days, owner Yandex cabinet)

| Metric | Value |
|--------|--------|
| Total revenue | **RUB 736.37** |
| Main banner `-3` | RUB 639.08 · 16,194 requests · 15,881 impressions |
| Interstitial `-5` | RUB 62.94 · 80 requests · 78 impressions |
| Banner effective / 1,000 impressions | RUB 40.24 |
| Interstitial effective / 1,000 impressions | RUB 806.92 |

Unit `-13` had no traffic in this baseline (created at mapping approval).

## Previous production artifact

| Item | Evidence |
|------|----------|
| File | `release-artifacts/shift-calendar-1.0.2-3.aab` |
| version | 1.0.2 / versionCode 3 |
| Cert SHA-256 | `A6:15:C2:0F:A6:1E:4A:70:46:70:3C:FF:E9:9F:E0:E5:86:1E:0D:C9:57:5B:AB:5A:14:06:FB:15:9A:25:F6:93` |
| Keystore match | **PASS** (same alias `shift-calendar`) |

OPPO debug/QA packages are **not** upgrade evidence.

## Upgrade compatibility

Synthetic Jest: `tests/storage/rustore-1.0.2-upgrade.test.ts` — profiles, overrides, salary, notifications preserved on schema v3.
Device upgrade of the production package on the owner OPPO: **deferred** pending owner approval (do not overwrite).

## QA APK (demo units, separate package)

| Item | Value |
|------|--------|
| Path | `release-artifacts/qa/shiftcalendar-qa-rustore-demo-default-npa0-20261204-163241.apk` |
| Latest | `release-artifacts/qa/shiftcalendar-qa-rustore-latest.apk` |
| Package | `com.calculatorplatform.shiftcalendar.qa` |
| versionName / versionCode | 1.1.0 / 4 |
| SHA-256 | `3E87BCACF816EB1C65210AC3AE806AF2E6A60FBEE4373CF775D3E26C2CC15538` |
| Ads | Yandex **demo** units for routine physical QA |

## Automated verification

| Check | Result |
|-------|--------|
| Jest | PASS (re-run after final mapping) |
| TypeScript | PASS |
| ESLint | PASS (pre-existing array-type warnings only) |
| validate:release-config rustore/googleplay | PASS |
| prepare-store-native rustore | PASS (exclude UMP + Billing) |

## Listing

Ready-to-paste RU copy: `docs/rustore-listing.md`
Screenshots: reuse `release-artifacts/google-play/screenshots/ru/01–08`.

## Owner actions remaining

1. Confirm RuStore Console latest versionCode (expect 3 → next 4).
2. Optional: verify commercial fill on `-13` (VPN/bounded) before or after release.
3. Approve production-package upgrade install on OPPO (or alternate device).
4. Paste listing + screenshots; authorize production AAB when versionCode confirmed.
