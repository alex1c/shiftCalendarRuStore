# Android home-screen widgets — architecture

**Phase:** 5.2.1  
**Baseline:** `7979dd4` (Phase 5.2)  
**Package:** `modules/shift-calendar-widget` (local Expo module, Android only)

## Decision

| Option | Verdict |
|--------|---------|
| `react-native-android-widget` (JS → bitmap) | Rejected for primary path: refresh needs a headless JS wake; does not match “native-readable snapshot without RN process”. |
| Jetpack Glance | Viable, but adds Compose/Glance deps and a larger learning curve for three layouts. |
| **Classic `AppWidgetProvider` + `RemoteViews` + JSON snapshot** | **Chosen.** Reliable, Expo-prebuild-safe via local module, offline without RN, minimal new dependencies. |

Widgets render entirely from an on-disk snapshot produced by the **existing** calendar engine (`getEffectiveDay`). There is no second cycle implementation in Kotlin beyond looking up precomputed civil days and building a month grid that mirrors `buildMonthGrid`.

## Native integration

- Local Expo module under `modules/shift-calendar-widget`.
- Autolinked via `expo-module.config.json` (`platforms: ["android"]`).
- Survives `npx expo prebuild --clean` — no hand-edits inside gitignored `android/`.
- Manifest contributions (merged):
  - `SmallShiftWidgetProvider`, `CompactShiftWidgetProvider`, `MonthlyShiftWidgetProvider` (`exported=true`, required for launcher binding).
  - `WidgetConfigureActivity` (`APPWIDGET_CONFIGURE`, optional / reconfigurable).
  - Permission: `RECEIVE_BOOT_COMPLETED` (refresh from snapshot after reboot).
- No ads / analytics SDK init from widget code paths.

## Snapshot

| Field | Value |
|-------|--------|
| Path | `files/widget/snapshot.json` |
| Instance prefs | `SharedPreferences` `shift_calendar_widget_prefs` (`profile_<widgetId>`) |
| Horizon | today − **45** … today + **400** civil days (~446 days/profile) |
| Source of truth | JS calendar engine only |
| Excluded | salary, notes, consent, analytics, ads counters |

When “today” falls outside the horizon, widgets show the localized “open app to refresh” empty state.

### Horizon rationale (Phase 5.2.1)

Phase 5.2 used −7…+62, which blanked early-month cells (e.g. Nov 1–20 when today was Nov 28). Expanded horizon measurements (Jest `snapshot-perf`):

| Profiles | Serialized size | Build time |
|----------|-----------------|------------|
| 1 | ~130 KB | ~60 ms |
| 3 | ~373 KB | ~62 ms |

Adopted −45…+400. Wipe-gate and stale-write protection unchanged.

## Visual system (Phase 5.2.1)

| Rule | Implementation |
|------|----------------|
| Neutral surfaces | Cream `#FFFDF8` / dark `#221F1B` root — **never** paint the whole widget with a raw shift color |
| Text ink | Explicit primary `#1C1916` / secondary greys; structural text ignores washed chip foregrounds |
| Soft chips | `resolveWidgetChipColors` softens user shift hues (light wash ~0.55) and picks WCAG ≥ 4.5:1 foregrounds |
| Compact labels | Full localized `label` when min width ≥ 180 dp; else `shortLabel` |
| Today (monthly) | `widget_cell_today` mint fill + 2 dp outline |
| Month title | Locale-aware first-letter capitalization |
| Forced light chrome | Widgets stay on light cream even when the app/system is dark (avoids muddy OEM fills) |
| Clicks | `bindClick` attaches the same `PendingIntent` to root **and** child views (RemoteViews children do not bubble clicks on ColorOS) |

## Refresh triggers

| Event | Mechanism |
|-------|-----------|
| Profile / schedule / override / active profile / restore / language / week-start | JS `syncWidgetSnapshot` → native write + `AppWidgetManager` update |
| Complete local deletion | `wipeWidgetSnapshotForDeletion` inside wipe epoch |
| Date / timezone / locale / boot | Provider `onReceive` → rebuild RemoteViews from disk (**no RN**) |
| Periodic backup | `updatePeriodMillis = 1_800_000` (30 min minimum) |

**Not claimed:** exact midnight refresh on every OEM / battery restriction. ColorOS may delay `DATE_CHANGED`; 30-minute period + next app open remain fallbacks.

## Deep links

- Production: `shiftcalendar://today`, `shiftcalendar://calendar`
- QA: `shiftcalendarqa://…`
- No sensitive query parameters.

## Variants

1. **Small (~2×2)** — date ~13sp, shift name ~22sp primary, hours on soft chip ~16sp, tomorrow ~13sp; name takes remaining height  
2. **Compact (~4×2)** — profile + today summary; `Date \| Shift \| Hours` rows; today wash; ~3–7 rows from `OPTION_APPWIDGET_MIN_HEIGHT`  
3. **Monthly (~4×4)** — month title, weekday row, 42-cell soft-chip grid, today mint highlight, compact legend  

## Privacy

Snapshot is listed in `DATA_INVENTORY.md` and cleared by `clearAllLocalAppData` through the shared mutation gate. Delayed writes after wipe are rejected via generation checks (see `tests/widgets/widget-wipe.test.ts`).
