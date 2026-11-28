# Phase 4.1 — Codex Checkpoint A Fixes

**STATUS:** PHASE 4.1 FIXES COMPLETE — READY FOR CODEX RECHECK  
**Branch:** `feature/google-play-adaptation`  
**Baseline SHA:** `0deb4082f0833ccd9cee989c2a726da8c8510c84`  
**Final SHA:** 520b0110bfa5a009031422fabf4c5f875d925eff  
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

## Currency / backup semantics

- Stored salary minors are integers of the salary’s `currencyCode` / `currencyMinorScale`.
- Legacy salary documents without currency → **RUB**, scale **100**, amounts unchanged.
- UI language changes **never** rewrite salary currency or UI currency preference.
- Explicit currency change keeps the same minor integers (no FX); confirmation required when rates > 0.
- Backups include salary currency fields when present; legacy backups import via normalize.

## PDF verification

- Domain `offDays` id stays bound to days-off values after EN/DE/ID localization (Jest).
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

Device availability at report time is recorded with the APK provenance block in `docs/google-play/evidence/phase-4.1/`. Untested device scenarios are **not** marked PASS.

Target device (when connected): OPPO CPH2687RU · Android 16 · serial `6af40c5` (serial ≠ Git SHA).

## Remaining release blockers (unchanged)

- Network packet capture / mitm still NOT PASS (separate).
- Embedded Yandex SDK telemetry remains documented, not newly evidenced this phase.
- Google Play listing still unverified live — PDF/store hrefs suppressed.
- Independent Codex recheck required before Phase 5.

## Production advertising strategy

Preserved: Share-return interstitial, randomized 10–15 launch threshold, 120s cooldown, session cap 3, banner placements, production unit maps. Google Play production channel remains **false**.
