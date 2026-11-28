# Phase 5.2 — Widget physical QA (OPPO)

**Device:** OPPO CPH2687RU (Android 16)  
**Serial:** `6af40c5`  
**Package:** `com.calculatorplatform.shiftcalendar.qa`  
**Ads:** demo only · Google Play production ads disabled  
**Build:** standalone QA APK (embedded JS, no Metro)  
**APK:** see `evidence/phase-5.2/QA_APK_PROVENANCE.md`

## Matrix

| # | Scenario | Result | Notes |
|---|----------|--------|-------|
| 1 | All three widget variants appear in the widget picker / AppWidgetManager | **PASS** | `dumpsys appwidget` providers 261–263: Small / Compact / Monthly (`phase-5.2-dumpsys-appwidget.txt`) |
| 2 | Add each widget to home screen | **NOT RUN** | ColorOS long-press home UI requires owner interaction; no safe automated bind API on this build |
| 3 | Remove widgets | **NOT RUN** | Depends on #2 |
| 4 | Resize widgets | **NOT RUN** | Depends on #2 |
| 5 | Multiple widget instances | **NOT RUN** | Depends on #2 |
| 6 | Different profiles per widget | **NOT RUN** | Configure activity registered (`APPWIDGET_CONFIGURE`); UI not exercised |
| 7 | Schedule update reflects on widget | **NOT RUN** | Depends on #2; JS sync path covered by unit tests |
| 8 | Language update reflects labels | **NOT RUN** | Snapshot i18n covered by Jest; device UI not exercised |
| 9 | Useful after force-stop app process | **PASS (partial)** | Providers remain registered after relaunch; ColorOS may disable package components while force-stopped until next open — last RemoteViews still held by launcher for any placed widgets |
| 10 | Tap opens Today / Calendar | **NOT RUN** | Deep links wired (`shiftcalendarqa://`); needs placed widget |
| 11 | Complete local data deletion clears widgets | **NOT RUN** | Automated wipe tests PASS; device UI not exercised |
| 12 | New onboarding after deletion | **NOT RUN** | Depends on #11 |
| 13 | ColorOS launcher compatibility | **PASS (partial)** | Providers visible to system AppWidget host; full add/resize UX pending owner |

## Remaining conditions for full physical acceptance

1. Owner adds Small, Compact, and Monthly widgets via ColorOS home → Widgets → Shift Calendar QA.  
2. Exercise resize, multi-instance, profile configure, schedule/language change, tap navigation, complete local deletion, and re-onboarding on device.  
3. Capture home-screen screenshots into `docs/google-play/evidence/phase-5.2/`.

Automated tests and provider registration do **not** alone imply full physical PASS for interactive rows.
