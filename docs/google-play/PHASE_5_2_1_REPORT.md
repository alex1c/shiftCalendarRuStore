# Phase 5.2.1 — Widget Visual Quality and Physical Acceptance

**Verdict: PHASE 5.2 COMPLETE — WIDGETS VISUALLY AND FUNCTIONALLY ACCEPTED.**

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `7979dd41eef4d8f8ed605634b1fe44a8ffb80461` |
| Final SHA | `e79b72339b2a19602e7862cc6f52571f776a303d` |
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
- **Small:** shift name ~22sp primary, hours soft chip ~16sp, date/tomorrow ~13sp.
- **Compact:** `Date \| Shift \| Hours` rows, today mint wash, height-driven row count.
- **Monthly:** soft cell chips, today highlight, legend, six-row grid retained.
- RemoteViews click: `bindClick` on root + children (ColorOS does not bubble child taps).

## Snapshot horizon

| Metric | Value |
|--------|--------|
| Horizon | **−45 … +400** civil days (~446 days/profile) |
| 1 profile size | **~130 096 bytes** |
| 1 profile build | **~60 ms** |
| 3 profiles size | **~373 179 bytes** |
| 3 profiles build | **~62 ms** |

Adopted expanded horizon. Wipe-gate / stale-write protection unchanged. No second calendar engine.

## Automated verification

| Check | Exit |
|-------|------|
| `npx tsc --noEmit` | **0** |
| `npx jest --ci` (415 tests) | **0** |
| `npm run lint` | **0** (3 pre-existing warnings outside widgets; `tmp/*` ignored) |
| `validate:release-config:rustore` | **0** |
| `validate:release-config:googleplay` | **0** |
| `git diff --check` | **0** |
| Signing env | unset (config validation OK; signing check skipped) |

Evidence: `docs/google-play/evidence/phase-5.2.1-*.txt`.

## QA APK provenance

See `evidence/phase-5.2/QA_APK_PROVENANCE.md`.

| Field | Value |
|-------|--------|
| Artifact | `release-artifacts/qa/shiftcalendar-qa-rustore-20261128-161916.apk` |
| Latest | `release-artifacts/qa/shiftcalendar-qa-rustore-latest.apk` |
| Size | 87 721 328 bytes |
| SHA-256 | `876BD5E3886D1C7A4FB60AB8B7B818F32130E223BA85DFAEFDD2F849BCF967F2` |
| Ads | Demo only (`EXPO_PUBLIC_QA_DEMO_ADS=1`) |
| Metro / emulator | Not used |

## Physical acceptance summary

| Area | Result |
|------|--------|
| Visual redesign on ColorOS | **PASS** — RU primary screenshots; EN/DE/ID layouts verified |
| Full current-month cells | **PASS** — horizon expansion |
| Force-stop | **PASS** — launcher keeps last RemoteViews |
| Language updates | **PASS** — RU/EN/DE/ID |
| Tap navigation | **PASS (partial)** — Compact/Monthly + deep link; Small ADB flaky on Nova |
| QA-only wipe + re-onboard | **PASS** — in-app deletion; production untouched |
| `pm clear` | Blocked by ColorOS; in-app wipe used instead |

Screenshots: `docs/google-play/evidence/phase-5.2/{before,after}/`.

## Known limitations

- Chip `setBackgroundColor` may square chip corners (root remains rounded).
- Midnight refresh not guaranteed on ColorOS.
- Nova AI / charging overlays can intercept HOME screenshots.
- Compact row count depends on launcher-assigned height (~3 at current size).
- Owner assist still useful for resize extremes and Small tap confirmation.

## Privacy / ads regression

No change to production ads channel (Google Play still disabled). QA demo ads remain on QA package only. Complete local deletion still routes through shared wipe gate including widget snapshot wipe.
