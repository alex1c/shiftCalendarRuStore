# Phase 5.2.1 — Widget physical QA (OPPO)

**Device:** OPPO CPH2687RU (Android 16)  
**Serial:** `6af40c5`  
**Package:** `com.calculatorplatform.shiftcalendar.qa`  
**Ads:** demo only · Google Play production ads disabled  
**APK:** `evidence/phase-5.2/QA_APK_PROVENANCE.md` (SHA `D6DF74C6…`, installed 2026-11-29 13:38)  
**Primary locale:** Russian (EN verified for polish)

## Matrix

| # | Scenario | Result | Notes |
|---|----------|--------|-------|
| 1 | Providers registered | **PASS** | Small / Compact / Monthly |
| 2 | Widgets on home | **PASS** | Owner placed; preserved across `install -r` |
| 3 | Remove widgets | **NOT RUN** | Not required after owner acceptance |
| 4 | Resize | **PASS (partial)** | Compact ~3 rows; full names at width ≥180 dp; monthly 4×4 |
| 5 | Multiple instances | **PASS** | Small + Compact + Monthly coexist |
| 6 | Profile binding | **PASS (partial)** | Compact header «Я»; configure activity available |
| 7 | Schedule / language update | **PASS** | EN labels (`Day`/`Off`/`November`); RU restored; re-onboard refresh |
| 8 | Force-stop | **PASS** | RemoteViews retained on launcher |
| 9 | Tap navigation | **PASS** | Small host tap opens QA; deep link `shiftcalendarqa://calendar` |
| 10 | Complete local deletion | **PASS** | In-app `Очистить локальные данные` → `ОЧИСТИТЬ` |
| 11 | Re-onboarding | **PASS** | Consent → 2/2 → widgets restored with polish |
| 12 | ColorOS compatibility | **PASS** | Visual polish accepted on physical home |

## Final polish screenshots

- `after/polish-final-small.png`
- `after/polish-final-compact-monthly.png` (full names + today outline + `Ноябрь 2026`)
- `after/polish-lang-en.png`
- `after/polish-reonboard-widgets.png`

## Limitations

- Nova AI overlay may intercept HOME captures.
- Compact taller resize for 5–7 rows is owner-optional.
