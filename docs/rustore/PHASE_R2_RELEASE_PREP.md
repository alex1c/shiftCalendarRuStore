# PHASE R2 — RuStore 1.1.0 final release preparation

**Branch:** `release/rustore-1.1.0`
**Source SHA:** `b10c2ce434bf2e8b20c05241c53881c6a8bede0b`
**Date:** 2026-12-04
**Google Play branch / AAB:** untouched (`1535abd`)

## Verdict

# NOT READY — confirmed blockers only

| Blocker | Detail |
|---------|--------|
| **Physical OPPO QA** | Device `CPH2687RU` **not connected** (`adb devices` empty). Fresh QA APK built but not installed / exercised on device. |

Production AAB **not generated** (gated on successful physical QA per Phase R2 brief).

---

## 1. Release configuration — PASS

| Check | Result |
|-------|--------|
| versionName / versionCode | 1.1.0 / 4 |
| package | `com.calculatorplatform.shiftcalendar` |
| APP_STORE=rustore | PASS (validators) |
| Yandex SDK | **8.7.0** |
| Banners | `R-M-20020358-3` |
| Share interstitial | `R-M-20020358-5` |
| Launch interstitial | `R-M-20020358-13` |
| Frequency 9.6–9.8.1 | unchanged (90s / 5 / 6–10 / retry 30-60-120) |
| Rewarded / kill switch | absent |
| Analytics independent | PASS (policy + code) |
| No Billing / UMP / AdMob serving | PASS (`exclude` + classpath on QA) |
| No GP units in RuStore active map | PASS |
| validate:release-config rustore/googleplay | PASS |
| Jest | **98 suites / 676 tests PASS** |
| TypeScript | PASS |

## 2. Fresh RuStore QA APK — built; device QA pending

| Item | Value |
|------|--------|
| Path | `release-artifacts/qa/shiftcalendar-qa-rustore-demo-default-npa0-20261204-172343.apk` |
| Latest | `release-artifacts/qa/shiftcalendar-qa-rustore-latest.apk` |
| Package | `com.calculatorplatform.shiftcalendar.qa` |
| versionName / versionCode | 1.1.0 / 4 |
| Source SHA | `b10c2ce434bf2e8b20c05241c53881c6a8bede0b` |
| SHA-256 | `8CD5B2FE334CA84223156F9AD175AAD460328EA189D00454934A1EFEE197502E` |
| Size | 88,111,917 bytes |
| Ads | **demo** units (routine physical QA) |
| Classpath | no UMP / AdMob serving; Billing excluded (RuStore) |
| Device evidence | **NONE** — OPPO not attached |

Install when device is online (does not overwrite production):

```text
adb install -r release-artifacts/qa/shiftcalendar-qa-rustore-demo-default-npa0-20261204-172343.apk
```

## 3. Upgrade / migration

| Kind | Result |
|------|--------|
| Automated synthetic 1.0.2→1.1.0 fixtures | **PASS** — `tests/storage/rustore-1.0.2-upgrade.test.ts` (profiles, overrides, salary, notifications) |
| Prior production AAB signing | **PASS** — 1.0.2/vc3 cert SHA-256 matches `shift-calendar` keystore |
| Real in-place production upgrade on OPPO | **NOT RUN** — requires owner permission + device; distinct from automated fixtures |

## 4. Listing / privacy

| Asset | Status |
|-------|--------|
| Ready-to-paste RU texts | `docs/rustore-listing.md` |
| Icon | `assets/icon_gpt.png` (unchanged) |
| Screenshots RU 01–08 | Reuse OK — no Google Play badges observed on sampled calendar/widgets/export shots; ASCII scan clean |
| Privacy | Live `https://forest-music.ru/privacy/shiftcalendar/ru.html` — covers widgets, PDF/PNG/ICS, Yandex ads, independent analytics, no kill switch, RuStore without Play Billing country — **accurate for this release** |

## 5. Production AAB

**Not built.** Waiting on physical QA gate.

## 6. Remaining owner actions

1. Connect OPPO CPH2687RU (USB debugging).
2. Install QA `.qa` APK above; complete the physical checklist (calendar, today, templates, 3 widgets, compare, salary, exports, backup, notifications, RU UI, banners, share/launch interstitial with demo units, protected screens, analytics off + ads on).
3. After PASS physical QA — authorize production AAB build (same branch/SHA or fast-forward tip).
4. Upload AAB + listing texts/screenshots to RuStore Console.
5. Do not merge to main / publish without explicit approval.

## Revenue baseline (carry-forward from R1)

2026-11-05 → 2026-12-04: total **RUB 736.37**; banner `-3` 639.08; interstitial `-5` 62.94. Unit `-13` had no baseline traffic.
