# Checkpoint B Fix Matrix (Phase 5.6 + 5.7)

## Phase 5.12 implementation update — independent acceptance pending

Baseline: `d2adee7bb6ca2549b56ac002b8c6f4327f455434`. Implementation: `ef74968114094b8cb04132df383acf1de3b9d581`.

B-05F registry integrity is corrected with explicit error states, fail-closed generation preflight, fresh authoritative reads and serialized mutations. The exact lost-artifact baseline regression exits 1; corrected export checks pass (10 suites / 66 tests), and full Jest passes (78 suites / 581 tests). Prior source provenance and native discovery implementations are preserved. See `PHASE_5_12_REPORT.md` for write-path review, failures, recovery and gate results. Checkpoint B remains REJECT pending independent acceptance; no Phase 6 or production approval.


## Phase 5.11 implementation update — independent acceptance pending

Baseline: `463a2d4d17f57540f92d51acbc3667dcfcab8a83`. Implementation: `1f270389407947a5f2d0b6d6fe192adbc342382f`.

The remaining preregistration external-cache P1 is corrected by a prebuild-safe local Expo module returning the actual Android Context cache locations directly during deletion. Optional startup/root injection was removed. Native discovery and cache-access errors fail complete deletion truthfully; metadata and retry behavior are preserved.

The behavioral baseline regression exits 1; the corrected regression and all targeted export suites exit 0. Full validation: 77 suites / 573 tests, exit 0. Details and native limitations: `PHASE_5_11_REPORT.md`. Phase 5.10 authoritative source acquisition is unchanged. Checkpoint B remains REJECT pending separate acceptance; this implementation does not approve physical behavior or Phase 6.

## Phase 5.10 implementation update — independent acceptance pending

Baseline: `4e2907539233c092e53c8d622199a22cba1b69d4`. Implementation: `70e78f8f154397aee5f1b102534b02748e628bdf`.

The remaining source-provenance P1 is corrected by acquiring detached, frozen primary/comparison data and provenance together from the profile repository using IDs only. Builders and PDF/PNG/ICS consume an issued snapshot; a fresh token cannot be attached to a retained profile. Runtime identity and model-binding checks reject forged snapshots and preview rebinding. Generation checks and the wipe drain cover asynchronous acquisition and incomplete reset.

The preserved fail-before reproduction exited 1; the final nine provenance regressions and eight existing lifecycle invariants exit 0. Full validation is recorded in `PHASE_5_10_REPORT.md` (76 suites / 564 tests).

Historical rows below describe implementation claims, not independent acceptance. Phase 5.9 native ownership/hydration code is unchanged. Invariants A and C were NOT RUN in the last independent audit; no new independent acceptance is claimed here. Checkpoint B and Phase 6 remain unapproved pending separate review.

**Audited target (Phase 5.9 recheck):** `d6347f0900c358af3984b86bda8335c14f8a5f93`
**Accepted Phase 4 baseline:** `7bfa58f29eebb3bdae0255fa1296e49da87ad2f2`
**Codex Checkpoint B verdict:** REJECT (B-02 accepted; B-05 architecture invariants enforced in Phase 5.9)
**This document:** implemented corrective fixes — not a self-approval of Checkpoint B.

| ID | Severity | Status |
|----|----------|--------|
| B-01 | P1 | Fixed (accepted) |
| B-02 | P1 | Fixed (5.6) + remaining B-02A/B-02B in 5.7 |
| B-02A | P1 | Fixed (Phase 5.7) |
| B-02B | P2 | Fixed (Phase 5.7) |
| B-03 | P1 | Fixed (accepted) |
| B-04 | P1 | Fixed (accepted) |
| B-05 | P1 | Fixed (5.6 drain) + remaining B-05A/B-05B in 5.7 |
| B-05A | P1 | Fixed (Phase 5.7) + lifecycle ownership in 5.8 |
| B-05B | P1 | Fixed (Phase 5.7) + prefs/provenance lifecycle in 5.8 |
| B-05C | P1 | Fixed (Phase 5.8) — PDF prefs race before shareAsync |
| B-05D | P1 | Fixed (Phase 5.8/5.9) — native temp ownership before asserts |
| B-05E | P1 | Fixed (Phase 5.8/5.9) — required ExportSourceContext |
| B-05F | P1 | Fixed (Phase 5.9) — registry hydration integrity |
| B-06 | P2 | Fixed (accepted) |
| B-07 | P2 | Fixed (accepted) |
| B-08 | P2 | Fixed (accepted) |
| B-09 | P2 | Fixed (accepted) |

---

## B-01 — Missing early-morning night hours

| Field | Detail |
|-------|--------|
| Original finding | `nightAbsoluteSpans` omitted previous civil-day wrapping night; 00:00–08:00 → 0 night (expected 360); 02:00–10:00 → 0 (expected 240); 24h midnight → 120 (expected 480). |
| Root cause | Loop started at shift’s civil day only; morning continuation of yesterday’s 22:00–06:00 window never generated. |
| Production files | `src/domain/salary-time.ts` |
| Fail-before | `docs/google-play/evidence/phase-5.6-b01-b02-fail-before.txt` — Expected 360/240/480, received 0/0/120; exit **1** |
| Pass-after | `tests/domain/salary-checkpoint-b.test.ts` — exit **0** |
| Remaining limitations | Exact break wall-clock still uses allocation policy when unknown. |
| Physical verification | Not required (pure domain). |
| Implementation SHA | `83a9381` |

## B-02 — Incorrect premium precedence

| Field | Detail |
|-------|--------|
| Original finding | Case A interval fixed-shift Sat overnight: 220000 vs expected 120000. Case B hourly night disabled + weekend: 120000 vs expected 240000. |
| Root cause | Interval+shift applied night and weekend shift counts together; whole_shift_kind parked minutes in night bucket even when night premium disabled, suppressing weekend. |
| Production files | `src/domain/salary.ts` (`applyCategoryPremiums`), `docs/google-play/SALARY_CALCULATION_SPEC.md` |
| Fail-before | Same evidence file — Case A 220000, Case B weekend 0; exit **1** |
| Pass-after | Case A 120000; Case B 240000 — exit **0** |
| Interpretation | Disabled higher premium does not suppress lower. Fixed-shift mutual exclusion is whole-shift. |
| Remaining limitations | No statutory stacking rules beyond documented policy. |
| Physical verification | Salary UI breakdown vs computed amounts on device (deferred OPPO QA). |
| Implementation SHA | 83a9381 |

## B-02A — Interval fixed-pay night eligibility (Phase 5.7)

| Field | Detail |
|-------|--------|
| Original finding | Night-kind 08:00–16:00, zero night overlap, weekend eligible → paid 120000 (night) instead of 200000 (weekend). |
| Root cause | `timed.nightMinutes > 0 \|\| nightKind` in interval fixed mode. |
| Production files | `src/domain/salary.ts` |
| Fail-before | Independent reproduction total **120000**. |
| Pass-after | `tests/domain/salary-checkpoint-b-remaining.test.ts` → **200000**; exit **0**. |
| Remaining limitations | Legacy kind mode retained. |
| Implementation SHA | `328c42f` |

## B-02B — Paid night hours reporting (Phase 5.7)

| Field | Detail |
|-------|--------|
| Original finding | 20:00–08:00 / 22:00–06:00 fixed → UI night hours 720 instead of 480. |
| Root cause | Winning night category copied whole paid duration into `nightMinutes`. |
| Production files | `src/domain/salary.ts` (SalaryScreen already binds `totals.nightMinutes`) |
| Fail-before | Displayed **720**; expected **480**. |
| Pass-after | Remaining + decision-table tests; exit **0**. |
| Remaining limitations | Legacy whole_shift_kind still reports full paid duration for night-kind. |
| Implementation SHA | `328c42f` |

## B-03 — Continental template duration mismatch

| Field | Detail |
|-------|--------|
| Original finding | Continental advertised 8h but factory night used legacy 20:00–08:00 (12h). |
| Root cause | Shared `night` built-in clocks reused without Continental override. |
| Production files | `src/domain/shift-types.ts` (`applyContinentalNightHours`), `src/domain/schedule.ts`, `src/domain/schedule-templates/catalog.ts`, `docs/google-play/INTERNATIONAL_SHIFT_TEMPLATES.md`, `docs/google-play/specs/international-shift-templates.v1.json`, golden tests |
| Fail-before / Pass-after | `tests/domain/continental-night.test.ts` + golden clocks — exit **0** after fix |
| Migration | **No silent rewrite** of already-persisted Continental profiles. New factory creates get 22:00–06:00. Explicit `shiftTypes` / user customizations preserved. Optional repair left to user edit. |
| Physical verification | Calendar / Today / widgets / ICS clocks for new Continental profile (OPPO). |
| Implementation SHA | 83a9381 |

## B-04 — False-success widget deletion

| Field | Detail |
|-------|--------|
| Original finding | Native clear errors swallowed; `File.delete()` failure ignored; wipe returned ok:true. |
| Root cause | JS `catch {}` + Kotlin ignore of failed delete. |
| Production files | `src/widgets/sync-widget-snapshot.ts`, `src/privacy/clear-local-data.ts`, `modules/.../WidgetSnapshotStore.kt`, test mock in `tests/setup.ts` |
| Fail-before | Orchestrator returned ok with throwing adapter (Codex). |
| Pass-after | `tests/widgets/widget-wipe-authoritative.test.ts` — throw/fail → wipe ok:false; retry after release → ok; exit **0** |
| Remaining limitations | Physical native `File.delete` failure recovery on OPPO not device-proven here. |
| Physical verification | Complete local deletion with widgets on OPPO. |
| Implementation SHA | 83a9381 |

## B-05 — Exports recreate deleted data

| Field | Detail |
|-------|--------|
| Original finding | PNG/ICS could finish after wipe using only boolean wipe-in-progress checks. |
| Root cause | Exports not registered in wipe drain/generation gate. |
| Production files | `src/privacy/local-data-mutation-gate.ts` (`runLocalDataExport`), `src/export/export-wipe-coordination.ts`, `CalendarImageService.ts`, `CalendarIcsService.ts`, `CalendarPdfService.ts`, `clear-local-data.ts` |
| Fail-before | Codex: pause capture → wipe ok → release → file published. |
| Pass-after | `tests/export/export-wipe-coordination.test.ts` — pause-before-publish across wipe → `EXPORT_ABORTED_WIPE`; exit **0** |
| Remaining limitations | Files already handed to external share targets are outside app control. Share sheet itself is not held open indefinitely by wipe. |
| Physical verification | PNG/PDF/ICS share + wipe on device. |
| Implementation SHA | 83a9381 |

## B-05A — Completed exports survive wipe (Phase 5.7)

| Field | Detail |
|-------|--------|
| Original finding | Wipe `ok:true` while `Moi_grafik_smen_2026-11.pdf` / `.png` remained. |
| Root cause | Incomplete filename prefix matching; no authoritative owned export directory. |
| Production files | `export-wipe-coordination.ts`, PDF/PNG/ICS services, `clear-local-data.ts`, stateful FS mock |
| Fail-before | Production filenames survived orchestrator success. |
| Pass-after | `tests/export/export-cleanup-ownership.test.ts` — generators + production create services + orchestrator; exit **0**. |
| Remaining limitations | External shared copies not recallable. |
| Implementation SHA | `328c42f` |

## B-05B — Stale share / ad callbacks (Phase 5.7)

| Field | Detail |
|-------|--------|
| Original finding | A: wipe during `isAvailableAsync` still called `shareAsync`. B: wipe before 400 ms still requested interstitial. |
| Root cause | No post-availability epoch check; timers not cancelled / not frozen to creation epoch. |
| Production files | `runGuardedShareHandoff`, `ShareExportController`, `ShareExportScreen`, share services, wipe-begin listeners |
| Fail-before | Recheck A/B + `evidence/phase-5.7-fail-before-after.txt`. |
| Pass-after | `tests/export/export-stale-share.test.ts` — zero shareAsync / zero stale interstitial; exit **0**. |
| Remaining limitations | In-flight system share sheet not forcibly closed; prior handoffs not recallable. |
| Implementation SHA | `328c42f` |

## B-05F — Registry hydration / ownership-before-assert (Phase 5.9)

| Field | Detail |
|-------|--------|
| Original finding | Epoch assert before native URI ownership; optional provenance fallbacks; corrupt registry treated as empty. |
| Root cause | Incomplete lifecycle invariants after Phase 5.8. |
| Production files | `takeNativeExportOwnership`, `ExportSourceContext`, hydration statuses, native discovery, clear-local-data key ordering |
| Pass-after | `tests/export/export-lifecycle-invariants.test.ts` cases A–H; exit **0**. |
| Implementation SHA | `ceb2764` |

## B-05C — PDF preference-loading race (Phase 5.8)

| Field | Detail |
|-------|--------|
| Original finding | Wipe during `readUiPreferences` after availability → `shareAsync` once, then late `EXPORT_ABORTED_WIPE`. |
| Root cause | Await between last epoch assert and `shareAsync`. |
| Production files | `runGuardedShareHandoff` prepare/assert/`shareAsync`, `CalendarPdfService.shareCalendarPdf` |
| Fail-before | Tip `a0b61ee` independent reproduction. |
| Pass-after | `tests/export/export-lifecycle-boundaries.test.ts` — zero `shareAsync`; exit **0**. |
| Implementation SHA | `39168b2` |

## B-05D — Failed PNG publication leaves private files (Phase 5.8)

| Field | Detail |
|-------|--------|
| Original finding | Failed move left view-shot temp (possibly external cache); wipe `ok:true` while file remained. |
| Root cause | No URI ownership registry; wipe assumed `Paths.cache` + prefixes only. |
| Production files | `publishOwnedExportFile`, ownership registry, `releaseCapture`, `clearAppOwnedExportCacheFiles` |
| Pass-after | Lifecycle ownership tests — external URI cleaned / wipe removes registered; exit **0**. |
| Implementation SHA | `39168b2` |

## B-05E — Stale preview fresh epoch (Phase 5.8)

| Field | Detail |
|-------|--------|
| Original finding | Retained model after wipe → recapture with new valid epoch. |
| Root cause | Epoch minted at capture invocation, not source-data bind time. |
| Production files | `CalendarExportModel.sourceEpoch`, services `resolveExportEpoch`, `ShareExportScreen` preview session |
| Pass-after | Stale PNG/PDF/ICS reject; no `captureRef`; exit **0**. |
| Implementation SHA | `39168b2` |

## B-06 — Incorrect comparison export statistics

| Field | Detail |
|-------|--------|
| Original finding | Mutual sick on Nov 28 counted as common off in export; classifier said not. |
| Root cause | Export used `commonDaysOffInMonth` / `isFreeEffectiveDay` instead of compare classifier. |
| Production files | `src/domain/export-calendar.ts` |
| Pass-after | `tests/domain/export-compare-stats.test.ts` — exit **0** |
| Remaining limitations | Calendar “common free days” helper in profiles remains for non-export UX if still referenced. |
| Physical verification | Combined PNG/PDF common-off list vs Compare screen. |
| Implementation SHA | 83a9381 |

## B-07 — Widget timezone-dependent labels

| Field | Detail |
|-------|--------|
| Original finding | Under America/Los_Angeles, Sunday→Saturday and January→December. |
| Root cause | `Intl.DateTimeFormat` without `timeZone: 'UTC'` on synthetic UTC anchors. |
| Production files | `src/widgets/build-snapshot.ts` |
| Pass-after | `tests/widgets/weekday-month-utc.test.ts` across UTC/LA/NY/Berlin/Jakarta/+14/−11 — exit **0** |
| Remaining limitations | Real schedule civil days remain local; only synthetic label anchors forced UTC. |
| Physical verification | Widget weekday header on OPPO with non-UTC device TZ. |
| Implementation SHA | 83a9381 |

## B-08 — Widget configuration replaces variant

| Field | Detail |
|-------|--------|
| Original finding | Configure updated Small+Compact+Monthly for one id; Monthly last. |
| Root cause | Blind triple `updateAppWidget` without resolving owning provider. |
| Production files | `WidgetConfigureActivity.kt`, `WidgetRenderer.resolveVariantForWidgetId` |
| Automated coverage | Source resolution helper; full AppWidgetManager ownership needs device. |
| Remaining limitations | Physical OPPO multi-variant configure pending. |
| Physical verification | Configure Small vs Monthly independently on OPPO. |
| Implementation SHA | 83a9381 |

## B-09 — Baseline-to-target whitespace gate

| Field | Detail |
|-------|--------|
| Original finding | `git diff --check 7bfa58f..HEAD` failed on trailing whitespace / EOF blanks in Phase 5 docs/evidence. |
| Root cause | Markdown hard-break trailing spaces and evidence CRLF artifacts committed after Phase 4. |
| Production files | Listed docs under `docs/google-play/` (whitespace-only). |
| Pass-after | Committed-range check exit **0** after Phase 5.6 commit. |
| Physical verification | N/A |
| Implementation SHA | 83a9381 |

---

## Preserved accepted architecture

Currency integrity, consent/wipe gate, notification cancel authority, QA/production ads isolation, ICS floating local times, compare semantics (classifier), GP production ads disabled, interstitial policy unchanged.
