# Google Play visual asset automation

Reusable pipeline for ForestMusic Google Play listing graphics (proven on Shift Calendar Phase 7.2).

## Official requirements

Re-verify before each release:

- https://support.google.com/googleplay/android-developer/answer/9866151
- https://developer.android.com/distribute/google-play/resources/icon-design-specifications

Canonical framed size: **1080×1920** RGB PNG. Listing icon **512×512**. Feature graphic **1024×500** RGB.

## Scripts

| Script | Purpose |
|--------|---------|
| `prepare_play_icon.py` | Full-square 512×512 Play listing icon |
| `prepare_feature_graphic.py` | Exact 1024×500 RGB PNG |
| `captions.json` | Marketing captions (10 locales × 8 slots) |
| `locale-fixtures.json` | Demo names, language label, currency, rate |
| `build_ui_labels.py` / `ui-labels.json` | In-app chrome strings for automation |
| `place_widgets.py` | Place Small/Compact/Monthly QA widgets |
| `capture_play_batch.py` | Locale setup + slot navigation + screencap |
| `compose_play_screenshots.py` | Caption band + ad crop → 1080×1920 |
| `contact_sheets.py` | Per-locale sheets + `INDEX.png` |
| `validate_play_assets.py` | Dimension / mode / size checks |
| `capture-raw-screenshot.ps1` | Binary-safe ADB pull helper |

## AVD profile (required)

```text
adb shell wm size 1080x1920
adb shell wm density 320
adb shell cmd uimode night no
```

Use QA package only. Density 480 / tall physical masters clip the month grid.

## Batch flow

1. Place widgets once (`place_widgets.py`).
2. `python -u scripts/google-play/capture_play_batch.py`
3. `python scripts/google-play/compose_play_screenshots.py`
4. `python scripts/google-play/contact_sheets.py`
5. `python scripts/google-play/validate_play_assets.py`
6. Visually inspect every contact sheet (automation is not enough).

## Owner design checkpoint

Stop after icon + feature graphic + representative samples until design is approved.
After approval, run the full locale batch without further design gates.

## Capture rules

- QA package `com.calculatorplatform.shiftcalendar.qa` — never wipe production.
- Crop demo ads in compose (do not change production ads for marketing).
- Set currencies explicitly in fixtures — no FX conversion / production currency changes.
- No secrets, keystores, or personal data in this pipeline.
