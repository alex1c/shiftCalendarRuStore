# Checkpoint B Fix Matrix (Phase 5.6)

**Audited target:** `5747566`  
**Accepted Phase 4 baseline:** `7bfa58f`  
**Codex Checkpoint B verdict (pre-fix):** REJECT  
**This document:** implemented corrective fixes — not a self-approval of Checkpoint B.

| ID | Severity | Status |
|----|----------|--------|
| B-01 | P1 | Fixed |
| B-02 | P1 | Fixed |
| B-03 | P1 | Fixed |
| B-04 | P1 | Fixed |
| B-05 | P1 | Fixed |
| B-06 | P2 | Fixed |
| B-07 | P2 | Fixed |
| B-08 | P2 | Fixed |
| B-09 | P2 | Fixed |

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
| Implementation SHA | _(feature commit)_ |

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
| Implementation SHA | _(feature commit)_ |

## B-03 — Continental template duration mismatch

| Field | Detail |
|-------|--------|
| Original finding | Continental advertised 8h but factory night used legacy 20:00–08:00 (12h). |
| Root cause | Shared `night` built-in clocks reused without Continental override. |
| Production files | `src/domain/shift-types.ts` (`applyContinentalNightHours`), `src/domain/schedule.ts`, `src/domain/schedule-templates/catalog.ts`, `docs/google-play/INTERNATIONAL_SHIFT_TEMPLATES.md`, `docs/google-play/specs/international-shift-templates.v1.json`, golden tests |
| Fail-before / Pass-after | `tests/domain/continental-night.test.ts` + golden clocks — exit **0** after fix |
| Migration | **No silent rewrite** of already-persisted Continental profiles. New factory creates get 22:00–06:00. Explicit `shiftTypes` / user customizations preserved. Optional repair left to user edit. |
| Physical verification | Calendar / Today / widgets / ICS clocks for new Continental profile (OPPO). |
| Implementation SHA | _(feature commit)_ |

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
| Implementation SHA | _(feature commit)_ |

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
| Implementation SHA | _(feature commit)_ |

## B-06 — Incorrect comparison export statistics

| Field | Detail |
|-------|--------|
| Original finding | Mutual sick on Nov 28 counted as common off in export; classifier said not. |
| Root cause | Export used `commonDaysOffInMonth` / `isFreeEffectiveDay` instead of compare classifier. |
| Production files | `src/domain/export-calendar.ts` |
| Pass-after | `tests/domain/export-compare-stats.test.ts` — exit **0** |
| Remaining limitations | Calendar “common free days” helper in profiles remains for non-export UX if still referenced. |
| Physical verification | Combined PNG/PDF common-off list vs Compare screen. |
| Implementation SHA | _(feature commit)_ |

## B-07 — Widget timezone-dependent labels

| Field | Detail |
|-------|--------|
| Original finding | Under America/Los_Angeles, Sunday→Saturday and January→December. |
| Root cause | `Intl.DateTimeFormat` without `timeZone: 'UTC'` on synthetic UTC anchors. |
| Production files | `src/widgets/build-snapshot.ts` |
| Pass-after | `tests/widgets/weekday-month-utc.test.ts` across UTC/LA/NY/Berlin/Jakarta/+14/−11 — exit **0** |
| Remaining limitations | Real schedule civil days remain local; only synthetic label anchors forced UTC. |
| Physical verification | Widget weekday header on OPPO with non-UTC device TZ. |
| Implementation SHA | _(feature commit)_ |

## B-08 — Widget configuration replaces variant

| Field | Detail |
|-------|--------|
| Original finding | Configure updated Small+Compact+Monthly for one id; Monthly last. |
| Root cause | Blind triple `updateAppWidget` without resolving owning provider. |
| Production files | `WidgetConfigureActivity.kt`, `WidgetRenderer.resolveVariantForWidgetId` |
| Automated coverage | Source resolution helper; full AppWidgetManager ownership needs device. |
| Remaining limitations | Physical OPPO multi-variant configure pending. |
| Physical verification | Configure Small vs Monthly independently on OPPO. |
| Implementation SHA | _(feature commit)_ |

## B-09 — Baseline-to-target whitespace gate

| Field | Detail |
|-------|--------|
| Original finding | `git diff --check 7bfa58f..HEAD` failed on trailing whitespace / EOF blanks in Phase 5 docs/evidence. |
| Root cause | Markdown hard-break trailing spaces and evidence CRLF artifacts committed after Phase 4. |
| Production files | Listed docs under `docs/google-play/` (whitespace-only). |
| Pass-after | Committed-range check exit **0** after Phase 5.6 commit. |
| Physical verification | N/A |
| Implementation SHA | _(feature commit)_ |

---

## Preserved accepted architecture

Currency integrity, consent/wipe gate, notification cancel authority, QA/production ads isolation, ICS floating local times, compare semantics (classifier), GP production ads disabled, interstitial policy unchanged.
