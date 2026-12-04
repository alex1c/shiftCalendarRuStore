# PHASE R1 — RuStore 1.1.0 release preparation

**Branch:** `release/rustore-1.1.0`
**Base SHA:** `11633569246c7a3aba15744d8a9794df877d1841`
**Date:** 2026-12-04
**Scope:** RuStore release prep only. No production AAB. No publication. No main merge.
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
| Ads active units | banner `-3`, interstitial `-5` |
| Logical map | `RS_BANNER_*` / `RS_INTERSTITIAL_*` → `-3` / `-5` until owner mapping |
| GP units `-7…-12` | unchanged / unused on RuStore |
| Rewarded | not implemented |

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
| Ads | Yandex demo units (no commercial impression farming) |

## Automated verification

| Check | Result |
|-------|--------|
| Jest | 98 suites / 675 tests PASS |
| TypeScript | PASS |
| ESLint | PASS (3 pre-existing array-type warnings) |
| validate:release-config rustore/googleplay | PASS |
| prepare-store-native rustore | PASS (exclude UMP + Billing) |

## Listing

Ready-to-paste RU copy: `docs/rustore-listing.md`
Screenshots: reuse `release-artifacts/google-play/screenshots/ru/01–08`.

## Owner actions remaining

1. Confirm RuStore Console latest versionCode (expect 3 → next 4).
2. Inspect Yandex units `-1…-6`; decide whether new blocks are required.
3. Provide final ad-unit mapping before production AAB.
4. Approve production-package upgrade install on OPPO (or alternate device).
5. Paste listing + screenshots; publish when ready.
