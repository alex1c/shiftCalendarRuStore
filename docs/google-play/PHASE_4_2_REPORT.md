# Phase 4.2 — Targeted Behavioral Fixes

**STATUS:** PHASE 4.2 BEHAVIORAL FIXES COMPLETE — READY FOR TARGETED CODEX RECHECK
**Branch:** `feature/google-play-adaptation`
**Baseline SHA:** `cf54ede5fb359ed6967c7a99f516dd3b4e6abed7`
**Final SHA:** `3409e96ad69b4c4499d0f752f4884de95ebe13d9`
**Google Play production ads:** still **disabled**
**Merge to main:** not performed
**Phase 5:** not approved — independent Codex recheck required

## Closure matrix

| ID | Finding | Status | Reproduction | Failing→passing test | Production path |
|----|---------|--------|--------------|----------------------|-----------------|
| P1-2 | Screens/forms used UI currency | **CLOSED** | IDR salary + RUB preference showed RUB 123.45 | `tests/i18n/salary-authoritative-denomination.test.ts` A–F | `SalaryScreen`, `StatsScreen`, `SalarySettingsForm` via `resolveAuthoritativeSalaryCurrency` |
| P1-5 async | Generation unused; stale writes restore | **CLOSED** | Delayed `saveNotificationSettings` after wipe | `tests/privacy/clear-local-data-orchestration.test.ts` A–C,G | `runLocalDataWrite` + `beginLocalDataWipe` drain in `AppBootstrap` / `clearAllLocalAppData` |
| P1-5 cancel | Adapter swallowed cancel failure | **CLOSED** | Enum + fallback both throw | `tests/notifications/cancel-shift-reminders-result.test.ts` | Real `NotificationService.cancelShiftReminderNotifications` → `{ok}` checked by wipe |
| P2 CycleItem / custom RU | Hardcoded Russian controls | **CLOSED** | CycleItem / CustomBuilder leftovers | Catalog parity + wired `useI18n` | Onboarding screens |
| P2 PDF units | Preformatted Russian `ч` / day plurals | **CLOSED** | EN PDF contained `ч` | `tests/i18n/pdf-summary-semantics.test.ts` hours/leave | Structured `quantity` + `localize-pdf` |
| P2 validator | Source-string identity sniff | **CLOSED** | — | Validator spawns identity Jest | `scripts/validate-release-config.cjs` |

Accepted unchanged: P1-1, P1-3 semantics mapping, P1-4 interstitial.

## Root causes and minimal fixes

### P1-2
- **Cause:** `SalaryScreen` / `StatsScreen` / `SalarySettingsForm` formatted and parsed with `useI18n().currency`.
- **Fix:** Persisted `salarySettings.currencyCode` / scale is authoritative; UI preference only seeds **new** drafts (`defaultSalarySettingsForCurrency`). Display/parse/save use that denomination.

### P1-5 wipe race
- **Cause:** `clearGeneration` bumped but persists ignored it; delayed AsyncStorage writes could restore deleted data; memory reset was fire-and-forget.
- **Fix:** `local-data-mutation-gate.ts` — block new writes, bump generation, **drain in-flight**, then scrub. `runLocalDataWrite` wraps AppBootstrap persists; stale reads ignore outdated generation; i18n + consent register provider resets.

### P1-5 cancel false success
- **Cause:** `cancelShiftReminderNotifications` caught both failures and returned void.
- **Fix:** Returns `{ ok, error? }`; successful fallback still `ok: true`; wipe fails when `ok: false`.

## Automated results

| Check | Result |
|-------|--------|
| TypeScript | PASS |
| ESLint | 0 errors |
| Jest | **361** PASS |
| RuStore validator | PASS (signing skipped) |
| Google Play validator | PASS (signing skipped) |
| `git diff --check 0deb408..HEAD` | PASS after PHASE_4_1 trailing-whitespace trim |

## Scope confirmations

- Google Play production ads remain disabled.
- Advertising frequency / accepted P1-1/3/4 not redesigned.
- No QA APK rebuild this phase (device QA follows source approval).
- No merge to main; Phase 5 not approved.

