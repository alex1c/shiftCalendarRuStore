# Phase 5.9 — Enforce Export Architecture Invariants

**Verdict target: PHASE 5.9 COMPLETE — EXPORT INVARIANTS ENFORCED.**

This is **not** a self-approval of Checkpoint B.

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `d6347f0900c358af3984b86bda8335c14f8a5f93` |
| Phase 4 baseline | `7bfa58f29eebb3bdae0255fa1296e49da87ad2f2` |
| Implementation SHA | `ceb2764459f461ad85725be46f3e7c65e387b2ed`
| Final SHA | `72048e0e0b9ac2e3dd08adae4336be9ad2ffbeac`
| Google Play production ads | Disabled |
| Phase 6 | Blocked |
| Salary | Unchanged |

## Three architectural invariants

### 1. Native artifact ownership before asserts

**Fail-before (tip `d6347f0`):** PNG/PDF asserted epoch after native return and before ownership registration, so a wipe between native write and assert could abort without registering the URI.

**Fix:** Required sequence is native URI → `takeNativeExportOwnership` (safe during wipe) → provenance assert → publish or cleanup. Ownership registration never rejects because the export epoch is stale. Durable discovery covers view-shot temps (internal + configured external roots) and `Print/*.pdf` for process death before JS registration.

### 2. Required source provenance

**Fail-before:** Optional `sourceEpoch` with `stampExportSourceEpoch()` / `getLocalDataClearGeneration()` fallbacks could mint a fresh epoch for retained data.

**Fix:** `ExportSourceContext` via `acquireExportSourceContext()` only from live state. PDF/ICS require `source: ExportSourceContext`. `buildMonthExportModel` requires `sourceEpoch` with no minting. Share screen binds context per preview session; rebuilds copy the original epoch.

### 3. Registry hydration integrity

**Fail-before:** Corrupt/unreadable registry treated as empty; ownership key listed in general AsyncStorage scrub.

**Fix:** Hydration returns `absent | loaded | unreadable | malformed`. Wipe fails closed on unreadable/malformed (after attempting visible cleanup) and preserves metadata. `EXPORT_OWNED_URIS_STORAGE_KEY` removed from `listAppOwnedAsyncStorageKeys`; cleared only after verified artifact absence.

## Fail-before / pass-after

| Case | Evidence |
|------|----------|
| A–H | `tests/export/export-lifecycle-invariants.test.ts` exit **0** |
| Prior 5.8 suites | Preserved exit **0** |
| Architectural fail-before notes | `docs/google-play/evidence/phase-5.9-fail-before.txt` |

## Internal acceptance review

| Search | Result |
|--------|--------|
| Optional provenance / current-epoch fallbacks in services | **Removed** from PDF/ICS/model builder |
| Fresh epoch on model rebuild | **Blocked** — copies input `sourceEpoch` only |
| Native assert before ownership | **Fixed** — ownership first in PNG/PDF |
| Swallowed registry errors | **Fixed** — typed hydration statuses |
| Premature ownership metadata removal | **Fixed** — excluded from general key scrub |

Remaining deprecated helpers (`captureExportEpoch`, internal `stampExportSourceEpoch`) are not used as service fallbacks.

## Automated gates

| Gate | Exit |
|------|------|
| tsc | **0** |
| Jest | **0** (75 suites / 555 tests) |
| ESLint | **0** (warnings only) |
| validate rustore / googleplay | **0** (signing SKIPPED) |
| `git diff --check` worktree + `7bfa58f..HEAD` | **0** |

## Remaining native-device verification

- Physical external-cache view-shot under low internal free space
- Process kill between native write and JS resume
- Registry I/O failure under real AsyncStorage pressure

## SHAs

| Role | SHA |
|------|-----|
| Baseline | `d6347f0900c358af3984b86bda8335c14f8a5f93` |
| Implementation | `ceb2764459f461ad85725be46f3e7c65e387b2ed`
| Final | `72048e0e0b9ac2e3dd08adae4336be9ad2ffbeac`
