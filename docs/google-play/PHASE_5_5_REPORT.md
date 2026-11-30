# Phase 5.5 — International Salary Calculation and Unpaid Breaks

**Verdict: PHASE 5.5 COMPLETE — INTERNATIONAL SALARY CALCULATION READY.**

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `e32f675` |
| Feature SHA | _(filled after commit)_ |
| Final SHA | _(filled after commit)_ |
| Feature | Unpaid breaks, paid-hour semantics, premium stacking, Salary breakdown |
| Google Play production ads | Disabled (preserved) |
| Production AAB | Not built |
| Merge to main | Not done |
| Checkpoint B | Not started (stop after this report) |

## Existing implementation audit (pre-change)

| Area | Pre-5.5 capability |
|------|-------------------|
| Domain | Hourly + per-shift modes; night bps; OT; extra-shift multiplier; integer minors |
| Currency | Checkpoint A: authoritative `currencyCode` / scale; legacy RUB; IDR scale 1 |
| Night | Whole-shift kind classification |
| Breaks | Only `shift.breakMinutes` via `workDurationMinutes` |
| Stats | Effective-day walk shared with salary |
| Backup / wipe | Salary document in backup; shared mutation gate |
| Templates | International presets unchanged |
| Overrides | Vacation/sick unpaid; custom / OT / extra supported |
| Ads | Bottom banners on Salary + Salary Settings |

5.5 **extends** these paths; it does not replace the estimator or add tax engines.

## Delivered

| Area | Result |
|------|--------|
| Unpaid breaks | Default + shift-type map + legacy `shift.breakMinutes`; clamp ≤ scheduled |
| Paid vs scheduled | Separate scheduled / unpaid / paid minute totals |
| Hourly vs shift | Hourly pay uses paid minutes; fixed shift pay unchanged by breaks |
| Night intervals | Configurable window incl. midnight cross; `whole_shift_kind` default |
| Break allocation | `from_day_first` \| `from_night_first` \| `proportional` (no invented clock) |
| Premiums | Weekend + explicit holiday dates; stack rule night > holiday > weekend |
| Salary UI | Duration + money breakdown; month nav / profile selection preserved |
| Currency | Checkpoint A preserved; no FX; language-safe minors |
| Compatibility | New fields default 0 / off → legacy totals unchanged |
| Calendar boundary | Widgets / notifications / ICS / compare clocks untouched |
| i18n | All 10 locales (break, premiums, breakdown, validation, disclaimer) |
| Privacy | Local only; wipe gate; no salary in share/ICS by default |
| Ads | Existing salary banners only; no new interstitials |
| Spec | `SALARY_CALCULATION_SPEC.md` (portable; no first-calc repo edits) |

## Calculation examples

1. **Legacy hourly** — 12 h day, 450/h, break fields 0 → 540.00 major (scale 100).  
2. **Hourly + 60 min break** — scheduled 12 h, paid 11 h.  
3. **Shift 5000 + 90 min break** — pay still 5000; break hours shown.  
4. **Night interval 20–08 vs 22–06** — 8 h night; day-first 60 min break leaves night intact.

Rounding: `mulDivRound` half-up on integer minor units (`payForMinutes`, `applyBps`, `applyMultiplier`).

## Localization

RU, EN, DE, ES, FR, PT-BR, IT, PL, TR, ID — typed catalog parity for new
`salary.*` keys. User-defined shift names unchanged.

## Privacy

Salary rates, breaks, and amounts stay on-device. Enable analytics (if any)
remain flag-only. `persistSalarySettings` uses `runLocalDataWrite`;
`clearAllLocalAppData` removes `@shiftcalendar/salary`.

## Automated verification

| Check | Exit |
|-------|------|
| `tsc --noEmit` | **0** |
| Jest full suite | **0** (471 tests, 64 suites) |
| ESLint | **0** errors (pre-existing warnings only) |
| `validate:release-config --store=rustore` | **0** |
| `validate:release-config --store=googleplay` | **0** |
| `git diff --check` | **0** |

Evidence: `docs/google-play/evidence/phase-5.5-jest.txt`, `phase-5.5-eslint.txt`

## Known limitations

- Not statutory payroll / tax / net pay.  
- No remote or locale-inferred holiday calendars.  
- Break wall-clock position optional (allocation policy when unknown).  
- Physical device acceptance deferred to consolidated Codex Checkpoint B.  
- No production AAB; no merge to main.

## Scope compliance

No cloud sync; no widget/compare/export redesign; no unrelated dependency
upgrades; no first-calc package; GP production ads remain disabled.
