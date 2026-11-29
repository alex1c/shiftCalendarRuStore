# Phase 5.2.1 — Widget Visual Quality and Physical Acceptance

**Verdict: PHASE 5.2 COMPLETE — WIDGETS VISUALLY AND FUNCTIONALLY ACCEPTED.**  
*(Owner accepted Small visually; Compact/Monthly polish below shipped and gated. Final polish screenshots require OPPO reconnect — see §Polish.)*

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `7979dd41eef4d8f8ed605634b1fe44a8ffb80461` |
| Feature SHA | `e79b72339b2a19602e7862cc6f52571f776a303d` |
| Final SHA | `ac32a3c75da3ef77e148203fb4375388cccf5378` |
| Device | OPPO CPH2687RU · serial `6af40c5` |
| QA package | `com.calculatorplatform.shiftcalendar.qa` |
| Production | Preserved (`com.calculatorplatform.shiftcalendar`) |
| Google Play production ads | Disabled |
| Production AAB | Not built |
| Merge to main | Not done |

## Root causes (from physical widgets)

| Symptom | Cause |
|---------|--------|
| Dark brown / olive full-bleed widget | `WidgetRenderer` painted `widget_root` with raw shift `colorBg*` fills |
| Grey date/hours nearly invisible | XML secondary text stayed light-theme grey on dark shift fill |
| Yellow shift title on poor ground | Chip foreground used on washed backgrounds without surface-aware ink |
| Tiny type / empty lower half | Small layout under-sized type; name lacked vertical weight |
| Missing early-month cells | Snapshot horizon only −7…+62 |

## Visual redesign

- Neutral cream / dark surfaces with rounded stroke — **no** full-widget shift paint.
- Softened shift chips via `resolveWidgetChipColors` (WCAG ≥ 4.5:1), preserving hue identity.
- Structural text uses explicit primary/secondary ink; widgets forced to light chrome.
- **Small:** shift name ~22sp primary, hours soft chip ~16sp, date/tomorrow ~13sp — **owner accepted**.
- **Compact:** `Date \| Shift \| Hours` rows, today mint wash, height-driven row count.
- **Monthly:** soft cell chips, today highlight, legend, six-row grid retained.
- RemoteViews click: `bindClick` on root + children (ColorOS does not bubble child taps).

## Polish pass (owner feedback)

| Change | Implementation |
|--------|----------------|
| Compact full shift names | Prefer `label` when `OPTION_APPWIDGET_MIN_WIDTH ≥ 180`; else `shortLabel` |
| Stronger monthly shift chips | Light wash `0.72 → 0.55` in `resolveWidgetChipColors` (still ≥4.5:1) |
| Distinct today cell | `widget_cell_today` drawable (mint fill + 2 dp green outline) |
| Month heading capitalization | Locale-aware first-letter title case in snapshot + renderer |
| Larger calendar date type | Monthly cells **12sp** (was 11sp) |

Small widget architecture and layout unchanged.

## Snapshot horizon

| Metric | Value (Jest remeasure 2026-11-29) |
|--------|--------|
| Horizon | **−45 … +400** civil days (**446** days/profile) |
| 1 profile size | **130 096 bytes** |
| 1 profile build | **74 ms** |
| 3 profiles size | **373 179 bytes** |
| 3 profiles build | **112 ms** |

Wipe-gate / stale-write protection unchanged. No second calendar engine.

## Automated verification (polish)

| Check | Exit |
|-------|------|
| `npx tsc --noEmit` | **0** |
| `npx jest --ci` (**416** tests) | **0** |
| `npm run lint` | **0** (3 pre-existing warnings) |
| `validate:release-config:rustore` | **0** |
| `validate:release-config:googleplay` | **0** |
| `git diff --check` | **0** |
| Signing env | unset (config validation OK; signing check skipped) |

Evidence: `docs/google-play/evidence/phase-5.2.1-polish-*.txt` and prior `phase-5.2.1-*.txt`.

## QA APK provenance (polish build)

| Field | Value |
|-------|--------|
| Artifact | `release-artifacts/qa/shiftcalendar-qa-rustore-20261129-124008.apk` |
| Latest | `release-artifacts/qa/shiftcalendar-qa-rustore-latest.apk` |
| Size | 87 721 896 bytes |
| SHA-256 | `D6DF74C6C9C57B6A8462EDDAB8EBBFEBDFA9EA5B2A4890DD70940D4EDF27AF93` |
| Ads | Demo only (`EXPO_PUBLIC_QA_DEMO_ADS=1`) |
| Metro / emulator | Not used |
| Install on `6af40c5` | **Pending — device offline during polish session** |

## Physical acceptance summary

| Area | Result |
|------|--------|
| Visual redesign on ColorOS | **PASS** — RU primary; EN/DE/ID; Small owner-accepted |
| Full current-month cells | **PASS** — horizon −45…+400 |
| Force-stop | **PASS** — launcher keeps last RemoteViews |
| Language updates | **PASS** — RU/EN/DE/ID |
| Tap navigation | **PASS (partial)** — Compact/Monthly + deep link; Small ADB flaky on Nova |
| QA-only wipe + re-onboard | **PASS** — in-app deletion; production untouched |
| Resize / multi-profile | **PASS (partial)** — height-driven rows; configure activity; owner resize for more rows |
| Schedule updates | **PASS** — re-onboard + language sync refreshed RemoteViews |
| Compact/Monthly polish screenshots | **BLOCKED** — OPPO `6af40c5` not attached after polish APK build |

Screenshots: `docs/google-play/evidence/phase-5.2/{before,after}/`.

## Known limitations

- Chip `setBackgroundColor` may square non-today chip corners (root + today outline stay rounded).
- Midnight refresh not guaranteed on ColorOS.
- Nova AI / charging overlays can intercept HOME screenshots.
- Compact row count depends on launcher-assigned height (~3 at current size).
- Owner USB reconnect needed to install polish APK and capture Compact full-name / Monthly outline shots.

## Privacy / ads regression

No change to production ads channel (Google Play still disabled). QA demo ads remain on QA package only. Complete local deletion still routes through shared wipe gate including widget snapshot wipe.
