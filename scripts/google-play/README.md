# Google Play visual asset automation

Reusable pipeline for ForestMusic Google Play listing graphics.

## Scripts

| Script | Purpose |
|--------|---------|
| `prepare_play_icon.py` | Expand rounded master art to a full-square 512×512 Play listing icon |
| `prepare_feature_graphic.py` | Cover-crop source art to exact 1024×500 RGB PNG |
| `compose_play_screenshots.py` | Caption + brand frame → 1080×1920 RGB screenshots |
| `validate_play_assets.py` | Dimension / mode / size / naming checks |
| `capture-raw-screenshot.ps1` | Binary-safe ADB pull into `raw/<locale>/` |
| `captions.json` | Localized promotional captions (10 locales × 8 slots) |

## Owner design checkpoint

1. Produce icon + feature graphic candidates.
2. Capture/compose **3 EN + 3 RU** samples (`01-calendar`, `03-compare`, `05-salary`).
3. Stop for owner visual approval.
4. Only then batch-generate the remaining locales/slots (80 images).

## Capture rules

- Use QA package `com.calculatorplatform.shiftcalendar.qa` — never wipe production.
- Prefer physical OPPO when AVD troubleshooting would burn time.
- Exclude demo ads, consent dialogs, keyboards, personal data from store frames
  (compose crop removes the banner slot).
- Do not disable production ads configuration; screenshot isolation stays in QA.
