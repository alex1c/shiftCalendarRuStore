# Android home-screen widgets — architecture

**Phase:** 5.2  
**Baseline:** `819a7bf`  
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
| Horizon | today − 7 … today + 62 civil days |
| Source of truth | JS calendar engine only |
| Excluded | salary, notes, consent, analytics, ads counters |

When “today” falls outside the horizon, widgets show the localized “open app to refresh” empty state.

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

1. **Small (~2×2)** — date, shift name, hours, tomorrow  
2. **Compact (~4×2)** — profile name, current shift, ~7 upcoming days  
3. **Monthly (~4×4)** — month title, weekday row, 42-cell grid with shift colors + today highlight  

## Privacy

Snapshot is listed in `DATA_INVENTORY.md` and cleared by `clearAllLocalAppData` through the shared mutation gate. Delayed writes after wipe are rejected via generation checks (see `tests/widgets/widget-wipe.test.ts`).
