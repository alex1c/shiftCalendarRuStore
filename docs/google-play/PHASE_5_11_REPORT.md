# Phase 5.11 — Production Android export cache discovery

**PHASE 5.11 COMPLETE — PRODUCTION NATIVE CACHE DISCOVERY CONNECTED.**

Implementation status only. Checkpoint B remains REJECT pending a separate acceptance review; this report does not self-approve it.

| Field | Value |
|-------|-------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `463a2d4d17f57540f92d51acbc3667dcfcab8a83` |
| Implementation SHA | `1f270389407947a5f2d0b6d6fe192adbc342382f` |
| Final SHA | Reported in delivery after documentation commit; not embedded recursively |
| Google Play production ads | Disabled |
| Phase 6 | Not started |

## Installed native behavior inspected

- `react-native-view-shot` 5.1.0: `RNViewShotModule.createTempFile` uses `Context.getCacheDir()` or `Context.getExternalCacheDir()`, choosing the location with more free space when both exist. Our export format is PNG and the native prefix is `ReactNative-snapshot-image`.
- `expo-print` 57: `FileUtils.generateFilePath` writes PDFs under `context.cacheDir/Print`.
- The installed view-shot cleanup runs on module invalidation; it is not an authoritative deletion/restart recovery mechanism.
- Neither installed path uses secondary entries from `externalCacheDirs`, so those unrelated volumes are not scanned.

## Production integration

Added local Expo module `modules/export-cache-locations` with native class `expo.modules.exportcachelocations.ExportCacheLocationsModule`. Its `getCacheLocations` AsyncFunction obtains the actual app-specific internal/external directories from the current Android Context. It accepts no caller paths, hardcodes no storage paths and requests no storage permissions. Existing but unreadable/non-directory/unlistable cache roots throw; external `null` explicitly represents legitimate unavailability. An unavailable application Context is a failure.

The module lives outside gitignored `android/`. Its `expo-module.config.json` and Expo Gradle module plugin provide prebuild/autolinking integration. Local Expo autolinking `search --platform android` detected the exact module path/class, exit **0**. Native compilation/device behavior was not exercised.

`discoverNativeExportTempUris()` now queries the bridge directly on each discovery, including initial and final passes inside the actual deletion path. There is no startup-registration or mounted-screen dependency. The unused configurable/test-only root API was removed. Non-Android discovery keeps the existing `Paths.cache` behavior.

Scope is the owned export directory, legacy export filenames, previously registered artifact URIs, known `ReactNative-snapshot-image*.png` files at actual app cache roots, and `Print/*.pdf`. Unrelated files, including a similarly prefixed `.txt` file, are preserved. Shared user storage is not scanned.

Missing native module, malformed native results, native lookup errors and filesystem inspection failures propagate into `ok:false` from deletion. There is no swallowed root-discovery exception. Metadata is not cleared on failure; the wipe gate releases and a later retry can rediscover unregistered artifacts from Context locations. Existing ownership-first generation draining, source snapshots and hydration statuses are unchanged.

## Fail-before / pass-after

Before production changes, the initial preregistration regression ran against baseline HEAD and failed, exit **1**: deletion returned success while the external PNG still existed (`Expected: false`, `Received: true`). Early native-mock setup errors were corrected before this behavioral failure was recorded; they are not evidence of the defect.

After implementation, `tests/export/export-native-cache-discovery.test.ts` passes **9 tests**, including:

- Preregistration external PNG, internal PNG and internal Print PDF removed by the actual deletion orchestrator without root injection.
- Unrelated internal/external files preserved.
- Explicitly unavailable external cache accepted while internal artifacts are removed.
- Discovery failure preserves existing registry metadata, releases the gate and succeeds on retry.
- Failed file deletion remains recoverable after simulated restart without JS ownership.
- Access failures, incomplete results and missing native integration fail closed.
- Unreadable/malformed registry metadata remains distinct, retained and retryable after the underlying failure is resolved.

Only the Android location boundary is mocked. The real local JS bridge, production discovery, filesystem operations and deletion orchestrator run against the stateful filesystem adapter. The regression asserts that the native method is actually called and fails if production discovery wiring is removed. No test manually configures discovery roots.

## Actual verification

Targeted export regressions were run before the full gates.

| Gate | Exit | Result |
|------|------|--------|
| Baseline preregistration regression | 1 | Expected behavioral failure |
| Corrected initial regression | 0 | PASS |
| All targeted export suites | 0 | 9 suites / 58 tests |
| Expo Android autolinking search | 0 | Module and class discovered |
| TypeScript | 0 | PASS |
| Full Jest | 0 | 77 suites / 573 tests; normal termination |
| ESLint | 0 | No errors; 4 existing warnings |
| RuStore release validator | 0 | PASS |
| Google Play release validator | 0 | PASS; production ads disabled |
| Working-tree `git diff --check` | 0 | PASS |
| `git diff --check 7bfa58f29eebb3bdae0255fa1296e49da87ad2f2..HEAD` | 0 | Rechecked after commits |
| Signing | SKIPPED | Credentials unavailable |

Warnings were not suppressed. Expected notification cancellation failure-injection warnings remain visible. Phase 5.10 provenance regressions and PNG/PDF completion-during-wipe tests pass. Running implementation tests is not independent acceptance of invariants A or C.

## Remaining limitations / scope

A newly built native binary is required to include this module; an older binary fails deletion truthfully instead of silently accepting missing discovery. No native build or Android-device verification was performed. OPPO external-cache selection, actual permissions, process termination/restart and native error behavior remain physical acceptance checks.

No source-provenance rewrite or changes to salary, widgets, templates, localization, advertising policy or root package dependencies. No production APK/AAB, emulator, OPPO, VPN/packet capture, main merge, Phase 6 or forestMusicDevTools modification. External copies already shared cannot be recalled. Network packet capture remains **NOT PASS**.
