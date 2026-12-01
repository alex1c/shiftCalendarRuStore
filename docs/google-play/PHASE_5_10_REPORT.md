# Phase 5.10 — Authoritative export source acquisition

**PHASE 5.10 COMPLETE — AUTHORITATIVE EXPORT SOURCE ACQUISITION IMPLEMENTED.**

Implementation status only. Checkpoint B is **not self-approved**; independent acceptance follows separately.

| Field | Value |
|-------|-------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `4e2907539233c092e53c8d622199a22cba1b69d4` |
| Implementation SHA | `70e78f8f154397aee5f1b102534b02748e628bdf` |
| Final SHA | Reported in delivery after the documentation commit; not embedded recursively in this file |
| Google Play production ads | Disabled |
| Phase 6 | Not started |

## Mechanism

The production provider was inspected before implementation: it hydrates profiles through `src/storage`, persists mutations through the shared wipe gate, and clears memory inside the deletion epoch. A React closure is not an authoritative source after reset.

`acquireExportSourceContext()` now accepts **profile IDs only** and asynchronously reads the same profile repository. It returns the selected primary/comparison profiles and original wipe generation together. There is no operation that attaches a token to a caller-provided profile.

The repository read (including possible legacy migration) is registered with `runLocalDataWrite`, so deletion drains it before storage removal. Acquisition rejects during wipe and validates the generation again after all reads. Missing/deleted IDs fail closed. A delayed pre-wipe read cannot publish a post-wipe snapshot; old provider IDs cannot recover deleted records before re-onboarding.

Snapshots are detached copies, recursively frozen and registered by identity in a module-private WeakSet. Structural lookalikes, cloned snapshots and numeric tokens are rejected at runtime. They are process-local, not serializable credentials; a restarted process must acquire current repository data again.

`buildMonthExportModel` accepts an issued snapshot, not independent primary/secondary objects or a numeric epoch. It rejects the obsolete runtime argument shape. Rebuilds retain the same snapshot. Presentation-only model spreads/localization preserve an opaque binding to the issuing snapshot; PNG validation rejects swapping a fresh source onto an old preview.

PDF and ICS services consume the acquired snapshot. ICS schedule, overrides, profile ID and calendar name come exclusively from that snapshot. The pure ICS serializer remains unchanged; its production file-writing caller supplies acquired data.

## Production call sites

- `ShareExportScreen`: asynchronous acquisition by selected IDs; abandoned requests cannot replace a newer selection. Preview, PDF, PNG and ICS use the same acquired data. The share button waits for valid acquisition.
- PDF model construction: snapshot-only input.
- PNG capture: validates the model's original snapshot/binding before native capture.
- ICS generation: snapshot-only schedule data; obsolete independently supplied data is rejected.
- Synthetic PDF sample utility: accepts an already built model instead of constructing an unprovenanced synthetic model itself.
- Existing export model/lifecycle test fixtures now persist profiles through the real repository and call production acquisition. No production fixture overload was introduced.

## Fail-before / pass-after

Before production changes, the initial single-test revision of `tests/export/export-authoritative-source.test.ts` reproduced the exact prior P1 on baseline HEAD. After saving and deleting a profile, a newly acquired token was attached to the retained profile; capture/share resolved. Jest failed with `Received promise resolved instead of rejected`, exit **1**. This was a production behavior failure, not a timeout or recursive mock.

The same regression remains test A. After the fix it rejects before capture/share. The suite additionally covers ordinary/comparison snapshots, model cloning and source substitution, missing/forged provenance, acquisition during wipe, old provider IDs after reset, fresh post-reset PDF/PNG/ICS, delayed callbacks after successive wipes, and an actual repository read delayed across deletion. It asserts native capture/print/share counts, stateful filesystem contents and advertising requests.

Tests use the real acquisition, repository, model builders, services and deletion orchestrator with the existing AsyncStorage/native adapters. No physical Android filesystem behavior is claimed.

| Check, in requested order | Final exit | Result |
|---------------------------|------------|--------|
| Targeted provenance regressions | 0 | 9 tests passed |
| Existing export lifecycle invariants | 0 | 8 tests passed |
| TypeScript | 0 | `tsc --noEmit` |
| Full Jest | 0 | 76 suites / 564 tests, normal termination |
| ESLint | 0 | 0 errors; 4 existing warnings |
| RuStore release validator | 0 | PASS |
| Google Play release validator | 0 | PASS; production ads disabled |
| Working-tree `git diff --check` | 0 | PASS |
| `git diff --check 7bfa58f29eebb3bdae0255fa1296e49da87ad2f2..HEAD` | 0 | Rechecked after commits |
| Signing | SKIPPED | Credentials unset |

Warnings were not suppressed. Notification cancellation failure-injection warnings remain visible. No unresolved asynchronous act/teardown warning occurred in the successful final run. Intermediate migration/test-harness errors and a Windows UTF-8 formatting conversion error were corrected before this final validation; those failed runs are not counted as passing gates.

## Scope and remaining gates

Salary calculations, widgets, templates, dictionaries and advertising policy were not changed. Phase 5.9 native ownership, discovery and hydration implementation was preserved. Running its regression suite is **not independent acceptance**: invariants A and C were NOT RUN in the previous independent audit.

Physical OPPO acceptance, native filesystem/process-kill recovery, external share-target behavior and production release checks remain pending. Existing copies already handed to external applications cannot be recalled. Network packet capture remains **NOT PASS**.

No APK/AAB, emulator, OPPO, VPN/network testing, main merge or forestMusicDevTools modification. Commit/push is limited to this feature branch.
