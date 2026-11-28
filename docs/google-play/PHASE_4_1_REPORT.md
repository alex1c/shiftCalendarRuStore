# Phase 4.1 — Codex Checkpoint A Fixes

**STATUS:** PHASE 4.1 FIXES COMPLETE — READY FOR CODEX RECHECK  
**Branch:** `feature/google-play-adaptation`  
**Baseline SHA:** `0deb4082f0833ccd9cee989c2a726da8c8510c84`  
**Final SHA:** `47d444797fdfbff1da4d93e444d96a176f41ac19` (code `520b011` + evidence `fc56e46`; APK source `e84eec8`)
**Google Play production ads:** still **disabled**  
**Merge to main:** not performed  
**Phase 5:** not approved — independent Codex recheck required

## Provenance note (prior report correction)

`6af40c5` is the **OPPO device serial**, not a Git commit. Git SHAs and device serials are recorded separately below.

## P1 closure matrix

| ID | Finding | Status | Root cause | Minimal fix |
|----|---------|--------|------------|-------------|
| P1-1 | Production identity / QA ads leak | **CLOSED** | `EXPO_PUBLIC_APP_VARIANT=qa` could elevate demo mode even when production identity was intended | Authoritative `src/config/app-identity.ts`; hard-deny QA overrides when identity is production; behavioral validator + Codex regression test |
| P1-2 | Currency reinterpretation on language change | **CLOSED** | Locale switch auto-suggested currency and display reinterpreted minors | Language never changes currency; salary persists `currencyCode` + `currencyMinorScale`; explicit currency change with confirmation; legacy → RUB/100 |
| P1-3 | PDF stats mislabeled | **CLOSED** | Summary labels assigned by array index | Stable `CalendarExportSummaryId`; localize by id; custom abbreviations preserved by shift type id; GP PDF href suppressed until verified |
| P1-4 | Interstitial delayed show race | **CLOSED** | `show()` used stale session; `setSession(next)` clobbered flags | Pre-show live eligibility re-check; `mergeInterstitialOutcome`; `getCurrentState` + `onAfterLoad` |
| P1-5 | Clear data left RAM populated | **CLOSED** | Storage wiped without in-memory reset; wipe could succeed if cancel failed | Memory reset registry; UI prefs wiped; wipe fails if notification cancel fails; locale reschedule skips empty profiles |

## P2 closure matrix

| Issue | Status |
|-------|--------|
| Remaining RU in ProfileSwitcher / CustomBuilder / CustomShiftEditor | **CLOSED** (wired to i18n) |
| Notification always “day shift” | **CLOSED** (semantic shiftTypeId / kind / custom name) |
| PDF letter matching custom abbreviations | **CLOSED** (built-in ids only) |
| Polish plural 21 singular | **CLOSED** (`Intl.PluralRules` + Slavic fallback) |
| Catalog parity beyond key counts | **KEPT** (`assertCatalogCompleteness` + semantic PDF/notif/plural tests) |

## Changed files (high level)

- `src/config/app-identity.ts` (new) + ads/validators wired to embedded identity
- `src/domain/salary.ts`, storage normalize, `LanguageSettingsScreen`, `SalarySettingsForm`, i18n provider
- `src/domain/export-calendar.ts`, `localize-pdf.ts`, `buildCalendarPdfHtml.ts`, `src/config/store.ts` (GP `pdfAppUrl` null)
- `src/ads/interstitialController.ts`, `AdsProvider.tsx`
- `src/privacy/clear-local-data.ts`, `AppBootstrap.tsx`, `PrivacySettingsScreen.tsx`
- Dictionaries (10 locales), `plural.ts`, `localize-notifications.ts`, ProfileSwitcher / CustomBuilder / CustomShiftEditor
- `scripts/validate-release-config.cjs`, phase41 helper scripts
- Regression tests under `tests/ads`, `tests/i18n`, `tests/privacy`

## New regression tests → findings

| Test file | Finding |
|-----------|---------|
| `tests/ads/production-identity-gates.test.ts` | P1-1 Codex production vs public QA flags |
| `tests/ads/qa-build-gates.test.ts` (updated) | P1-1 QA package / demo isolation |
| `tests/i18n/salary-currency-integrity.test.ts` | P1-2 language/currency/backup |
| `tests/i18n/pdf-summary-semantics.test.ts` | P1-3 semantic PDF rows + custom abbr |
| `tests/ads/interstitial-deferred-abort.test.ts` | P1-4 A–H deferred-load races |
| `tests/privacy/clear-local-data-memory.test.ts` | P1-5 memory wipe / cancel failure |
| `tests/i18n/plural-all-locales.test.ts` | P2 plural rules (incl. PL 21) |
| notifications / store / consent updates | P2 shift labels + GP link gate |

## Currency / backup semantics

- Stored salary minors are integers of the salary’s `currencyCode` / `currencyMinorScale`.
- Legacy salary documents without currency → **RUB**, scale **100**, amounts unchanged.
- UI language changes **never** rewrite salary currency or UI currency preference.
- Explicit currency change keeps the same minor integers (no FX); confirmation required when rates > 0.
- Backups include salary currency fields when present; legacy backups import via normalize.
- Zero-decimal currencies use `currencyMinorScale = 1`; two-decimal use `100`. No silent FX conversion.

## PDF verification

- Domain `offDays` id stays bound to days-off values after EN/DE/ID localization (Jest).
- Day / night / off / hours / vacation / sick / extra / overtime / earnings rows localize by id (RU/EN/DE/ID covered in Jest).
- Custom legend entry with shortName `Д` and custom id remains untranslated.
- Google Play `pdfAppUrl` is `null` until listing verified; RuStore link preserved.

## Automated results

| Check | Result |
|-------|--------|
| TypeScript | PASS |
| ESLint | 0 errors (warnings only) |
| Jest | **345** PASS |
| RuStore validator | PASS (signing skipped — credentials unset) |
| Google Play validator | PASS (signing skipped — credentials unset) |
| `git diff --check` | PASS after catalog whitespace trim |

## Physical-device QA

Target device: OPPO CPH2687RU · Android 16 · serial `6af40c5` (serial ≠ Git SHA). Emulator not used.

**Device attachment at QA time:** `adb devices` empty after adb restart — OPPO **offline / not attached**.

All targeted device scenarios are **NOT RUN** (not PASS):

| Scenario | Result |
|----------|--------|
| Salary survives language change | NOT RUN |
| Currency selection behavior | NOT RUN |
| Correct PDF statistics on device | NOT RUN |
| Custom shift onboarding (EN) | NOT RUN |
| Localized notification content | NOT RUN |
| Interstitial cancel in protected flows | NOT RUN |
| Valid Share interstitial still works | NOT RUN |
| Clear local data → clean state | NOT RUN |
| Deleted data stays gone after language/restart | NOT RUN |

See `docs/google-play/evidence/phase-4.1/QA_APK_PROVENANCE.md`.

## APK source provenance

| Field | Value |
|-------|-------|
| Source Git SHA | tip at build (`e84eec8eb07b9a807dc90748504c0df20744c095`) |
| Build variant | standalone QA, embedded JS, no Metro |
| Package ID | `com.calculatorplatform.shiftcalendar.qa` |
| APK | `release-artifacts/qa/shiftcalendar-qa-rustore-20261128-101143.apk` |
| SHA256 | `cab467eb08fde3caa142958b60f2ed31fa370336978f71a6b5d67a48e5fb695c` |
| Store / ads | rustore · demo ads only · GP production ads disabled |
| Device serial | `6af40c5` (separate from Git SHA) |

## Remaining release blockers (unchanged)

- Network packet capture / mitm still NOT PASS (separate).
- Embedded Yandex SDK telemetry remains documented, not newly evidenced this phase.
- Google Play listing still unverified live — PDF/store hrefs suppressed.
- Independent Codex recheck required before Phase 5.

## Production advertising strategy

Preserved: Share-return interstitial, randomized 10–15 launch threshold, 120s cooldown, session cap 3, banner placements, production unit maps. Google Play production channel remains **false**.
