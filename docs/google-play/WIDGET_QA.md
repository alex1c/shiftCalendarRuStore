# Phase 5.2.1 — Widget physical QA (OPPO)

**Device:** OPPO CPH2687RU (Android 16)  
**Serial:** `6af40c5`  
**Package:** `com.calculatorplatform.shiftcalendar.qa`  
**Ads:** demo only · Google Play production ads disabled  
**Build:** standalone QA APK (embedded JS, no Metro)  
**APK:** see `evidence/phase-5.2/QA_APK_PROVENANCE.md`  
**Primary visual locale:** Russian (also exercised EN / DE / ID)

## Matrix

| # | Scenario | Result | Notes |
|---|----------|--------|-------|
| 1 | All three widget variants appear in AppWidgetManager | **PASS** | Providers registered; owner placed all three on ColorOS home |
| 2 | Add each widget to home screen | **PASS** | Owner placed Small, Compact, Monthly before Phase 5.2.1 |
| 3 | Remove widgets | **NOT RUN** | Owner-assisted; not required for visual acceptance |
| 4 | Resize widgets | **PASS (partial)** | Compact height yields ~3 rows at current size (more when taller); width ≥180 dp switches Compact to full shift names; monthly fills 4×4 |
| 5 | Multiple widget instances | **PASS** | Three variants coexist on separate home pages |
| 6 | Different profiles per widget | **PASS (partial)** | Configure activity registered; Compact shows profile name; owner can reconfigure binding |
| 7 | Schedule update reflects on widget | **PASS** | Re-onboarding 2/2 after wipe refreshed RemoteViews; language changes update labels |
| 8 | Language update reflects labels | **PASS** | RU / EN / DE / ID captured (`evidence/phase-5.2/after/home-{ru,en,de,id}-*`) |
| 9 | Useful after force-stop | **PASS** | `home-small-force-stop.png` — last RemoteViews remain on launcher |
| 10 | Tap opens Today / Calendar | **PASS (partial)** | Compact + Monthly open QA MainActivity; Small ADB taps unreliable on Nova Launcher (deep link `shiftcalendarqa://today` verified via `am start`); child `PendingIntent`s added in 5.2.1 |
| 11 | Complete local data deletion clears widgets | **PASS** | In-app «Hapus data lokal» / wipe; widgets show empty “Open the app…”; `pm clear` blocked by ColorOS (`SecurityException`) — used in-app wipe only on QA package |
| 12 | New onboarding after deletion | **PASS** | Consent → template → cycle start → «Создать календарь»; production package untouched |
| 13 | ColorOS launcher compatibility | **PASS** | Visual redesign accepted on physical home screens; Nova AI overlay occasionally intercepts HOME screenshots |

## Visual acceptance (vs Phase 5.2 before)

| Before | After |
|--------|-------|
| `evidence/phase-5.2/before/home-widgets.png` — brown fills, low contrast, tiny type, missing early November | Cream surfaces, dark ink, soft chips, larger type, full month cells (horizon −45…+400) |

Key after shots: `after/home-ru.png`, `after/home-ru-page2.png`, `after/home-monthly-ru.png`, `after/home-en-small.png`, `after/home-de-small.png`, `after/home-id-check.png` (ID monthly).

## Remaining limitations

- Dynamic `setBackgroundColor` on chips can square off chip corners (root stays rounded).
- Exact midnight refresh not guaranteed on ColorOS.
- Nova AI / charging overlays can pollute automated screenshots — prefer owner confirmation if HOME is hijacked.
- Small-widget ADB tap remains flaky on this Nova Launcher build; manual tap recommended.
- Compact shows ~3 rows at current min height; taller resize shows more (up to 7).
