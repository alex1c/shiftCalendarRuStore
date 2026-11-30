# Compare schedules — domain contract

**Phase:** 5.3  
**Module:** `src/domain/compare-schedules.ts`  
**Contract version:** `COMPARE_SCHEDULES_CONTRACT_VERSION = 1`  
**Semantics:** `schedule_day_comparison` (not minute-level free-time overlap)  
**Portability:** Pure functions over `getEffectiveDay`; suitable for future first-calc.com reuse. Do **not** modify the first-calc repository from this app.

## Input contract

| Field | Type | Notes |
|-------|------|--------|
| `first` / `second` | `{ id, name, schedule, overrides }` | Existing profiles; comparison never mutates them |
| `year` / `month` | number | Civil calendar month for grid + month stats |
| `fromDate` | `YYYY-MM-DD` | Inclusive start for forward outlook |
| Search horizon | `COMPARE_FUTURE_SEARCH_DAYS = 366` | Inclusive span from `fromDate` |

No salary fields are accepted or returned.

## Comparison categories (`CompareDayCategory`)

Stable, locale-independent:

| Category | Meaning |
|----------|---------|
| `both_scheduled_off` | Both recreational / vacation offs on that civil day |
| `both_work` | Both effective work days |
| `only_first_works` | First works; second does not |
| `only_second_works` | Second works; first does not |
| `mixed_nonwork` | Neither works, but statuses differ (e.g. sick + off) |

`ProfileDayClass`: `work` | `scheduled_off` | `vacation` | `sick`.

## Civil-day semantics

- One result per civil calendar date (`YYYY-MM-DD`).
- Uses the existing effective-day engine (`getEffectiveDay`) — no second cycle math.
- Cell labels preserve user-defined shift names / abbreviations via localization helpers in the UI layer.

## Overnight / extended shifts

- `crossesMidnight` is true when a work shift has `endTime <= startTime` (overnight or 24h duty).
- An OFF label on a civil day does **not** prove the person is free for the entire day when the peer (or self) has an overnight shift spanning midnight.
- UI disclaimer and `semantics: 'schedule_day_comparison'` make this explicit.

## Leave handling

| Override | Recreational common off? |
|----------|---------------------------|
| Day off (cycle) | Yes |
| Vacation | Yes |
| Sick | **No** — never recreational availability |
| Extra / overtime / custom work | Work |

Sick + anything non-work → `mixed_nonwork`, not `both_scheduled_off`.

## Month statistics

For the selected month:

- Common scheduled days off  
- Both work  
- Only first works / only second works  
- Forward outlook: next common scheduled off + next consecutive block (≥2 days) within 366 days  

## Golden test vectors

See `tests/domain/compare-schedules.test.ts`:

1. Work vs off classification via effective engine  
2. Sick excluded from recreational common off  
3. Sick override applied without counting as common off  
4. Month tallies without mutating schedules  
5. Forward outlook within documented horizon  
6. Bundle contract version + semantics stamp  
7. Overnight detection for night / duty24  

## Persistence

- Key: `@shiftcalendar/compare-preferences-v1`  
- Stores **profile IDs only** (no duplicated schedules)  
- Writes through `runLocalDataWrite` (shared wipe gate)  
- Listed in `listAppOwnedAsyncStorageKeys` for complete local deletion  

## Entry points

- More → Compare schedules  
- Calendar → Compare two schedules link  
- Not added to bottom tabs (avoids overcrowding)  
