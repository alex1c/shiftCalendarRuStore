# International shift schedule templates

Phase 5.1 portable reference for Shift Calendar (mobile) and reuse on first-calc.com.

**Machine-readable sources**

- Spec: `docs/google-play/specs/international-shift-templates.v1.json`
- Golden vectors: `docs/google-play/specs/international-shift-templates.golden.json`
- Domain catalog: `src/domain/schedule-templates/`

## Design rules

- Template **IDs are stable** and locale-independent. Never rename or remove persisted IDs.
- Localized **names / descriptions / details** live in i18n catalogs (`preset.<id>.name|desc|detail`).
- **Typical duration hours** are UI guidance only. Clock times on built-in shift types are defaults; employers often differ.
- Equal start/end clock times mean a **24-hour duty** in the mobile engine (`shiftDurationMinutes`).
- Users pick a **cycle position** (which pattern day lands on the start date). The cycle is rotated so index 0 matches that day — no manual offset math.
- Calendar engine unchanged: civil-day `startDate` + `cycle` + positive modulo.

## Inventory

### Legacy (unchanged cycles)

| ID | Cycle | Category | Notes |
|----|-------|----------|-------|
| `2-2` | D D O O | popular | CIS classic |
| `1-1` | D O | popular | Aliases include **12/36** (same civil cycle) |
| `3-3` | D×3 O×3 | fixed | |
| `1-3` | D O O O | fixed | |
| `5-2` | D×5 O O | weekly | |
| `day-night-48` | D N O O | rotating | |

### New

| ID | Cycle length | Category | Summary |
|----|--------------|----------|---------|
| `4-4` | 8 | fixed | 4 on / 4 off (days) |
| `7-7` | 14 | fixed | 7 on / 7 off |
| `24-48` | 3 | extended | duty24, off, off |
| `24-72` | 4 | extended | duty24, off×3 |
| `pitman-223` | 14 | popular | Fixed **day** 2-2-3 |
| `pitman-223-night` | 14 | rotating | Fixed **night** 2-2-3 |
| `panama-223` | 28 | rotating | Day 2-2-3 then night 2-2-3 |
| `dupont` | 28 | rotating | Classic night-first DuPont |
| `continental-223` | 28 | rotating | 8h morning/afternoon/night 2-2-3 |
| `4-4-dn` | 8 | rotating | DDNN + 4 off |

Custom builder remains available (`presetId = custom`).

## Panama vs Pitman (no misleading duplicates)

Reliable vendor/agency write-ups agree on the **2-2-3 on/off rhythm** and disagree on names.

This app’s convention (documented in the JSON spec):

- **Pitman** = fixed tour, 14-day 2-2-3 (`pitman-223` days, `pitman-223-night` nights).
- **Panama** = same rhythm with day/night swap every 14 days → 28-day cycle (`panama-223`).

Aliases such as `2-2-3` / `2-3-2` resolve via search to Pitman; `panama` resolves to Panama only.

## Continental

`continental-223` follows the Miller/PHMSA 28-day 8-hour sequence
`DDSSNNNOO DDSSSNNOO DDDSSNNOOO` mapped to morning / afternoon / night / off.

It is **not** silently substituted for Panama 12h 2-2-3. Metropolitan 2-2-2 (8-day) is a related pattern noted in sources; not shipped as a silent alias of Continental.

## DuPont

Classic 28-day sequence (night-first):

`4N · 3off · 3D · 1off · 3N · 3off · 4D · 7off`

Day-first starts are a documented workplace variant — choose them with **cycle position**, do not fork a second “mandatory” DuPont ID.

## 12 on / 36 off

Same civil-day cycle as `1-1` (work, off). Exposed as **aliases** on `1-1`, not a second persisted ID.

## Shift types

| ID | Kind | Default clocks | Notes |
|----|------|----------------|-------|
| `day` | day | 08:00–20:00 | Legacy |
| `night` | night | 20:00–08:00 legacy; **22:00–06:00** when created from `continental-223` | Overnight |
| `off` | off | — | |
| `morning` | day | 06:00–14:00 | Continental |
| `afternoon` | custom | 14:00–22:00 | Continental |
| `duty24` | day | 08:00–08:00 | 24h via equal clocks |

Existing Continental profiles that already persisted 20:00–08:00 night are **not** silently rewritten. New Continental schedules from the factory get 22:00–06:00. Users who customized times keep their values.

## Cycle-position semantics

1. Template defines canonical cycle `C[0..n)`.
2. User selects position `i` (the day of `C` that falls on `startDate`).
3. Persisted cycle = `C[i..] + C[0..i)`.
4. `startDate` is `YYYY-MM-DD` civil local date for index 0.

## Web portability

Web may consume the JSON spec + golden file without mobile modules. Do not introduce React Native imports into the JSON or golden vectors. first-calc.com is out of scope for this repo.

## Sources (summary)

- PlanKit Pitman/Panama guide
- BlueShifts Panama vs Pitman
- Circadian / getshiftcal DuPont guides
- Miller PHMSA continental white paper
- rotatingSchedule.com compare tables

Exact URLs are listed in `international-shift-templates.v1.json`.
