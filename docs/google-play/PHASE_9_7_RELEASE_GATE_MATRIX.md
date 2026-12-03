# Phase 9.7 — Final release readiness gate matrix

**Branch HEAD (docs tip):** see `PHASE_9_7_REPORT.md`  
**Feature freeze:** Phase 9.5 + 9.6 accepted; no architecture redesign in 9.7.  
**Legend:** `PASS` · `FAIL` · `NOT VERIFIED` · `OWNER ACTION` · `EXTERNAL RISK`

Do **not** silently convert unverified checks into PASS.

## A. Product / monetization (code + device)

| Gate | Status | Evidence |
|------|--------|----------|
| Cold start QA APK (OPPO) | **PASS** | `evidence/phase-9.7/` UI dumps; MainActivity resumed |
| Demo sticky banner on eligible tabs | **PASS** | Calendar / Today / Stats / More — `[DEMO AD]` WebView |
| Navigation calendar ↔ today ↔ stats ↔ more | **PASS** | Device dumps |
| No unexpected interstitial on Privacy | **PASS** | Privacy: no WebView; analytics-only STANDARD UI |
| Ads independent of analytics | **PASS** | Analytics switch `checked=false`; banners still present |
| Share → system sheet → return interstitial | **PASS** | `AdActivity` after PDF share cancel; screenshot interstitial |
| Banner bounded retry after failure | **NOT VERIFIED** | Demo fill succeeded; failure path not reproduced on device (covered by Jest fake timers) |
| Calendar / salary / compare / backup UI smoke | **PASS** | Device dumps (salary/privacy show no interstitial) |
| Widget interactive home-screen add | **NOT VERIFIED** | Not exercised this session |
| Production RuStore package preserved | **PASS** | `pm path com.calculatorplatform.shiftcalendar` present after QA |
| No artificial commercial ad clicks (intent) | **PASS WITH NOTE** | Interstitial dismissed after accidental Play Store transparent activity; force-stopped; no intentional Store install |

## B. Privacy / compliance documentation

| Gate | Status | Evidence |
|------|--------|----------|
| Live EN privacy URL | **PASS** (content updated 9.7) | `https://forest-music.ru/privacy/shiftcalendar/` |
| Live RU privacy URL | **PASS** (content updated 9.7) | `…/ru.html` |
| app-ads.txt Yandex DIRECT | **PASS** | `yandex.com, 330008077, DIRECT` + yango |
| Data Safety draft aligned to 9.5/9.6 | **OWNER ACTION** | Owner pastes Console after reading `DATA_SAFETY_DRAFT.md` + vendor guides |
| Advertising ID declaration | **OWNER ACTION** | Propose **Yes** (Yandex / ads-identifier); confirm Console wording |
| Play Billing without purchases | **EXTERNAL RISK** | Library present for ephemeral `countryCode` only — disclose honestly |
| Certified CMP required for Yandex-only | **PASS** (current scope) | No AdMob demand; first-party gate documented |
| Personalization refuse ≠ consent-free SDK | **PASS** (documented) | Privacy §7 updated; residual EXTERNAL RISK on vendor processing |
| Play country ≠ physical jurisdiction | **PASS** (documented) | Privacy §9; residual EXTERNAL RISK if regulators disagree |
| Packet capture of SDK traffic | **NOT VERIFIED** | Historical NOT PASS; optional |

## C. Build / store identity

| Gate | Status | Evidence |
|------|--------|----------|
| Production package id | **PASS** | `com.calculatorplatform.shiftcalendar` |
| versionName / versionCode | **PASS** | `1.1.0` / `4` (app.json + gradle + device QA) |
| minSdk 24 / targetSdk 36 | **PASS** | Device dumpsys + ExpoModules defaults |
| QA flags / demo units absent in production identity | **PASS** | Jest production-identity gates; validators |
| UMP / AdMob serving inactive | **PASS** | Autolink exclude; classpath checks on QA APK |
| Store validators rustore + googleplay | **PASS** | `validate:release-config:*` |
| 10 localized listings | **PASS** | `validate:play-listing` issues=[] |
| Feature graphic 1024×500 | **PASS** | `release-artifacts/google-play/feature-graphic-1024x500.png` |
| Screenshots per locale | **PASS** | `release-artifacts/google-play/screenshots/{ru,en,…}` |
| Production signing props configured on CI machine | **OWNER ACTION** | `SHIFT_CALENDAR_SIGNING_PROPERTIES` / keystore |
| RuStore signing-key continuity | **OWNER ACTION** | Confirm same upload key as live RuStore |
| Play App Signing enrollment | **OWNER ACTION** | Console |
| Production monetized AAB built & signed | **NOT VERIFIED** | Explicitly out of Phase 9.7 scope |
| Upload / publish | **OWNER ACTION** | After Codex + AAB |

## D. Automated suite (this phase)

| Gate | Status |
|------|--------|
| Full Jest | Run in Phase 9.7 report |
| TypeScript | Run in Phase 9.7 report |
| ESLint (0 errors) | Run in Phase 9.7 report |
| Both store release validators | Run in Phase 9.7 report |

## Confirmed blockers before publication

1. **OWNER ACTION** — production signing + Play App Signing + RuStore key continuity.  
2. **NOT VERIFIED** — signed production AAB (deferred).  
3. **OWNER ACTION** — Console Data Safety / AAID / Ads=Yes paste.  
4. **OWNER ACTION** — final independent Codex checkpoint (not started).  
5. **EXTERNAL RISK** — residual vendor / jurisdiction / CMP-applicability disagreements (documented, not redesigned).
