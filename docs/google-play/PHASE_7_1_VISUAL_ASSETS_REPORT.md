# PHASE 7.1 — Google Play visual assets (design samples)

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `2c42e6ca9907a1960f48176adb4d76a5a1efc29f` |
| App version target | **1.1.0** / versionCode **4** |
| Capture package | QA `com.calculatorplatform.shiftcalendar.qa` (**1.0.2** / 3) on physical OPPO `6af40c5` |
| Date | 2026-12-01 |
| Gate | **VISUAL DESIGN SAMPLES READY FOR OWNER APPROVAL** |

## Official requirements verified

Sources reviewed on **2026-12-01**:

- https://support.google.com/googleplay/android-developer/answer/9866151
- https://developer.android.com/distribute/google-play/resources/icon-design-specifications

| Asset | Mandatory | Notes applied |
|-------|-----------|---------------|
| Listing icon | 512×512, 32-bit PNG, ≤1024 KB, full square, no outer rounding/shadow/badges | Separate from launcher/adaptive icons |
| Feature graphic | 1024×500, JPEG or 24-bit PNG **no alpha** | Universal, no text / store logos |
| Phone screenshots | ≥2; JPEG/24-bit PNG no alpha; 320–3840 px/side; ≤8 MB | Framed set targets 1080×1920 |

Highly recommended items (promotional eligibility) were treated as design goals, not hard blockers for this sample gate.

## Existing assets inspected

| Asset | Path | Finding |
|-------|------|---------|
| Master icon | `assets/icon_gpt.png` (1254²) | Rounded tile on near-black canvas — **not** Play-ready as-is |
| 512 export | `assets/icon_gpt512.png` | Same corner issue |
| Launcher / adaptive / RuStore | Expo + existing RuStore screenshots | **Preserved** (untouched) |
| Prior product shots | `release-artifacts/screenshots/` | Older RuStore set — not used as final Play samples |
| Phase 5.13 evidence | `docs/google-play/evidence/phase-5.13/` | Fresh Dec-2026 UI reference; new OPPO captures preferred for samples |

## Screenshot environment

- **Device:** OPPO physical `6af40c5` (preferred over AVD troubleshooting).
- **Package:** QA only — production `com.calculatorplatform.shiftcalendar` left installed with its data.
- **UI version note:** QA APK is **1.0.2/3**; Play target is **1.1.0/4**. Sample screens use the same product UI surfaces (calendar / compare / salary); version bump in F4 did not change these screens.
- Demo state: primary `Я` + secondary `Жена`, 2/2 day cycle, salary estimate **RUB 90,000.00** for 30 days / 180 h.
- Language switched in-app for EN samples; restored to Russian afterward.

## Icon validation

| Check | Result |
|-------|--------|
| Output | `release-artifacts/google-play/icon-512.png` |
| Size | 512×512 RGBA |
| File size | ~244 KB (≤1024 KB) |
| Corners | Opaque brand blue fill (no black/transparent gaps) |
| Distortion | None — LANCZOS resize from square master after corner fill |
| Launcher assets | Unchanged |

Automation: `scripts/google-play/prepare_play_icon.py`.

## Feature graphic status

| Check | Result |
|-------|--------|
| Output | `release-artifacts/google-play/feature-graphic-1024x500.png` |
| Size / mode | 1024×500 RGB (no alpha) |
| Concept | Blue gradient, calendar with day/night/work tiles, clock — language-independent, **no text** |
| Source | Generated artwork → cover-cropped via `prepare_feature_graphic.py` |

**Owner may still request art direction tweaks** before Console upload; composition deliberately avoids icon-only duplication while staying in the same visual family.

## Six sample screenshots (owner checkpoint)

| Locale | Slot | Caption | Path |
|--------|------|---------|------|
| en | 01-calendar | Your shifts at a glance | `release-artifacts/google-play/screenshots/en/01-calendar.png` |
| en | 03-compare | Find days off together | `release-artifacts/google-play/screenshots/en/03-compare.png` |
| en | 05-salary | Estimate your earnings | `release-artifacts/google-play/screenshots/en/05-salary.png` |
| ru | 01-calendar | Все смены под контролем | `release-artifacts/google-play/screenshots/ru/01-calendar.png` |
| ru | 03-compare | Планируйте выходные вместе | `release-artifacts/google-play/screenshots/ru/03-compare.png` |
| ru | 05-salary | Рассчитывайте зарплату | `release-artifacts/google-play/screenshots/ru/05-salary.png` |

Design system: caption band `#0865F5` (~16% height), UI-dominant crop, no phone bezel, demo ads cropped out, 1080×1920 RGB.

**Visual inspection:** performed on the six samples (not automation-only). Ads/consent/keyboards absent from framed outputs. EN compare sample emphasizes shared-days summary; RU compare shows the dual-shift month grid with green common offs — both authentic.

## Automation status

| Component | Path | Status |
|-----------|------|--------|
| Captions (10×8) | `scripts/google-play/captions.json` | Ready |
| Capture helper | `scripts/google-play/capture-raw-screenshot.ps1` | Ready |
| Compose | `scripts/google-play/compose_play_screenshots.py` | Ready |
| Validate | `scripts/google-play/validate_play_assets.py` | Ready (`--expect-samples-only`) |
| Validation report | `release-artifacts/google-play/validation-report.json` | `overall_ok: true` (samples) |
| Alt text (samples) | `release-artifacts/google-play/alt-text/samples.json` | Ready |

**Not run:** full 80-image batch (blocked on owner design approval).

## Remaining graphical work (after approval)

1. Capture raw UI for remaining slots (`02`, `04`, `06`, `07`, `08`) in all 10 locales.
2. Compose full `screenshots/<locale>/01…08.png` set.
3. Expand alt-text to all images.
4. Re-validate without `--expect-samples-only`.
5. Optional: refine feature graphic if owner requests different hierarchy.
6. Console upload is **out of scope** for this phase.

## ForestMusicDevTools updates

- Added playbook: `playbooks/GOOGLE_PLAY_VISUAL_ASSETS.md`
- Records official URLs, verification date, listing vs launcher icon, feature graphic + screenshot rules, localization, synthetic demo data, QA overlay exclusion, validation, and **owner approval before batch generation**.
- Avoids duplicating `GOOGLE_PLAY_PUBLICATION.md` / `RUSTORE_SCREENSHOTS.md`.

## Exact output paths

```
release-artifacts/google-play/
  icon-512.png
  feature-graphic-1024x500.png
  validation-report.json
  raw/{ru,en}/01-calendar.png|03-compare.png|05-salary.png
  screenshots/{ru,en}/01-calendar.png|03-compare.png|05-salary.png
  alt-text/samples.json
scripts/google-play/
  prepare_play_icon.py
  prepare_feature_graphic.py
  compose_play_screenshots.py
  validate_play_assets.py
  capture-raw-screenshot.ps1
  captions.json
  README.md
docs/google-play/PHASE_7_1_VISUAL_ASSETS_REPORT.md
```

## Restrictions observed

No new product features · no ads architecture / F3 · no production ads config changes · no signing changes · no production AAB · no Play upload · no Codex · no prolonged emulator work · no full 80-image generation before approval.

## Commit SHA

e71431006c6b678862e5e71cd4aa498028fb0030
