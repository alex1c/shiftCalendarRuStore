# Phase 9.7 physical QA — OPPO (device observations)

**Device:** OPPO CPH2687RU (`6af40c5`)  
**APK:** Phase 9.6 demo QA `com.calculatorplatform.shiftcalendar.qa`  
**SHA-256 (build):** `687D4B10B448EB90706C08B9F20211E933E14287ACC125C3256E720A776F29F2`  
**RuStore production:** preserved (`pm path` present throughout)

Distinguish from Jest: items below are **device UI / Activity** observations.

| Check | Result | Notes |
|-------|--------|-------|
| Cold start | **PASS** | Monetization notice → onboarding → calendar |
| Banner presentation | **PASS** | `[DEMO AD]` sticky WebView on Calendar/Today/Stats/More |
| Tab navigation | **PASS** | Calendar / Today / Stats / More |
| Privacy protected (no interstitial / no banner WebView) | **PASS** | Analytics toggle only (STANDARD); `checked=false` |
| Ads independent of analytics | **PASS** | Banners while analytics off |
| Salary screen smoke | **PASS** | Rate UI loads |
| Backup / compare smoke | **PASS** | Screens open; demo banner may appear on some More children |
| Share PDF → system chooser | **PASS** | `com.android.intentresolver` |
| Interstitial on share return | **PASS** | `com.yandex.mobile.ads.common.AdActivity`; screenshot evidence |
| Banner retry after failure | **NOT VERIFIED** | Demo fill; no forced failure |
| Widgets home-screen | **NOT VERIFIED** | Not run |
| Interstitial dismiss hygiene | **PASS WITH NOTE** | Close tap briefly opened Play Store transparent activity; force-stopped; returned to QA. Not an intentional commercial conversion workflow. |

Artifacts: UI XML + screenshots under this folder.
