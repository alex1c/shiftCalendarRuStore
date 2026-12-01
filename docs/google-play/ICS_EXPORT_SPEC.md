# ICS export specification

**Phase:** 5.4
**Module:** `src/domain/export-ics.ts`
**Contract:** `ICS_CONTRACT_VERSION = 1`
**MIME:** `text/calendar`
**Sample:** `docs/google-play/evidence/phase-5.4/sample-synthetic.ics`

## Purpose

Offline RFC 5545 file export of effective scheduled work. **Not** live calendar sync. No Android `READ/WRITE_CALENDAR` permissions.

## Time-zone strategy

| Choice | Detail |
|--------|--------|
| Model | Schedule stores civil `HH:mm` without an embedded zone |
| Timed events | **Floating local DATE-TIME** (FORM #1) — no `Z`, no `TZID` |
| Rationale | Preserves wall-clock 08:00–20:00 without claiming a false zone |
| All-day leave | `VALUE=DATE` with **exclusive** `DTEND` |
| Overnight | `DTEND` on the following civil day |
| 24h duty | Equal start/end → next-day same clock (never zero duration) |
| DST | Floating times do not rewrite duration across DST; civil dates use calendar-date helpers |
| Ambiguous / nonexistent local times | N/A for floating FORM #1; documented if UTC conversion is added later |

Never append `Z` to unconverted local timestamps.

## Event set

Default: **work shifts only** (day, night, custom, international templates, extra, overtime, manual work overrides).

Optional (off by default — privacy):

- Scheduled days off
- Vacation
- Sick leave

Salary and free-text notes are never exported.

## UID

`sc-{profileId}-{scheduleId}-{date}-{eventKey}@shiftcalendar.forest-music.ru`

Deterministic, privacy-safe (no display names). Stable across repeated exports of unchanged schedules. Apps may still duplicate on re-import — that is a host-calendar limitation.

## Multiple shifts same civil day

The effective-day engine yields **one** effective shift per civil date. Extra/overtime overrides replace that day’s work representation. No multi-VEVENT collision for a single profile/date in v1.

## Range limits

`MAX_ICS_EXPORT_DAYS = 366`. Presets: current month, next 3 / 6 / 12 months, custom (validated).

## Interoperability notes

- CRLF line endings, TEXT escaping, UTF-8-aware folding (≤75 octets)
- `PRODID:-//ForestMusic//ShiftCalendar//EN`
- Verify with a standards-aware importer; sample file uses synthetic data only

## Storage / wipe

ICS files are written under `Paths.cache/shift-calendar-exports` with production
`buildIcsFileName` and registered in the export ownership registry. Create
requests carry `sourceEpoch` from live data bind time. Complete local deletion
clears the owned directory, registered URIs, and legacy root-cache names.
Share handoff re-validates provenance after async boundaries and immediately
before `shareAsync`.

## Monetization

Share return uses the existing `schedule_share_return` interstitial via `runShareExportWithInterstitial` — shared with PDF/PNG. No ads inside the file.
