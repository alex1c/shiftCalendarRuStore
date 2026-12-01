# Export Lifecycle Boundary Matrix (Phase 5.12 implementation)

**Branch:** `feature/google-play-adaptation`
**Formats:** PDF, PNG (single), comparison PNG, ICS
**Status:** Implementation regression checks passed; **not independent Checkpoint B acceptance**. Native ownership/hydration invariants A and C were NOT RUN in the previous independent audit.

## Invariants (enforced)

| ID | Rule |
|----|------|
| A | Export only from an issued, frozen repository snapshot containing data and provenance together |
| B | Every native/completed artifact has cleanup ownership until verified absent |
| C | Revalidate provenance after awaits; never `shareAsync` after a stale await without re-check |
| D | Wipe `ok:true` only when known + discovered owned artifacts are absent |
| E | External handoffs cannot be recalled |
| F | Wipe does not wait indefinitely on share sheets |
| G | Cleanup failure is truthful; gate releases; retry possible |
| H | Stale share-return timers cannot create interstitials |

## Stages × formats (implementation checks)

| Stage | PDF | PNG / comparison | ICS | Ownership | Provenance check |
|-------|-----|------------------|-----|-----------|------------------|
| Acquire source | Async `acquireExportSourceContext({ primaryProfileId, secondaryProfileId })` reads actual repository data | Same | Same | None | IDs only; full read drains before wipe cleanup; generation rechecked after read |
| Model build | `buildMonthExportModel({ source })` required | Same | Service takes schedule/overrides/name from `source.primary` | None | Runtime-issued snapshot only; independent profile/epoch shape rejected |
| Preview | N/A | Snapshot plus opaque binding, preserved through localization/cloning | N/A | None | Stale snapshot or replacement source fails before capture; cancelled acquisition cannot rebind preview |
| Registry preflight | Fresh complete read under serial queue; reject unreadable/malformed before print | Same, before capture | Same, before file write | Existing metadata preserved | Generation rechecked after preflight |
| Native generate | `printToFileAsync` | `captureRef` tmpfile | Local write | **Immediate `takeNativeExportOwnership`** before assert | Assert after ownership |
| Publish | move → owned dir | move + `releaseCapture` | already owned | Registry + owned dir | Re-assert after awaits |
| Share | prefs → assert → `shareAsync` | assert → `shareAsync` | assert → `shareAsync` | Unchanged | Final assert immediately before handoff |
| Ads timer | Frozen creation epoch | Same | Same | N/A | Cancel on wipe begin |
| Wipe | Drain exports → scrub owned dir → legacy prefixes → registry URIs → **native discovery** (view-shot + Print) | Same | Same | Metadata cleared **only** after verified absence | Hydration fail → wipe `ok:false` |

## Native discovery (authoritative)

Phase 5.11 connects production discovery to `ExportCacheLocations.getCacheLocations` during deletion. Context lookup is mandatory on Android; missing integration, invalid results and access failures fail the wipe. Existing generation ownership and registry hydration behavior is preserved. These are implementation checks, not independent or physical acceptance.

| Location | Pattern | Notes |
|----------|---------|-------|
| `Paths.cache` and native `Context.cacheDir` | `ReactNative-snapshot-image*.png` | view-shot internal |
| Native `Context.externalCacheDir` | same pattern | Direct native query; explicit null means unavailable; no root injection |
| `*/Print/*.pdf` | expo-print temps | Always scanned under cache roots |

Unrelated cache files are never deleted.

Directory inspection failures propagate to the deletion result. A failed cleanup retains ownership/metadata and can rediscover preregistration artifacts on retry. `tests/export/export-native-cache-discovery.test.ts` mocks only the Android location boundary and verifies real production wiring, including missing-module failure and registry failure/retry. Expo autolinking detects the module; native compilation/device verification remains pending.

## Hydration statuses

| Status | Wipe behavior |
|--------|----------------|
| `uninitialized` | Must perform authoritative read before generation or mutation |
| `absent` | Proceed with discovery + scrub; clear metadata when clean |
| `loaded` | Merge URIs; scrub; clear metadata when clean |
| `unreadable` / `malformed` | Attempt visible scrub; **do not** clear metadata; return `ok:false` |

## Asynchronous injection points (tested)

A. After PNG capture, before ownership (pause) + wipe
B. After PDF print, before ownership (pause) + wipe
C. Missing `source` on PDF/ICS
D. Rebuild models with retained epoch after wipe
E/F. Registry unreadable / malformed
G. Pre-registration native temps via discovery
H. Fresh `acquireExportSourceContext` after reset

## Phase 5.10 provenance regressions

`tests/export/export-authoritative-source.test.ts` covers the original retained-profile/fresh-context attack (fail-before exit 1, pass-after exit 0), ordinary/comparison rebuilds, cloned snapshots and preview source substitution, missing provenance, active wipe, deleted IDs before onboarding, fresh post-reset exports, delayed callbacks after repeated wipes, and an in-flight repository read crossing deletion. The native boundaries, filesystem adapter and ad-request counts are asserted; application source acquisition is not mocked.

Source acquisition has no profile-object argument or token-only overload. It reads the same persistent repository used by the production provider. Snapshot identity is registered privately and its data recursively frozen. Model clones retain their original opaque binding; they cannot be paired with a new snapshot. The process must reacquire repository data after restart.

## Phase 5.12 registry integrity

All registry mutations share one queue and a single private writer. Registration merges a fresh complete persisted list with pending ownership; unregistration requires verified absence. Failed hydration never authorizes replacement writes. Already-running native results are cleaned or retained for retry; failed wipe cannot clear uncertain metadata. Late ownership during final wipe commit prevents success. General storage deletion excludes this key. Abort cleanup is awaited before export drain completes. See `PHASE_5_12_REPORT.md` and eight stateful production-path registry regressions; independent and physical acceptance remain pending.
