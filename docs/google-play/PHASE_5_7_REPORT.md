# Phase 5.7 — Final Checkpoint B Corrective Implementation

**Verdict target: PHASE 5.7 FIXES COMPLETE — READY FOR FINAL TARGETED CHECKPOINT B RECHECK.**

This is **not** a self-approval of Checkpoint B.

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline (audited REJECT tip) | `2a744142377575e4e8f85509d7d83a7662b21439` |
| Phase 4 baseline | `7bfa58f29eebb3bdae0255fa1296e49da87ad2f2` |
| Implementation SHA | `328c42f3306c2988d85315f8fd427d0b4542e3c2` |
| Final SHA | *(branch tip after this docs commit)* |
| Google Play production ads | Disabled (preserved) |
| Phase 6 | Still blocked |

## Scope

Fixed only the four remaining open findings after Checkpoint B targeted recheck REJECT:

| ID | Severity | Topic |
|----|----------|-------|
| B-05A | P1 | Completed exports survive successful deletion |
| B-05B | P1 | Stale sharing / advertising callbacks |
| B-02A | P1 | Interval-mode fixed-pay night eligibility |
| B-02B | P2 | Incorrect paid-night-hours reporting |

Seven original findings (B-01, B-03, B-04, B-06, B-07, B-08, B-09) and the earlier B-02/B-05 generation-drain work remain accepted — not reopened.

---

## B-05A — Completed exports survive successful deletion

| Field | Detail |
|-------|--------|
| Root cause | Cleanup matched an incomplete prefix set and did not own production filenames such as `Moi_grafik_smen_2026-11.pdf` / `.png`. |
| Production files | `src/export/export-wipe-coordination.ts`, `CalendarPdfService.ts`, `CalendarImageService.ts`, `CalendarIcsService.ts`, `src/privacy/clear-local-data.ts`, `tests/setup.ts` (stateful FS) |
| Implementation | Authoritative `Paths.cache/shift-calendar-exports` directory for new artifacts; legacy root-cache scrub for `Moi_grafik_smen_*`, `shift_schedule_*`, `calendar_*`, `grafik_*`, `print.pdf`, native capture temps. Failures propagate through the deletion orchestrator. |
| Fail-before | Codex / recheck: wipe `ok:true` while `Moi_grafik_smen_2026-11.pdf` and `.png` remained. |
| Pass-after | `tests/export/export-cleanup-ownership.test.ts` — production filename generators + `createCalendarPdf` / `createCalendarIcs` + `clearAllLocalAppData`; unrelated files preserved; exit **0**. |
| Remaining limitations | External share recipients retain copies already handed off; cannot recall them. |
| Physical verification | Deferred (OPPO / device wipe with real exports). |

## B-05B — Stale sharing and advertising callbacks

| Field | Detail |
|-------|--------|
| Root cause | Share handoff did not re-check wipe epoch after `isAvailableAsync`; share-return timers could fire after deletion; create-then-share UI used `0` as “unset epoch”, colliding with live generation `0`. |
| Production files | `export-wipe-coordination.ts` (`runGuardedShareHandoff`), `ShareExportController.ts`, `ShareExportScreen.tsx`, PDF/PNG/ICS share services, `local-data-mutation-gate.ts` (`registerWipeBeginListener`) |
| Implementation | Creation epoch carried through share; assert after availability and before `shareAsync`; freeze epoch for 400 ms share-return timer; cancel timers on wipe begin; never refresh a stale export to a new live generation. |
| Fail-before | Recheck A: delayed `isAvailableAsync` → wipe → resume → `shareAsync` called. Recheck B: wipe before 400 ms → interstitial requested. Intermediate Jest: `docs/google-play/evidence/phase-5.7-fail-before-after.txt` (PDF shareAsync called; interstitial controller `shared:false` on epoch-0). |
| Pass-after | `tests/export/export-stale-share.test.ts` + `share-controller.test.ts` — PDF/PNG/ICS zero `shareAsync` after wipe-during-availability; zero interstitial after wipe; exactly one on normal flow; exit **0**. |
| Remaining limitations | If share handoff already occurred, external copies cannot be recalled; wipe does not wait indefinitely for the system share sheet. |
| Physical verification | Deferred device share + wipe. |

## B-02A — Interval-mode fixed-pay eligibility

| Field | Detail |
|-------|--------|
| Root cause | `isNightShift: timed.nightMinutes > 0 \|\| nightKind` let night-kind day shifts win night premium with zero overlap. |
| Production files | `src/domain/salary.ts` (`applyCategoryPremiums`) |
| Implementation | Interval + fixed: eligibility from paid night overlap only. Legacy `whole_shift_kind` unchanged. Precedence night > holiday > weekend preserved. |
| Fail-before | Sat night-kind 08:00–16:00, interval 22:00–06:00, fixed 100000, night +20%, weekend +100% → **120000** (expected **200000**). |
| Pass-after | `tests/domain/salary-checkpoint-b-remaining.test.ts` + retained `salary-checkpoint-b.test.ts` — total **200000**, night bonus **0**, weekend **100000**; exit **0**. |
| Remaining limitations | No new statutory payroll policy. |

## B-02B — Paid-night-hours reporting

| Field | Detail |
|-------|--------|
| Root cause | Category classification overwrote `nightMinutes` with whole paid duration when night premium won for fixed shifts. |
| Production files | `src/domain/salary.ts`; SalaryScreen already maps `totals.nightMinutes` |
| Implementation | Interval mode always stores actual paid night overlap on the slice; premium category selection no longer replaces that field. |
| Fail-before | 20:00–08:00, night 22:00–06:00, fixed pay → displayed night **720** (expected **480**). |
| Pass-after | Remaining + decision-table tests: `nightMinutes === 480` with whole-shift night premium still paid; disabled night still reports overlap; exit **0**. |
| Remaining limitations | Legacy `whole_shift_kind` still reports full paid duration as night minutes when kind is night (documented). |

## Additional coverage

- Independent premium decision table (not driven by production `classifyCategoryPremium` helper expectations).
- Prior 2304 night-hour combination audit behavior preserved via existing B-01 / salary-time suites.

---

## Automated gates (recorded)

| Gate | Exit | Notes |
|------|------|-------|
| TypeScript `tsc --noEmit` | **0** | `evidence/phase-5.7-tsc.txt` |
| Full Jest | **0** | **73** suites, **537** tests — `evidence/phase-5.7-jest.txt` |
| ESLint | **0** | 0 errors, **4** pre-existing warnings — `evidence/phase-5.7-eslint.txt` |
| validate rustore | **0** | Signing **SKIPPED** (credentials unset) |
| validate googleplay | **0** | GP production ads remain disabled; signing SKIPPED |
| `git diff --check` (worktree) | **0** | |
| `git diff --check 7bfa58f..HEAD` | **0** | Re-verify after commit |

Asynchronous Jest notification warnings (permission / cancel paths) were **not** suppressed.

## Specs updated

- `docs/google-play/SALARY_CALCULATION_SPEC.md`
- `docs/google-play/DATA_INVENTORY.md`
- `docs/google-play/IMAGE_EXPORT_ARCHITECTURE.md`
- `docs/google-play/ICS_EXPORT_SPEC.md`
- `docs/google-play/CHECKPOINT_B_FIX_MATRIX.md`

## Out of scope (honored)

No Phase 6, no APK/AAB, no emulator, no OPPO wait, no VPN/packet capture, no GP production ads enablement, no first-calc.com / forestMusicDevTools edits, no merge to main. Unrelated untracked artifacts preserved.

## SHAs

| Role | SHA |
|------|-----|
| Baseline (REJECT tip) | `2a744142377575e4e8f85509d7d83a7662b21439` |
| Implementation | `328c42f3306c2988d85315f8fd427d0b4542e3c2` |
| Final (docs SHA stamp) | 53b07b458d38a7632905ee7433f70cdd3a3496a6 |
