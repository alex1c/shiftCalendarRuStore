# Phase 5.12 — Export Ownership Registry Integrity

Status: implementation complete; Checkpoint B remains REJECT pending independent acceptance.

- Branch: `feature/google-play-adaptation`
- Baseline: `d2adee7bb6ca2549b56ac002b8c6f4327f455434`
- Implementation: `ef74968114094b8cb04132df383acf1de3b9d581`
- Final documentation commit SHA is supplied in the delivery message (not embedded recursively).

## Mechanism and state machine

`export-wipe-coordination.ts` replaces the hydrated boolean with uninitialized, absent, loaded, unreadable and malformed states. Only a null read is absent; the entire JSON array must validate before any merge. Failed reads/parses never authorize writes. Every mutation performs a fresh complete read while holding a shared promise queue. The queue recovers after rejection.

All PDF, PNG/comparison and ICS operations enter `runGuardedExport`, which now requires successful registry hydration before capture, print or file creation, then rechecks provenance. Already-running native returns immediately enter pending ownership. Failed registration attempts safe deletion; failed deletion retains pending ownership. Existing native cache discovery recovers SDK temporaries after restart. No second permanent registry is introduced. Generic previously persisted URIs remain in the original durable registry on read/write failure.

Abort cleanup in all three services is awaited before export drain completes. Authoritative source acquisition and production native cache discovery are unchanged. Share and advertising protections and ownership-first native handling remain in place.

## Internal registry write review

There is one production `setItem` call for the registry key, in private `persistOwnedUriRegistry`. It requires an active queue operation and absent/loaded state.

| Path | Completeness, ordering and recovery |
|---|---|
| Hydration | Read-only; validates the whole document before merging; errors preserve metadata. |
| Registration | Immediate pending ownership, queued fresh authoritative read, union then write; failed read never writes; failed write leaves prior metadata and cleans or retains the new artifact. |
| Unregistration / cleanup | Queue, verified file absence, fresh complete read, second absence check, remove only that URI and persist. Failed writes preserve prior durable ownership for retry. |
| Successful publication | Target registration and absent-source unregistration use the same queued helpers. Pending target and owned-directory discovery cover failed registration. |
| Failed publication | Source cleanup only unregisters after verified absence; failed hydration cannot rewrite metadata. |
| Wipe | Queue spans hydration, discovery and scrub. Empty metadata is committed only after absence checks. A late ownership notification during the final write prevents successful wipe; queued registration preserves it for retry. |
| Retry | Fresh reads recover unreadable state; malformed metadata stays fail closed until repaired. No guessing of missing ownership. |
| General storage deletion | Privacy key enumeration explicitly excludes the registry; storage reset removal lists do not include it. No production AsyncStorage.clear path was found. |

No remaining unsafe registry write path was identified in this internal review. This is not independent acceptance.

## Behavioral evidence

Before source changes, the single preserved test A in `tests/export/export-registry-integrity.test.ts` ran against the baseline with exit **1**: `Expected: false; Received: true` for the original generic external artifact's existence after production deletion. Production deletion had returned success. This reproduces the confirmed partial-registry overwrite with reads failing while writes work.

After correction, test A rejects new PNG generation before native work, preserves the original metadata, and removes the original artifact after restored reads and production deletion. Eight tests cover A–I: unreadable/malformed records, write failure after hydration, overlapping registrations and removal, already-running native completion with failed cleanup, successful hydration/export/deletion retry, unrelated-file preservation, explicit states and a late return during final wipe commit. They use production services, source acquisition and deletion with stateful filesystem/native boundary adapters. Assertions include stored JSON, file existence, native generation, writes, shares, ad opportunities, deletion result and gate release.

Existing PNG/PDF completion tests now wait for an explicit native-entry signal instead of two microtask ticks, preserving their native-during-wipe scenario despite the new preflight. Initial harness timing/empty-string mock adjustments are not claimed as defect evidence.

## Automated gates (actual exits)

Targeted regressions ran before broad validation. Final source checks:

| Check | Result | Exit |
|---|---|---|
| Targeted export Jest | 10 suites, 66 tests passed (including eight registry tests) | 0 |
| TypeScript `tsc --noEmit` | Passed | 0 |
| Full Jest `--runInBand --watch=false` | 78 suites, 581 tests passed; normal termination | 0 |
| ESLint | 0 errors; four existing warnings | 0 |
| RuStore release validator | Passed | 0 |
| Google Play release validator | Passed; production ads disabled | 0 |
| Expo Android autolinking search | ExportCacheLocationsModule detected | 0 |
| Working-tree `git diff --check` | Passed | 0 |
| `git diff --check 7bfa58f29eebb3bdae0255fa1296e49da87ad2f2..HEAD` | Passed | 0 |

ESLint warnings: consent-context.tsx:262 hook dependency; Array<T> syntax at banner-placements.test.ts:25, golden-vectors.test.ts:20 and setup.ts:111. Expected notification fault-injection warnings were not suppressed. Signing: **SKIPPED**, SHIFT_CALENDAR_SIGNING_PROPERTIES unavailable.

## Limits and next gate

Filesystem/native tests use faithful stateful mocks, not physical Android. No native compilation, APK/AAB build, emulator, OPPO, VPN or network testing was performed. Physical QA remains pending; network packet capture remains NOT PASS. No Phase 6, main merge, forestMusicDevTools, salary, widgets, templates, localization or advertising-policy changes. Google Play production ads remain disabled. Separate independent Checkpoint B acceptance is required; this implementation grants no production-release approval.
