# Export Lifecycle Boundary Matrix (Phase 5.9 verified)

**Branch:** `feature/google-play-adaptation`
**Formats:** PDF, PNG (single), comparison PNG, ICS
**Status:** Verified behavior after Phase 5.9 invariant enforcement — **not** a Checkpoint B self-approval.

## Invariants (enforced)

| ID | Rule |
|----|------|
| A | Export only from source data with valid `ExportSourceContext` |
| B | Every native/completed artifact has cleanup ownership until verified absent |
| C | Revalidate provenance after awaits; never `shareAsync` after a stale await without re-check |
| D | Wipe `ok:true` only when known + discovered owned artifacts are absent |
| E | External handoffs cannot be recalled |
| F | Wipe does not wait indefinitely on share sheets |
| G | Cleanup failure is truthful; gate releases; retry possible |
| H | Stale share-return timers cannot create interstitials |

## Stages × formats (verified)

| Stage | PDF | PNG / comparison | ICS | Ownership | Provenance check |
|-------|-----|------------------|-----|-----------|------------------|
| Acquire source | `acquireExportSourceContext` on Share screen | Same | Same | None | Live generation only |
| Model build | `buildMonthExportModel({ sourceEpoch })` required | Same | N/A (schedule + `source`) | None | Copies context epoch — no mint |
| Preview | N/A | Session-bound context; wipe bumps session | N/A | None | Stale session refuses export |
| Native generate | `printToFileAsync` | `captureRef` tmpfile | Local write | **Immediate `takeNativeExportOwnership`** before assert | Assert after ownership |
| Publish | move → owned dir | move + `releaseCapture` | already owned | Registry + owned dir | Re-assert after awaits |
| Share | prefs → assert → `shareAsync` | assert → `shareAsync` | assert → `shareAsync` | Unchanged | Final assert immediately before handoff |
| Ads timer | Frozen creation epoch | Same | Same | N/A | Cancel on wipe begin |
| Wipe | Drain exports → scrub owned dir → legacy prefixes → registry URIs → **native discovery** (view-shot + Print) | Same | Same | Metadata cleared **only** after verified absence | Hydration fail → wipe `ok:false` |

## Native discovery (authoritative)

| Location | Pattern | Notes |
|----------|---------|-------|
| `Paths.cache` | `ReactNative-snapshot-image*` | view-shot internal |
| Configured external roots | same prefix | Android external cache (injected / device-specific roots) |
| `*/Print/*.pdf` | expo-print temps | Always scanned under cache roots |

Unrelated cache files are never deleted.

## Hydration statuses

| Status | Wipe behavior |
|--------|----------------|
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
