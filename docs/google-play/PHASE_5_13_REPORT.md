# Phase 5.13 — Consolidated Android Physical QA

**Verdict: PHASE 5.13 COMPLETE WITH CONDITIONS — PHYSICAL QA ACCEPTABLE.**

Phase 6 preparation **may begin**. Checkpoint B formal acceptance remains pending (B-05 not closed). Production release approval remains pending. Network packet capture remains **NOT PASS**. Google Play production ads remain **disabled**.

## Identity

| Item | Value |
|------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `e693257881152ad1fd1c0e86b710e4e09febdd86` |
| Implementation (fix) | export-cache `versionName` + QA launch activity path + gradle regression test |
| Device | OPPO CPH2687RU, Android 16, serial `6af40c5` (authorized) |
| QA package | `com.calculatorplatform.shiftcalendar.qa` |
| QA APK | `release-artifacts/qa/shiftcalendar-qa-rustore-20261201-162224.apk` |
| QA size / SHA-256 | 87 902 756 bytes / `C915F3083B97CA604C3511B100126455B634F2BE0F22596DAFA3598070426DB9` |
| Production preserved | Yes — `com.calculatorplatform.shiftcalendar` v1.0.1, lastUpdate **2026-10-20** |

## Concrete defect fixed during QA

First QA assemble failed:

`Failed configuring :export-cache-locations` → `android.defaultConfig.versionName is not defined`.

Fix: add `defaultConfig { versionCode 1; versionName "1.0.0" }` in `modules/export-cache-locations/android/build.gradle` (mirrors `shift-calendar-widget`). Regression: `tests/native/export-cache-locations-gradle.test.ts`.

Also corrected QA install launcher in `scripts/build-qa-apk.ps1` to  
`com.calculatorplatform.shiftcalendar.qa/com.calculatorplatform.shiftcalendar.MainActivity`.

Native compile after fix: `:export-cache-locations:compileReleaseKotlin` and full `assembleRelease` **SUCCESS**. Autolinking detects `ExportCacheLocationsModule`.

## Automated gates (actual exits)

| Check | Result | Exit |
|-------|--------|------|
| TypeScript `tsc --noEmit` | Passed | 0 |
| Full Jest `--runInBand --watch=false` | **79** suites, **582** tests passed | 0 |
| ESLint | 0 errors; **4** existing warnings | 0 |
| RuStore release validator | Passed; signing skipped | 0 |
| Google Play release validator | Passed; **production ads disabled**; signing skipped | 0 |
| Expo Android autolinking search | `export-cache-locations` / `ExportCacheLocationsModule` | 0 |
| Working-tree `git diff --check` | Passed | 0 |
| `git diff --check 7bfa58f29eebb3bdae0255fa1296e49da87ad2f2..HEAD` | Passed | 0 |
| Targeted export registry/lifecycle Jest | 4 suites / 35 tests | 0 |
| Salary Checkpoint B Jest | 4 suites / 58 tests | 0 |
| i18n catalog/currency/plural parity | 3 suites / 16 tests | 0 |

ESLint warnings (preserved): `consent-context.tsx:262` hook deps; `Array<T>` at banner-placements/golden-vectors/setup. Signing: **SKIPPED** (`SHIFT_CALENDAR_SIGNING_PROPERTIES` unavailable).

## Verification matrix

| Feature | Expected | Actual | Evidence | Result | Remaining limitation |
|---------|----------|--------|----------|--------|----------------------|
| Native export-cache compile | Autolink + Kotlin compile | Module listed; `compileReleaseKotlin` OK | build-v2.log; autolink | **PASS** | — |
| QA APK identity | `.qa`, embedded JS, demo ads | Installed; `[Demo Ad]`; no Metro | QA_APK_PROVENANCE.md; screens | **PASS** | — |
| Production preservation | Untouched data/package | prod lastUpdate 2026-10-20 | dumpsys | **PASS** | — |
| Cold launch / tabs | Calendar/Today/Stats/More | Navigated; demo banner; safe area OK | 02–05, 17–18 | **PASS** | — |
| Profiles create/switch | Two profiles | `Я` 2/2 + `QACont` Continental | 30-profiles-ready.png | **PASS** | — |
| Templates 2/2…Continental | Names/cycles visible | All ten searched under Все | 110-tpl-*.png | **PASS** | Exhaustive math = Jest only |
| Continental 8h clocks | 06–14 / 14–22 / 22–06 | Morning **06:00–14:00** UI; afternoon **14:00–22:00** on compact widget; night labeled Ночная / 8h cycle | 33, 41, 56-home-widgets | **PASS** | Exact **22:00–06:00** string not captured in one night-cell sheet; source + widget afternoon + 8h catalog corroborated |
| Widgets Small/Compact/Monthly | Providers + content | Three QA providers hosted on Nova; compact+monthly screenshots; clear after wipe; empty copy after wipe | dumpsys; 56; 132 | **PASS with conditions** | Full picker resize/reconfigure/deep-link multi-binding **owner** actions partially exercised; production widgets not modified |
| Force-stop widgets | Persist until wipe | Hosted after force-stop; cleared after wipe | 120; 132 | **PASS** | — |
| Schedule compare | Two profiles; month stats; sick≠common off | QACont vs Я; counts 4/12/12/3; legend | 53–55 | **PASS** | Compare PNG share not re-run after wipe |
| PDF export + share | Share sheet; no interstitial on sheet | `Moi_grafik_smen_qacont_2026-12.pdf` 68KB; sheet OK | 71 | **PASS** | Full PDF visual open **partial** (share preview pages) |
| PNG export | Preview + share; no ads in export | Preview calendar; share 1 image | 82–83 | **PASS** | — |
| ICS export | Valid file share | `shift_schedule_qacont_…ics` 7KB | 80 | **PASS** | External calendar **import NOT VERIFIED** (no owner-approved install) |
| Share-return ads | After return; demo; no sheet interrupt | Cancel share → Play/Yandex interstitial path; sheet itself clean | 74 | **PASS** | Distinguishes request vs display: interstitial opportunity observed after dismiss |
| Salary hourly + break | 12h−1h unpaid → 11×500 | Break 60m → 165 paid h ×500 = **US$82,500** / was ₽82 500; UI states fixed pay not reduced by break | 65–68; 98 | **PASS** | Single-shift 5 500 chip not re-shot after break; equivalent arithmetic shown |
| Salary Checkpoint B night/premium | Correct minutes/premium | Jest suite pass; UI night section present | salary-jest.txt | **PASS** | Physical night-minute readout not re-keyed on OPPO |
| Currency vs language | Persist; no rescale | USD saved; ID locale still **US$82,500.00** | 95; 98 | **PASS** | — |
| Locales RU/EN/DE/pt-BR/TR/ID | Representative UI | All six exercised; EN week starts Sunday | 90–96 | **PASS** | Full 10-locale physical UI not repeated; catalog parity Jest covers all ten |
| Privacy protected screens | No ads | Privacy/delete UI without demo banner | 99–100 | **PASS** | — |
| Delete All Data | Wipe profiles/widgets; re-onboard; fresh export | Consent → 2/2; single profile; fresh PDF; widgets empty then restore path | 130–142 | **PASS** | External shared copies not claimed deleted |
| Native cache discovery after process death | Remove synthetic Print/view-shot temps | **Blocked**: release QA APK not debuggable (`run-as` denied) | adb run-as error | **NOT VERIFIED** | Would need debuggable QA or owner-approved tooling |
| Registry integrity (B-05 eng.) | Automated regression fixed | 35 export tests pass | registry-export-jest.txt | **PASS** (automated) | **B-05 formal acceptance not closed** |
| Network packet capture | — | Not performed | — | **NOT PASS** | Per phase scope |
| GP production ads | Disabled | Validator confirms channel disabled | gate-googleplay.txt | **PASS** | — |

## Owner actions required

1. Optional: place/reconfigure QA widgets via ColorOS/Nova picker for any scenarios not covered by existing hosted Small/Compact/Monthly instances.
2. Optional: import generated ICS into a calendar app if external import must be promoted from NOT VERIFIED.
3. Independent Checkpoint B acceptance (especially B-05) still required before production release.
4. Do not treat this phase as production-release approval.

## Scope adherence

No Codex. No emulator. No VPN. No production AAB/upload. No main merge. No Phase 6 implementation. No forestMusicDevTools changes. No Google Play production ads enabled.

## Evidence location

`docs/google-play/evidence/phase-5.13/` (screenshots, gate logs, provenance). APK artifacts remain under `release-artifacts/qa/` and are **not** committed.
