# Image export architecture

**Phase:** 5.4
**Capture:** `react-native-view-shot` (`captureRef`)
**Composition:** `CalendarExportImageView`
**Domain model:** `buildMonthExportModel` (+ week-start aware)
**MIME:** `image/png` · target width ≈ **1080 px** (adaptive height)

## Goals

- Professional standalone month image — **not** a screenshot of the live UI
- Excludes navigation, buttons, ads, system chrome
- Messaging-readable contrast: neutral cream background, dark ink, soft shift washes
- Abbreviations + colors (color never the only signal)
- Single-profile and **combined / comparison** modes (Phase 5.3 semantics via existing export model)

## Pipeline

1. Build `CalendarExportModel` from effective days (same engine as PDF).
2. Localize labels (preserve custom names/abbreviations).
3. Mount `CalendarExportImageView` (preview on Share screen).
4. Preview / model carries `sourceEpoch` from live data bind time (not capture time).
5. `captureRef` tmpfile (internal or external cache) is registered immediately,
   then moved into `shift-calendar-exports`; failures call `releaseCapture` and
   retain ownership until verified absent.
6. Wipe epoch aborts capture/share (`EXPORT_ABORTED_WIPE`); share handoff
   re-checks provenance after every await and immediately before `shareAsync`.
7. Share-return interstitial timers freeze the creation epoch and cancel on
   wipe begin; preview session invalidates open previews.

## Contents

| Included | Excluded by default |
|----------|---------------------|
| Localized month/year, profile name(s), grid, weekdays, legend, stats | Salary, notes |
| Override marker `*` | Interactive chrome |
| Discreet ForestMusic / store branding + plain-text site URL | Clickable claims inside PNG |
| Week-start preference, six-row months | QR code (skipped — no extra dependency) |

## Branding / organic promotion

- Brand line + `forest-music.ru` or verified RuStore listing URL
- Google Play: **no** unpublished Play Store URL in image or share text
- Share message string prepared for targets that support text + file; image remains self-contained

## Monetization

Same share-return interstitial controller as PDF/ICS. Banner may show on the Share screen; **never** embedded in the PNG.

## Privacy

Generation is local. Shared files cannot be recalled by in-app deletion. See `DATA_INVENTORY.md`.
