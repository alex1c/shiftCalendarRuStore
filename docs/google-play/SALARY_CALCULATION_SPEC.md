# Salary Calculation Specification (Portable)

Portable description of the offline gross earnings estimator in
`shiftCalendarRuStore`. Suitable for a future first-calc.com integration.
This document does **not** create a shared package and does not modify
any external repository.

**Status:** Phase 5.5
**Scope:** Configurable gross estimate — not statutory payroll, tax, or
country-compliance engines.

---

## 1. Input contract

### 1.1 Schedule inputs

| Field | Type | Notes |
|-------|------|--------|
| `WorkSchedule` | domain object | Cycle + shift types; identifiers stable |
| `DayOverrideMap` | date → override | Effective-day engine (`getEffectiveDay`) |
| Civil range | `YYYY-MM-DD` inclusive | Month UI or any clamped period |

Leave types (`vacation`, `sick`, `dayOff`, `off`) contribute **zero** pay
unless a future explicit leave-pay mode is configured (not present).

### 1.2 Compensation settings (`SalarySettings`)

| Field | Default (legacy) | Role |
|-------|------------------|------|
| `mode` | `hourly` \| `shift` | Payment mode |
| `hourlyRateMinor` / `shiftRateMinor` | integers | Rates in minor units |
| `nightBonusEnabled` / `nightBonusBps` | off / 2000 | Additive night differential |
| `overtimeEnabled` / multipliers / OT hourly | off | OT bucket only |
| `extraShiftMultiplierHundredths` | 100 | Extra-shift coefficient |
| `currencyCode` / `currencyMinorScale` | RUB / 100 | Authoritative denomination |
| `defaultUnpaidBreakMinutes` | **0** | Profile default unpaid break |
| `shiftTypeBreakMinutes` | `{}` | Per shift-type override |
| `nightPayMode` | `whole_shift_kind` | Legacy vs interval overlap |
| `nightIntervalStart` / `End` | `22:00` / `06:00` | Configurable; may cross midnight |
| `breakAllocation` | `from_day_first` | When only total break is known |
| `weekendPremiumEnabled` / `Bps` | off / 0 | Sat–Sun civil date |
| `holidayPremiumEnabled` / `Bps` / `holidayDates` | off / 0 / `[]` | Explicit dates only |

Changing interface language or global UI currency **never** reinterprets
stored minor integers. No FX conversion.

---

## 2. Break semantics

### 2.1 Resolution priority

For each effective work day:

1. `shiftTypeBreakMinutes[shift.id]` if present
2. else `defaultUnpaidBreakMinutes` if `> 0`
3. else legacy `shift.breakMinutes` (including override-built shifts)

### 2.2 Durations (always minutes, integers)

| Quantity | Definition |
|----------|------------|
| Scheduled duration | Clock span `start→end` via `shiftDurationMinutes` (overnight / 24h aware) |
| Unpaid break | `min(resolvedBreak, scheduled)` |
| Paid working duration | `max(0, scheduled − unpaid break)` |

### 2.3 Mode distinction (mandatory)

| Mode | Effect of unpaid break |
|------|------------------------|
| **Hourly** | Reduces paid minutes → reduces base pay |
| **Fixed per-shift** | Break is **reported** but does **not** reduce the agreed shift payment |

### 2.4 Night + break allocation

- If break **clock position** is unknown, the app does **not** invent a
  wall-clock placement. It uses `breakAllocation`:
  - `from_day_first` — subtract from day bucket, then night
  - `from_night_first` — subtract from night, then day
  - `proportional` — split by day/night share
- Interval night mode: night minutes = overlap of shift span with the
  configurable night window; unpaid break is then allocated once
  (no double subtraction).
- Legacy `whole_shift_kind`: entire paid duration counts as night when
  the effective paid kind is night.

---

## 3. Paid-hour calculation

Walk each civil date in range → `getEffectiveDay` → `salarySliceForDay`:

| Override | Behaviour |
|----------|-----------|
| Leave / off | Empty slice |
| Extra shift | Paid minutes → `extra*` buckets (no category premiums) |
| Overtime | Base shift paid as regular; `overtimeMinutes` separate |
| Work / custom / work override | Regular + category classification |

`effectiveWorkMinutes` (stats / calendar) may include OT extras; salary
**never** pays the combined total and a second full OT pass.

---

## 4. Premium calculation

### 4.1 Stacking (explicit)

At most **one** additive category premium per paid minute / shift:

**night > holiday > weekend**

A **disabled** or ineligible higher-priority premium must **not** suppress a
lower eligible premium (Checkpoint B Case B).

- **Fixed per-shift + interval mode:** night-premium *eligibility* comes
  **only** from actual paid night-interval overlap. Shift kind is ignored.
  A night-kind day shift with zero overlap does not take night; a day-kind
  overnight shift with overlap may. Mutual exclusion remains whole-shift.
- **Fixed per-shift + whole_shift_kind (legacy):** night-kind still drives
  eligibility when the night premium is enabled.
- **Hourly + interval mode:** per paid minute — enabled night premium covers
  night minutes; remaining day minutes may take holiday/weekend.
- **Hourly + whole_shift_kind:** enabled night on night-kind wins; when night
  is disabled, holiday/weekend may apply to the paid minutes.

### Paid night hours vs premium category

`nightMinutes` / SalaryScreen “paid night hours” always report **actual paid
night-interval overlap** in interval mode — not the whole paid duration and
not “hours of the winning premium category”. A fixed-rate shift may receive a
whole-shift night premium while displaying only the overlapping night hours.
Disabled night premium must not hide actual paid night hours.

Overtime and extra-shift multipliers apply only to their own buckets —
never stacked onto night/weekend/holiday premiums.

### Night window intersection

Wrapping night intervals (e.g. 22:00–06:00) include the **previous** civil
day’s evening segment so early-morning shifts (00:00–08:00) correctly accrue
night minutes. Spans are half-open; overlaps are not double-counted.

### 4.2 Formulas (integer minor units)

- Base hourly: `payForMinutes(minutes, rate) = mulDivRound(minutes, rate, 60)`
- Night / weekend / holiday additive: `applyBps(basePay, bps)`
- OT / extra: `applyMultiplier(basePay, hundredths)`
- Shift mode base: `shifts × shiftRateMinor` (breaks ignored for pay)

Total = base + night + weekend + holiday + overtime + extra.

### 4.3 Holidays

Only `holidayDates` (`YYYY-MM-DD`). Never inferred from language,
currency, or a remote holiday service.

---

## 5. Currency and rounding policy

1. Persist **integer minor units** only.
2. `currencyCode` + `currencyMinorScale` on the salary document are
   authoritative (legacy missing → RUB / 100).
3. IDR uses scale `1` (zero-decimal).
4. All money math uses `mulDivRound` (half-up on integer division).
5. Never accumulate IEEE floats across days — sum integer minors.
6. Display formatting uses the salary denomination, not UI preference.
7. No exchange-rate conversion when changing currency preference.

---

## 6. Golden test vectors (independently derived)

| Case | Expectation |
|------|-------------|
| Legacy 2-2 day, hourly 450/h, no breaks | 12h → 540_000 minor |
| Same + 60 min unpaid | 11h paid; scheduled still 12h |
| Shift mode 5000 + 90 min break | Pay still 500_000; break reported |
| Break ≥ duration | Paid 0; break clamped to scheduled |
| Overnight 20–08 vs night 22–06 | 8h night / 4h day |
| Break from_day_first 60 | Day 3h paid; night 8h |
| Sat night + night & weekend on | Night wins; weekend 0 |
| Explicit holiday date | Holiday premium only on listed dates |
| 24h `08:00–08:00` − 60 break | 23h paid |
| OT 120 @ 1.5× | Regular 12h + OT pay separate |
| Custom 09–17 break 30 | Scheduled 8h, paid 7.5h |
| IDR rate 50000 scale 1 | Minors unchanged semantics |
| Language / UI currency change | Stored minors unchanged |
| `defaultUnpaidBreakMinutes` omitted | Normalizes to 0; legacy totals match |

Regression suite: `tests/domain/salary.test.ts`,
`tests/domain/salary-breaks.test.ts`,
`tests/i18n/salary-*.test.ts`,
`tests/storage/salary.test.ts`,
`tests/privacy/clear-local-data-*.test.ts`.

---

## 7. Statistics / export boundary

| Surface | Hours shown |
|---------|-------------|
| Salary screen | Scheduled, unpaid break, **paid** working, paid night, OT |
| General statistics | Existing engine — scheduled / effective work (not rewritten) |
| Widgets / notifications / ICS / PNG / PDF | **Scheduled** start/end only; **no salary** by default |

Unpaid breaks must not move calendar boundaries, countdown, widget
chips, notification fire times, compare semantics, or ICS `DTSTART`/`DTEND`.

---

## 8. Privacy

All calculation is local. Analytics must not receive rates, breaks,
amounts, or schedule detail (enable flag only if already present).
Persists through `runLocalDataWrite`; complete local deletion clears
salary via the shared mutation gate.

---

## 9. Known limitations

- Not a tax / net-pay / statutory compliance calculator.
- No automatic public-holiday calendars.
- Break clock position optional; allocation policy approximates when unknown.
- Shift-type rate overrides beyond break map are not a separate pay table
  (rate is global per mode; breaks can be per type).
- `formatSalaryPreview` still uses a Russian sample string (display-only).
- first-calc.com integration is documentation-only until owner approval.

---

## 10. Implementation map

| Concern | Module |
|---------|--------|
| Settings + aggregation | `src/domain/salary.ts` |
| Night split + break alloc | `src/domain/salary-time.ts` |
| Integer money | `src/domain/money.ts` |
| Effective day | `src/domain/overrides.ts` |
| Persistence | `src/storage/index.ts` (`@shiftcalendar/salary`) |
| UI | `SalaryScreen`, `SalarySettingsForm` |
