# Phase 4.3 — Complete Coordinated Local Data Reset

**STATUS:** PHASE 4.3 RESET COORDINATION COMPLETE — READY FOR FINAL TARGETED RECHECK
**Branch:** `feature/google-play-adaptation`
**Baseline SHA:** `cc2521e01f510caa125c92861cb17ee483bb3de0`
**Final SHA:** `8b6d53fa48c58468b17a0add5658da4495abf0c9`
**Google Play production ads:** still **disabled**
**Merge to main:** not performed
**Phase 5:** not approved — independent Codex recheck required

## Asynchronous operation inventory

| Category | Production call sites | Wipe coordination |
|----------|----------------------|-------------------|
| Profile / schedule / salary / notification writes | `AppBootstrap` persist* via `runLocalDataWrite` | Drained before scrub |
| UI preference writes | `I18nProvider.applyPrefs` → `writeUiPreferences` via `runLocalDataWrite` | Drained; state apply only if ok |
| UI preference / reload reads | `I18nProvider` mount + `reloadPreferences` | Generation check after read |
| Consent writes (user) | `PrivacyConsentProvider.savePurposes` via `runLocalDataWrite` | Drained; no SDK re-enable on abort |
| Consent writes (wipe-internal dual-deny) | `clearAllLocalAppData` → `writePersistedPrivacyConsent` directly | **Not** gated (avoids deadlock) |
| Consent restore reads | `PrivacyConsentProvider` mount | Generation check; cannot re-enable SDKs |
| Reminder reschedule | `rescheduleShiftNotifications` via `runLocalDataReschedule` | Pipeline epoch invalidated; drained before cancel |
| Native schedule loop | `scheduleShiftReminderPlan` | Epoch / wipe check between items |
| Bootstrap cold reads | `AppBootstrap` mount / refresh / restore | Generation check after reads |
| Provider RAM resets | i18n + consent + AppBootstrap memory reset | Run after drain, before scrub |
| Ads first-launch / launch counter / UI hints | Cleared with ancillary keys | Removed in multiRemove |
| PDF / backup reads | Read-only preference reads | Not mutation; wipe clears storage afterward |

## Mutation gate coverage matrix

| API | Role |
|-----|------|
| `runLocalDataWrite` | User persists (bootstrap, prefs, consent saves) |
| `runLocalDataReschedule` | Reminder rebuild pipeline |
| `beginLocalDataWipe` | Block mutations, bump generation, invalidate reschedule epoch, drain writes then reschedules |
| `endLocalDataWipe` | Release lock (success and failure paths) |
| `isLocalDataGenerationCurrent` | Invalidate stale reads / mid-pipeline work |

## Original races (fail-before evidence)

Recorded against baseline behavior before the gate extension (`docs/google-play/evidence/phase-4.3-fail-before.txt`):

| Race | Assertion | Process exit |
|------|-----------|--------------|
| A preference write after wipe | Preferences restored / stack overflow on ungated delay | **1** |
| B consent restore after wipe | (covered in suite; grants re-applied without generation check) | **1** |
| D paused reschedule | `scheduleShiftReminderPlan` called after wipe.ok | **1** |

Suite result: `Test Suites: 1 failed` · `Tests: 3 failed` · **EXIT=1**.

## Pass-after evidence

`tests/privacy/phase43-reset-coordination.test.ts` A–I + retained orchestration F.

Full Jest (no `--forceExit`):

| Run | Suites | Tests | Exit code |
|-----|--------|-------|-----------|
| 1 | 49 passed | 370 passed | **0** |
| 2 | 49 passed | 370 passed | **0** |

Evidence: `docs/google-play/evidence/phase-4.3-jest-run1.txt`, `phase-4.3-jest-run2.txt`.

## Minimal implementation summary

1. Extended `local-data-mutation-gate` with reschedule tracking, pipeline epoch, and ordered drain.
2. Wired preference + consent user writes through `runLocalDataWrite`; invalidated stale restores.
3. Coordinated real `reschedule.ts` + per-item schedule abort with wipe epoch.
4. Kept wipe-internal dual-deny outside the user write gate (no nested acquisition / deadlock).
5. Fixed orchestration test teardown (unmount renderers, await acts).
6. Localized remaining CustomBuilder / CustomShiftEditor a11y labels.

## Automated checks

| Check | Result |
|-------|--------|
| TypeScript | PASS |
| ESLint | 0 errors |
| Jest run 1 | **370 PASS, exit 0** |
| Jest run 2 | **370 PASS, exit 0** |
| RuStore validator | PASS (signing skipped) |
| Google Play validator | PASS (signing skipped) |
| `git diff --check 0deb408..HEAD` | PASS |

## Remaining limitations

- Does not delete vendor-server data or external exported files.
- AsyncStorage multi-key consent journal is still best-effort under process death (pre-existing).
- Network packet capture / SDK telemetry evidence unchanged.
- Independent Codex recheck required before Phase 5.

## Confirmations

- Accepted P1-1…P1-4 and salary/PDF/ads designs preserved.
- Google Play production advertising remains disabled.
- No APK/AAB build; no merge to main.
