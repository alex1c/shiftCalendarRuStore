# PHASE 7.1.1 — Visual assets polish (revised samples)

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Gate | **REVISED VISUAL SAMPLES READY FOR OWNER APPROVAL** |
| Date | 2026-12-01 |

## Capture environment

| Item | Detail |
|------|--------|
| Device | Pixel_10 AVD `emulator-5554` (preferred over OPPO density troubleshooting) |
| Display | `wm size 1080x1920`, `wm density 320`, `font_scale 1.0`, `uimode night no` (light) |
| Package | QA `com.calculatorplatform.shiftcalendar.qa` only |
| Production | Untouched |
| Why OPPO looked “huge” | Physical density **480** + tall 1080×2400 chrome left too little room for a full month grid |

## Owner feedback addressed

| Request | Result |
|---------|--------|
| Light theme | System night mode off; all six samples light |
| Caption band 11–13% | `CAPTION_H=230` → **12.0%**; captions stay bold |
| Full calendar month | December 2026 dates 1–31 visible (day/night/off) |
| Localized profiles | RU `Я` / `Анна`; EN `Me` / `Anna` |
| Compare graphical + different patterns | Day→Night→48 vs 2/2 offset; green common offs + counts |
| Salary local currency | RU ≈ **₽98,400** (base ₽90,000 + night); EN ≈ **$4,526** (base $4,140 + night) |
| RU salary caption | `Рассчитайте свою зарплату` |
| Feature graphic | **Unchanged** (validated 1024×500 RGB) |
| Listing icon | New flat-blue candidate; corners opaque; concept preserved |
| Demo ads in frames | Cropped out of composed 1080×1920 outputs |
| No 80-batch | Stopped |

## Visual inspection (human)

Performed on `release-artifacts/google-play/review/01…08`.

| Check | Verdict |
|-------|---------|
| Light theme | Pass |
| Full calendar / day-night-off | Pass (EN+RU calendar) |
| Localized demo names | Pass |
| Compare grid + common offs | Pass |
| Salary breakdown + local currency | Pass |
| Demo ads in framed outputs | Pass (cropped) |
| Clean icon (no rounded outline / ring noise) | **Conditional** — continuous square blue OK; minor AI edge aliasing may remain. Prefer professional redraw if Console QA is strict |
| No production code / ads / signing changes | Pass |

Automated validation (`validation-report.json`) is **technical only** and does not replace the visual checks above.

## Review package

`release-artifacts/google-play/review/`

1. `01-icon-512.png`
2. `02-feature-graphic.png` (unchanged)
3. `03-en-calendar.png`
4. `04-en-compare.png`
5. `05-en-salary.png`
6. `06-ru-calendar.png`
7. `07-ru-compare.png`
8. `08-ru-salary.png`

## Remaining after approval

- Full 10×8 batch
- Optional professional listing-icon source if owner rejects AI edge quality
- Console upload (out of scope here)
