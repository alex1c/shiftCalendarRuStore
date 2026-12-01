# Phase 5.8 — Export Lifecycle Integrity

**Verdict target: PHASE 5.8 COMPLETE — EXPORT LIFECYCLE READY FOR INDEPENDENT ACCEPTANCE.**

This is **not** a self-approval of Checkpoint B.

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline (REJECT tip) | `a0b61eea8caefbe58312b25d1afbd389225fc7a8` |
| Phase 4 baseline | `7bfa58f29eebb3bdae0255fa1296e49da87ad2f2` |
| Implementation SHA | 39168b271cbbca27a2d92fdd75cb3c28ff5baff6 |
| Final SHA | d308d2ff3eb0e625a82bc40dedd6782602470500 |
| Google Play production ads | Disabled (preserved) |
| Phase 6 | Still blocked |
| Salary | Unchanged (B-02 accepted) |

## Scope

Only remaining B-05 P1 findings after Checkpoint B REJECT (8/9 originals closed; B-02 accepted):

1. PDF preference-loading race (`shareAsync` before late `EXPORT_ABORTED_WIPE`)
2. Failed native PNG publication leaving private temps (incl. external cache)
3. Stale preview acquiring a fresh wipe epoch

Lifecycle matrix: [`EXPORT_LIFECYCLE_BOUNDARY_MATRIX.md`](./EXPORT_LIFECYCLE_BOUNDARY_MATRIX.md)

## Root causes

| Finding | Root cause |
|---------|------------|
| PDF prefs race | `readUiPreferences()` awaited inside share callback after the last pre-handoff epoch assert |
| Orphan PNG temp | view-shot may write external cache; failed `move` left untracked URI; wipe only cleared owned dir + legacy prefixes |
| Stale preview epoch | Services minted `captureExportEpoch()` at invocation, ignoring model/source provenance |

## Design

### Source provenance

- `CalendarExportModel.sourceEpoch` stamped at `buildMonthExportModel` (or explicit input)
- PDF/PNG/ICS use `resolveExportEpoch(sourceEpoch)` — never mint fresh for retained stale sources
- `ShareExportScreen` binds epoch per preview session + profile id; wipe-begin bumps preview session
- Re-assert after awaits (prefs, print, capture, publish) and immediately before `shareAsync`

### Native artifact ownership

- Registry: in-memory `Set` + AsyncStorage `@shiftcalendar/export-owned-uris-v1`
- Register native temp URI as soon as available; `publishOwnedExportFile` + `releaseCapture` on PNG
- Wipe: owned dir → legacy prefixes → **every registered URI** (internal/external) → clear metadata only after verified absence
- Failure retains ownership for retry; wipe cannot return `ok:true` while a known owned file remains

### Share handoff

- `runGuardedShareHandoff(epoch, prepare)` loads options via `prepare`, then asserts epoch, then only `Sharing.shareAsync`
- No await between final assert and external handoff

## Changed production files

- `src/domain/export-calendar.ts`
- `src/export/export-wipe-coordination.ts`
- `src/export/CalendarPdfService.ts`
- `src/export/CalendarImageService.ts`
- `src/export/CalendarIcsService.ts`
- `src/export/index.ts`
- `src/screens/ShareExportScreen.tsx`
- `src/privacy/clear-local-data.ts`
- `src/i18n/preferences.ts` (read barrier for race tests)
- `tests/setup.ts`, `tests/export/export-lifecycle-boundaries.test.ts`, ownership test awaits

## Fail-before / pass-after

| Finding | Fail-before | Pass-after |
|---------|-------------|------------|
| PDF prefs | Tip `a0b61ee`: wipe during prefs → `shareAsync` once then reject | `export-lifecycle-boundaries` — `shareAsync` call count **0**; exit **0** |
| Orphan PNG | External-cache URI survived wipe `ok:true` after failed move | Move-fail cleans via `releaseCapture`; registered URI removed by orchestrator; exit **0** |
| Stale epoch | Retained model + wipe → new file with fresh epoch | `captureCalendarPng` / PDF / ICS reject `EXPORT_ABORTED_WIPE`; `captureRef` not called; exit **0** |

Evidence: `docs/google-play/evidence/phase-5.8-jest.txt`, suite `tests/export/export-lifecycle-boundaries.test.ts`.

## Remaining native-device verification

- Physical OPPO: view-shot external-cache path under low internal free space
- Share sheet + wipe mid-prefs / mid-availability on device
- Process kill mid-capture then wipe (registry hydration)

## Automated gates

| Gate | Exit | Notes |
|------|------|-------|
| tsc | **0** | `evidence/phase-5.8-tsc.txt` |
| Jest | **0** | 74 suites / 547 tests |
| ESLint | *(recorded)* | |
| validate rustore / googleplay | *(recorded)* | Signing SKIPPED if unset |
| `git diff --check` worktree + `7bfa58f..HEAD` | *(recorded)* | |

## Preserved

Completed export dir cleanup, legacy `Moi_grafik_smen_*`, generation draining, availability protection, share-return timer cancel, one normal interstitial, nonblocking wipe during share, unrelated file preservation, comparison semantics, all salary / Checkpoint A fixes, GP ads disabled.

## SHAs

| Role | SHA |
|------|-----|
| Baseline | `a0b61eea8caefbe58312b25d1afbd389225fc7a8` |
| Implementation | 39168b271cbbca27a2d92fdd75cb3c28ff5baff6 |
| Final | d308d2ff3eb0e625a82bc40dedd6782602470500 |
