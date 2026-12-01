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
4. Preview requires `ExportSourceContext` acquired from live app state; rebuilds
   copy the original epoch and never mint a fresh one.
5. `captureRef` tmpfile (internal or external cache): **take ownership first**,
   then assert provenance, then move into `shift-calendar-exports`; failures
   call `releaseCapture` and retain ownership until verified absent.
6. Wipe discovers view-shot + Print temps even if JS never registered them.
7. Share handoff re-checks provenance after every await and immediately before
   `shareAsync`. Share-return timers freeze creation epoch; wipe cancels them.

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

Phase 5.11: deletion directly queries the local `export-cache-locations` Expo module for Android Context internal/external cache URIs. It discovers `ReactNative-snapshot-image*.png` and native `Print/*.pdf` even after process death before JS registration. It never depends on screen/startup initialization or test-only roots. Native/location/access failures fail deletion and preserve retry information; explicit unavailable external cache is handled separately. No storage permission or shared-storage scan is added. The module is autolinked from `modules/` and requires a new native binary; physical verification is pending.

Generation is local. Shared files cannot be recalled by in-app deletion. See `DATA_INVENTORY.md`.

## Phase 5.12 ownership integrity

Before native generation or private file creation, the guarded export requires a complete authoritative ownership-registry read. Unreadable or malformed metadata rejects generation without replacement writes. Registration, verified-absence removal and wipe commits use one serialized queue and fresh reads. Already-running native artifacts are cleaned or retained for recovery; existing native cache discovery remains active. Service abort cleanup is awaited before wipe drain completes. See `PHASE_5_12_REPORT.md` for state transitions and failure/retry evidence. No independent or physical acceptance is implied.
