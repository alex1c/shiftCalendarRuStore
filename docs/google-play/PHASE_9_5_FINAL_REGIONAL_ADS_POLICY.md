# Phase 9.5 — Final regional ads policy implementation

**Date:** 2026-12-03  
**Baseline:** ForestMusicDevTools v1.5.3 (`179d13e`) → implementation standard v1.5.4  
**Scope:** Google Play first-party consent + ephemeral Play Billing country; RuStore unchanged.  
**Out of scope:** AdMob, UMP, paid CMP, GeoIP, GPS, production AAB, merge, Codex audit.

## What shipped

- Local Expo module `modules/play-billing-country` → `getBillingConfigAsync` / `countryCode`.
- Autolink **Play only** (`scripts/set-play-billing-autolink.cjs`); excluded on RuStore.
- Regional engine Phase 9.5: STANDARD / CONSENT_REQUIRED / US opt-out / AVAILABILITY_FIRST.
- No global ads kill switch; personalization ≠ ads availability.
- `CONSENT_POLICY_VERSION` **5** (forces re-consent after policy text/gate change).
- 10 locales: personalization help clarifies refuse ≠ disable all ads.
- Demo-ads Google Play QA APK for OPPO CPH2687RU (ordinary QA).

## Compliance notes (honest)

- Play Country is account country — may diverge from physical jurisdiction (VPN / 90-day lock).
- Residual Play-review risk: BillingClient in a free app without IAP — not explicitly blessed; used only within Google’s “no store / no ads targeting” note.
- `setUserConsent(false)` does **not** claim consent-free processing; Yandex documents non-personalized ads under legitimate interest and GDPR processing-with-consent rules.

## Test matrix (policy + unit)

| Scenario | Expected |
|----------|----------|
| Russia (RuStore / Play RU) | STANDARD notice; ads on; `setUserConsent(true)` after ack |
| Germany / EEA | Personalization UI; refuse → ads still allowed; consent `false` |
| USA | Notice; default personalization on; withdraw → consent `false`, ads on |
| Turkey | AVAILABILITY_FIRST; notice; default consent `false` until grant; ads on after ack/deny |
| UNKNOWN / Billing unavailable | AVAILABILITY_FIRST; not treated as EEA or consent |
| Analytics on/off | Independent of ads gates |
| Country in storage / logs / ads | Must be absent (session RAM only) |

Physical device checks (OPPO QA APK): cold start, offline notice path, refuse personalization with demo ads still requesting, privacy withdrawal, VPN mismatch documented as account-country limitation.

## Owner physical OPPO QA (default Play Country build)

**Device:** OPPO CPH2687RU · **Package:** `com.calculatorplatform.shiftcalendar.qa` · **Ads:** demo · **Date:** 2026-12-03

| Observation | Result |
|-------------|--------|
| Advertising always displayed | **Pass** — owner confirmed |
| No advertising / personalization kill switch in current regional mode | **Pass** — owner confirmed |
| Only analytics toggle available | **Pass** — owner confirmed |
| Owner accepts this behavior | **Accepted** |

### Resolved regional policy on device (no `countryCode` logged)

Inferred from UI gates only (compliant — do not read/log Play Billing `countryCode`):

| Signal | Inference |
|--------|-----------|
| No personalization toggle in Privacy | Not `CONSENT_REQUIRED` / not US opt-out / not `AVAILABILITY_FIRST` |
| Monetization + analytics-only controls | Matches **`STANDARD_AD_SUPPORTED`** |
| Ads always on after notice | Matches STANDARD `defaultYandexUserConsent: true` |

**Verdict:** device resolved a **known unrestricted Play Country path → STANDARD**, **not** `UNKNOWN` / `AVAILABILITY_FIRST`. (Account-country heuristic; not GPS jurisdiction proof.)

## QA APK identity (Google Play demo)

| Field | Value |
|-------|-------|
| Package | `com.calculatorplatform.shiftcalendar.qa` |
| Device | OPPO CPH2687RU (`6af40c5`) |
| APK | `release-artifacts/qa/shiftcalendar-qa-googleplay-demo-default-npa0-20261203-130039.apk` |
| Size | 88 279 174 bytes |
| SHA-256 | `EDEABDDEF2BCDD6CA947DE0729A4CBC7C8489BC53F68D9A5BC65E69DB060930E` |
| Classpath | No UMP / AdMob serving; **Play Billing Library present** |
| Install | Streamed install success; activity launched 2026-12-03 13:00:55 |
| Device smoke | `YandexBannerViewManager` loaded; first-run consent modal expected before demo fill |

## Advertising after refusal (verified)

- **Unit / policy:** CONSENT_REQUIRED + AVAILABILITY_FIRST set `serveAdsWhenPersonalizationDenied: true`; `canEnableAds('denied') === true`; `resolveYandexUserConsentForPolicy(..., 'denied') === false`.
- **SDK docs:** Yandex sample Decline → `setUserConsent(false)`; privacy policy lists non-personalized ads under legitimate interest — **not** “stop all requests.”
- **Physical refuse path on DE override:** use `.\scripts\build-qa-apk.ps1 -Store googleplay -PrivacyRegion EEA` for owner UI walkthrough (not required for this build’s RU Play Country STANDARD path).

## Forced EEA demo QA (OPPO follow-up)

**Build:** `shiftcalendar-qa-googleplay-demo-eea-npa0-20261203-131815.apk`  
**SHA-256:** `FE7C662D4A30160A31B0223F76D6F634D678927B5DDACB04AB9DF877FA311C42`  
**Force:** `EXPO_PUBLIC_PRIVACY_REGION=EEA` → `CONSENT_REQUIRED`  
**Ads:** demo only · **Device:** OPPO CPH2687RU · **RuStore production:** preserved (`pm path` still present)

| Check | Result |
|-------|--------|
| Required consent dialog on first launch | **Pass** — personalization + analytics toggles; save / accept-all / decline |
| Consent acceptance | **Pass** — modal dismissed; onboarding → calendar; demo banner `WebView` present |
| Consent refusal | **Pass** — decline optional; personalization+analytics remain off; demo banner still present |
| Consent withdrawal | **Pass** — Privacy → withdraw; both switches `checked=false`; banner still present |
| Honest Yandex consent signals | **Pass (behavioral)** — accept keeps personalization on; refuse/withdraw leave personalization off while ads continue (no `countryCode` logged) |
| Ads independent of analytics | **Pass** — refuse/withdraw analytics off; ads WebView remains |
| No global advertising kill switch | **Pass** — Privacy shows personalization + analytics only |
| Persistence across cold starts | **Pass** — after accept and after refuse/withdraw; no first-run modal replay |
| `countryCode` not persisted/transmitted | **Pass (design + UI)** — release QA non-debuggable (`run-as` blocked); no country in UI; module contract memory-only |

Evidence dir: `release-artifacts/qa/eea-qa/` (uiautomator XML + screenshots).

## Release readiness

- **Not** production AAB / not store publish.
- RuStore production package untouched.
- **Implementation SHA:** `2c6c48d829570b31c768d85e0bc06abee72676dc`
- Owner accepted default STANDARD (known Play Country) behavior.
- Forced-EEA consent/refuse/withdraw/ads-availability path verified on OPPO with demo ads.

### Remaining release blockers (before Play closed test / AAB)

1. Owner sign-off on forced-EEA physical evidence (optional walkthrough of screenshots).  
2. Data Safety / privacy policy wording aligned with personalization vs availability-first.  
3. Residual Play-review risk: BillingClient without IAP (documented).  
4. Commercial fill / VPN international probe still separate (not this QA).  
5. No Codex audit / production AAB yet (by owner request).
