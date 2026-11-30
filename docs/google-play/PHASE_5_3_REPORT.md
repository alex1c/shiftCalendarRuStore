# Phase 5.3 — Compare Two Shift Schedules

**Verdict: PHASE 5.3 COMPLETE (automated gates).**

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `80898e4` |
| Feature SHA | `22e4ded` |
| Final SHA | `94a46e4` |
| Feature | Free offline dual-profile schedule comparison |
| Google Play production ads | Disabled (preserved) |
| Production AAB | Not built |
| Merge to main | Not done |
| first-calc repo | Unchanged |

## Delivered

| Area | Result |
|------|--------|
| Pure domain (`compare-schedules.ts`) | Schedule-day categories; `getEffectiveDay` only; horizon **366** days; sick ≠ recreational common off; overnight flag |
| Golden tests | `tests/domain/compare-schedules.test.ts` |
| UI | `CompareSchedulesScreen` — dual selectors, month nav/today, dual abbreviations + common-off wash, stats, day details, legend, light/dark |
| Entry points | More → Compare; Calendar → Compare two schedules (no new bottom tab) |
| Empty state | Path to create / open profiles when &lt;2 profiles |
| Persistence | `@shiftcalendar/compare-preferences-v1` (IDs only, wipe-gated) |
| Ads | Sticky banner placement `compare` (standard RuStore unit / GP logical OTHER) |
| i18n | All 10 locales + catalog parity |
| Docs | `COMPARE_SCHEDULES.md`, `DATA_INVENTORY.md` updated |

## Semantics (explicit)

Results are **schedule-day comparisons**, not proven simultaneous free time. Overnight / extended shifts may cross civil-day boundaries. Vacation retains vacation semantics; sick leave is never counted as a common recreational day off. Salary is never shown on the compare screen.

## Automated verification

| Check | Exit |
|-------|------|
| `tsc --noEmit` | **0** |
| Jest | **0** (427 tests) |
| ESLint | **0** errors |
| `validate:release-config` rustore + googleplay | **0** |
| `git diff --check` | **0** |

Evidence: `docs/google-play/evidence/phase-5.3-*.txt`

## Out of scope / follow-ups

- Physical OPPO QA of the compare screen (optional next)
- Minute-level free-time overlap engine (intentionally not claimed)
- first-calc.com packaging (domain kept portable; no repo changes there)
