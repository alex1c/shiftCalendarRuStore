# Phase 7.2 — Full Google Play visual assets

**Status:** COMPLETE (with noted residual demo-data issues)  
**Date:** 2026-12-01  
**Design baseline:** Phase 7.1.1 APPROVED (light theme, listing icon, feature graphic, Pixel_10 1080×1920 dens 320)

## Asset counts

| Locale | Screenshots | Notes |
|--------|-------------|-------|
| ru | 8/8 | RUB on salary |
| en | 8/8 | USD; Compact+Monthly widgets |
| de | 8/8 | Ich; EUR attempted |
| es | 8/8 | Rename control intermittent |
| fr | 8/8 | Moi/Anna compare OK |
| pt-BR | 8/8 | Rename skipped once |
| it | 8/8 | |
| pl | 8/8 | Caption OK; currency may still show USD |
| tr | 8/8 | |
| id | 8/8 | |
| **Total** | **80** | Plus approved icon + feature graphic |

## Final directories

- Listing assets root: `release-artifacts/google-play/`
- Screenshots: `release-artifacts/google-play/screenshots/<locale>/01…08-*.png`
- Contact sheets: `release-artifacts/google-play/contact-sheets/<locale>.png` + `INDEX.png`
- Owner review bundle: `release-artifacts/google-play/review-7.2/`
- Validation JSON: `release-artifacts/google-play/validation-report.json`
- Raw masters: `release-artifacts/google-play/raw/<locale>/`

## Technical validation

Official requirements re-checked:  
https://support.google.com/googleplay/android-developer/answer/9866151 (2026-12-01)

| Check | Result |
|-------|--------|
| Icon 512×512 PNG ≤1024 KB, square fill | PASS (`icon-512.png`) |
| Feature graphic 1024×500 RGB no alpha | PASS |
| Screenshots 1080×1920 RGB no alpha ×80 | PASS (`overall_ok: true`) |
| Caption band ~11–13% (`CAPTION_H=220`) | PASS |
| Demo ads cropped from frames | PASS (compose bottom_cut) |
| No Play badges / rankings / CTAs in captions | PASS |

Automated validation alone is insufficient — see visual inspection.

## Visual inspection

Contact sheets generated for all 10 locales + overall index. Spot-checked DE/FR/PL long captions, EN widgets, RU calendar/salary, FR compare.

Observed:

- Light theme + blue caption band preserved; UI dominant; gap under band tightened.
- Full current-month calendars present on calendar/compare slots.
- Compare shows dual-profile month with highlighted common offs.
- Widgets slot shows real launcher Compact + Monthly widgets (EN page preferred).
- Salary slots show estimate + paid hours + night premium breakdown.
- Long DE/FR/PL captions fit without truncated glyphs in composed frames.
- No demo-ad creatives in composed outputs.

## Remaining issues

1. **Currency/rate fixtures:** Some locales still display **USD** (notably PL) or retain prior currency after switches. Confirmation UI is flaky; hourly rates often stay ~23 → similar absolute totals. **Manual Console QA** before upload.
2. **Profile rename:** Automation intermittent — some frames still show prior names (e.g. French “Moi” on RU/IT chrome).
3. **Widget chrome strings:** English-only module `values/strings.xml`; schedule *data* localizes via snapshot.
4. **Monthly widget “ДС” cell:** Occasional Cyrillic demo label on EN widget month (demo data; no production logic change).
5. Restrictions honored: no production ads changes, no RuStore behavior change, no AAB, no main merge, no Codex checkpoint.

## Pipeline (reusable)

Scripts under `scripts/google-play/`:

- `captions.json`, `locale-fixtures.json`, `ui-labels.json`
- `place_widgets.py`, `capture_play_batch.py`
- `compose_play_screenshots.py`, `contact_sheets.py`, `validate_play_assets.py`

AVD: Pixel_10, `wm size 1080x1920`, `wm density 320`, light mode, QA package only.

## DevTools

Playbook updated on `forestMusicDevTools` branch `feature/google-play-visual-assets` (PR #2).
