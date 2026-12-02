# Phase 9.1 — Consolidated pre-release remediation

**Branch:** `feature/google-play-adaptation`  
**Audited baseline:** `4f323372296bbc07eeaae9f81fbcceac10097422`  
**Date:** 2026-12-02  
**Verdict:** Phase 9.1 remediation implemented and verified in-repo. **Not release-ready** for Play publication (no AAB, no Console gates, API 24/25 runtime **NOT VERIFIED**).

## P1 resolutions

### 1. Backup restore ↔ wipe race (`src/backup/restore.ts`)

- Restore persistence and reminder reschedule run under `runLocalDataWrite` / `runLocalDataReschedule` with one captured wipe generation.
- Pause hook allows concurrent wipe drain before multiSet; stale generations return `restore_failed` and do not reload providers or reschedule.
- Nested wipe-gate deadlock avoided (wipe bookkeeping does not re-enter the user write gate).

**Fail-before / pass-after:** regression `tests/backup/restore-wipe-race.test.ts`  
- Pause actual storage multiSet → initiate deletion → release delayed write → deletion succeeds with **no** restored profiles / salary / reminders.  
- **PASS** after fix (2/2).

### 2. Backup private-file lifecycle (`src/backup/BackupFileService.ts`)

- Backup create/share reuse `runLocalDataExport`, `takeNativeExportOwnership`, and share handoff generation checks.
- DocumentPicker cache copies are owned, cleaned on success/failure/cancel-with-copy, and fail closed on registry ownership errors.
- Delayed writes and stale shares abort with `EXPORT_ABORTED_WIPE`; process-death recovery relies on durable ownership registry + wipe scrub.
- Does **not** claim deletion of copies already handed to external apps via the share sheet.

**Fail-before / pass-after:** `tests/backup/backup-file-lifecycle.test.ts` (8/8 PASS) — delayed write, stale share, picker success/corrupt/cancel, registry failure, process-death scrub.

### 3. Android API 24/25 widget `java.time` desugaring

- Expo config plugin `plugins/withCoreLibraryDesugaring.js` registered in `app.json`; survives `expo prebuild --clean`.
- `minSdk` remains **24** (`aapt dump badging` → `sdkVersion:'24'`). Not raised to dodge the defect.
- Clean QA prebuild applied `coreLibraryDesugaringEnabled true` + `desugar_jdk_libs:2.1.5`.
- Gradle executed `:app:l8DexDesugarLibRelease`.
- APK DEX contains desugared `j$/time/LocalDate` (classes3/4) and widget symbols (classes4).

**API 24/25 emulator runtime:** **NOT VERIFIED** — local AVDs are only `ForestMusic_Fast_API35` and `Pixel_10`; no API 24/25 system image/AVD was available. Pixel_10 was not started for routine QA.

## P2 / P3 status

| Item | Status |
|------|--------|
| Truthful local data key scrub (`clear-local-data.ts`) | **Closed** — per-key retry; incomplete when keys remain; `tests/privacy/clear-local-data-key-scrub.test.ts` PASS |
| Expo patch alignment | **Applied** — expo ~57.0.31 and related Expo 57 patches; `expo-doctor` 21/21; `jest-expo` ~57.0.6 (dev only) |
| npm audit (28 advisories) | **Documented** — see `docs/DEPENDENCY_AUDIT_NOTES.md`; no `audit fix --force`; no major SDK upgrade |
| Yandex F4 doc sync | **Done** — strategy doc matches `optionalAdsEnabled=true` + consent gates; **policy code unchanged** |
| Listing copy (10 locales) | **Done** — ads/analytics prose removed from marketing text; RU `день–ночь`; PDF/PNG month vs ICS ≤366d; validators `overall_ok` |
| Marketing assets | **Preserved** — icon, feature graphic, 80 screenshots untouched |
| Whitespace | **Clean** — `git diff --check` PASS on working tree |

## Regression verification

| Check | Result |
|-------|--------|
| Jest full suite | **608/608 PASS** (85 suites) |
| New production-path tests | restore-wipe-race, backup-file-lifecycle, clear-local-data-key-scrub, core-library-desugaring — **PASS** |
| `tsc --noEmit` | **0** |
| `npm run lint` | **0** (4 pre-existing warnings, 0 errors) |
| `validate-release-config` googleplay | **PASS** (signing SKIPPED) |
| `validate-release-config` rustore | **PASS** (signing SKIPPED) |
| `expo-doctor` | **21/21** |
| Expo Android autolinking | **0** — `export-cache-locations`, `shift-calendar-widget` detected |
| `npm audit` | **28** (6 low / 11 moderate / 9 high / **2 critical** tooling) |
| Listing + Play assets validators | **overall_ok** |
| `git diff --check` | **PASS** |

## Android API 24/25 verification status

| Layer | Status |
|-------|--------|
| Config plugin + clean prebuild | **PASS** |
| minSdk 24 preserved | **PASS** |
| L8 desugar task + `j$/time/LocalDate` in APK | **PASS** |
| API 24/25 emulator / device runtime (3 widgets, snapshot refresh/deletion) | **NOT VERIFIED** |

## OPPO QA (CPH2687RU / `6af40c5`)

| Step | Result |
|------|--------|
| Fresh Google Play QA APK build (`build-qa-apk.ps1 -Store googleplay`) | **PASS** (prebuild --clean + assembleRelease) |
| Package | `com.calculatorplatform.shiftcalendar.qa` |
| Embedded JS / no Metro / demo ads | **Yes** (QA flags) |
| Install | **Success** (`adb install -r`) |
| Production RuStore package preserved | **Yes** (`pm path com.calculatorplatform.shiftcalendar` unchanged) |
| Launch | **Started** MainActivity |

### Owner manual QA checklist

1. Create backup JSON → share/export → confirm file opens.
2. Import backup → profiles/salary/reminders restore.
3. Delete all local data → confirm empty state; re-export → no pre-wipe content.
4. Schedule a reminder → fire or appear in pending; delete data → reminders gone.
5. Add all three widgets (small / compact / monthly); confirm content; reconfigure; wipe data → widgets clear/safe.
6. Confirm production RuStore app still opens with prior data.

## Remaining dependency advisories

See `docs/DEPENDENCY_AUDIT_NOTES.md`. Critical `cross-spawn` / `shell-quote` classified as **Node tooling / CLI**, not packaged into the release APK path. No force upgrades in this phase.

## QA APK identity

| Field | Value |
|-------|--------|
| Path | `release-artifacts/qa/shiftcalendar-qa-googleplay-default-npa0-20261202-144637.apk` (also `...-latest.apk`) |
| Size | 88 077 869 bytes |
| SHA-256 | `C1A85947EBA41B2D2ECC86960C6B4655934EDBAF72305565B88DCAF4EFAEC6A4` |
| applicationId | `com.calculatorplatform.shiftcalendar.qa` |
| versionName / versionCode | 1.1.0 / 4 |
| minSdk / targetSdk | 24 / 36 |
| Source SHA at build | working tree on baseline `4f32337` + Phase 9.1 changes (final commit SHA below) |

## DevTools changes

Repo `D:\petProject\forestMusicDevTools`, playbook `playbooks/GOOGLE_PLAY_PUBLICATION.md` — lessons under Gate 2:

- Backup files + DocumentPicker cache copies must join private-data lifecycle protection.
- All restore paths must respect shared wipe generation.
- Native Android APIs must be checked against `minSdk`.
- Desugaring must survive clean prebuild.
- Dependency audits must separate runtime vs build-tool exposure.

No duplicate playbooks created.

## Final commit / origin

| Field | Value |
|-------|--------|
| Branch tip | status-stamp commit on `feature/google-play-adaptation` (includes this confirmation) |
| Remediation commit | `97c5df0217e7569ec6fe1feac24a6c0e10cf6b40` |
| Prior follow-up docs | `95d42af274cbcf95e65760d978908e916b0fe1b3` |
| Branch | `feature/google-play-adaptation` |
| Remote | `origin/feature/google-play-adaptation` (synced) |

## Phase 9.1 remediation status (confirmed)

| Deliverable | Status |
|-------------|--------|
| P1 restore ↔ wipe gate | **Done** (`97c5df0`) |
| P1 backup private-file lifecycle | **Done** |
| P1 core-library desugaring (plugin + APK evidence) | **Done** |
| P1 API 24/25 emulator runtime | **NOT VERIFIED** (no API 24/25 AVD) |
| P2 truthful local deletion | **Done** |
| P2 Expo/deps classification | **Done** (28 advisories remain, tooling-classified) |
| Docs/ASO sync + listing validation | **Done** |
| Full regression suite | **Done** (608 Jest + tsc/lint/validators) |
| QA APK build + OPPO install | **Done** — reuse installed APK; **no rebuild** without new source |
| ForestMusicDevTools lessons | **Done** (`d212dc2`) |
| PHASE_9_1_REPORT + OPPO follow-up | **Done** |
| Ads consent matrix investigation | **Done** (findings only) |
| Availability-first policy plan (docs) | **Done** — `ADS_AVAILABILITY_FIRST_POLICY_PLAN.md`; DevTools `ADS_MONETIZATION_POLICY.md` |
| Google UMP + Yandex plan (docs) | **Done** — `UMP_YANDEX_INTEGRATION_PLAN.md`; DevTools `GOOGLE_UMP_YANDEX.md` |
| Ads / UMP implementation | **Not started** — awaits plan review |
| Owner manual checklist on OPPO | **Owner pending** |

Installed QA identity unchanged: `com.calculatorplatform.shiftcalendar.qa` 1.1.0 /4; APK SHA-256 `C1A85947EBA41B2D2ECC86960C6B4655934EDBAF72305565B88DCAF4EFAEC6A4`.

## OPPO follow-up (post-install)

See `docs/google-play/PHASE_9_1_OPPO_FOLLOWUP.md`:

- Console-like app = leftover **DEBUGGABLE** Expo Dev Client on `com.calculatorplatform.shiftcalendar` **1.0.1** (DevLauncher), not the QA 1.1.0 package.
- Ads vanishing when both privacy switches are off = **policy gate** on the mislabeled personalization = ads-purpose toggle (UNKNOWN Play); analytics is independent.
- Owner later approved **availability-first** commercial policy; plan only (no app code yet): `ADS_AVAILABILITY_FIRST_POLICY_PLAN.md`.

## Remaining release blockers

- API 24/25 **runtime** widget verification still open (**NOT VERIFIED**).
- Availability-first **implementation** (after plan review) still open.
- Owner completion of OPPO manual checklist.
- Production / closed-test **AAB** not built this phase.
- Play Console: app create, Data Safety, content rating, privacy URLs, tester enrollment, asset upload.
- Independent Codex checkpoint deferred (explicitly out of scope).
- No merge to `main`; no publication.
