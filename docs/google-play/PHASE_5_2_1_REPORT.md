# Phase 5.2.1 — Widget Visual Quality and Physical Acceptance

**Verdict: PHASE 5.2 COMPLETE — WIDGETS VISUALLY AND FUNCTIONALLY ACCEPTED.**

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `7979dd41eef4d8f8ed605634b1fe44a8ffb80461` |
| Feature SHA | `ac32a3c` (polish) |
| Final SHA | `db7727de8466dc7398fe721f9fdd55d72145a2d3` |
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

## Visual redesign + polish

- Neutral cream surfaces; soft chips via `resolveWidgetChipColors` (WCAG ≥ 4.5:1).
- **Small:** owner-accepted (unchanged in polish).
- **Compact polish:** full localized names (`Дневная` / `Выходной` / `Day` / `Off`) when min width ≥ 180 dp.
- **Monthly polish:** stronger chips (wash 0.55), today mint fill **+ 2 dp outline**, 12 sp dates, title-cased month (`Ноябрь` / `November`).
- RemoteViews `bindClick` on root + children.

## Snapshot horizon

| Metric | Value (Jest 2026-11-29) |
|--------|--------|
| Horizon | **-45 … +400** civil days (**446**/profile) |
| 1 profile | **130096 bytes** · **74 ms** |
| 3 profiles | **373179 bytes** · **112 ms** |

Wipe-gate / stale-write unchanged. No second calendar engine.

## Automated verification

| Check | Exit |
|-------|------|
| tsc / Jest (416) / lint / validators / `git diff --check` | **0** / **0** / **0** / **0** / **0** |

## QA APK provenance (polish install)

| Field | Value |
|-------|--------|
| Artifact | `release-artifacts/qa/shiftcalendar-qa-rustore-20261129-124008.apk` |
| SHA-256 | `D6DF74C6C9C57B6A8462EDDAB8EBBFEBDFA9EA5B2A4890DD70940D4EDF27AF93` |
| Size | 87721896 bytes |
| Install | `adb install -r` on `6af40c5` at **2026-11-29 13:38:19** (no rebuild) |
| Ads | Demo only |
| Production | Untouched |

## Physical acceptance (final)

| Area | Result | Evidence |
|------|--------|----------|
| Small visual | **PASS** (owner) | `after/polish-final-small.png` |
| Compact full names | **PASS** | `after/polish-final-compact-monthly.png`, `polish-lang-en.png` |
| Monthly chips + today outline + month title | **PASS** | same + EN `November 2026` |
| Language update | **PASS** | RU ↔ EN widgets refreshed |
| Force-stop | **PASS** | launcher retained RemoteViews; small tap after re-open |
| Tap navigation | **PASS** | Small root tap + `shiftcalendarqa://calendar` deep link |
| Wipe + re-onboard | **PASS** | in-app clear; consent → 2/2 → widgets restored (`polish-reonboard-widgets.png`) |
| Resize / multi-instance | **PASS (partial)** | three variants on home; Compact ~3 rows at current height; width enables full names |
| Profile binding | **PASS (partial)** | Compact shows profile «Я»; configure activity present |

## Known limitations

- Nova AI overlay still pollutes some HOME screenshots.
- Compact row count depends on launcher height.
- Exact midnight refresh not guaranteed on ColorOS.
- Owner resize to taller Compact for 5–7 rows remains optional.

## Privacy / ads

Google Play production ads remain disabled. QA demo ads only on QA package. Wipe uses shared gate including widget snapshot.

