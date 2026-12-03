# Phase 9.8 — Final confirmed release blocker remediation

**Branch:** `feature/google-play-adaptation`  
**Audited baseline (NOT READY):** `5914bcf48c4183f97953f24e83d66a8c5ed1c24a`  
**Final SHA:** `f6d4460cbea8ec58a73df8db1dc3c751a784f4b9`  
**Policy:** ForestMusicDevTools v1.5.6+ business-first; feature freeze; no AAB / main merge / publication  
**DevTools:** v1.5.7 `d775189be82b588c7ee7987a9b6580361f10c832`

## Summary

Closed both confirmed P1 findings and both actionable P2 findings without redesigning regional policy or monetization params.

| Finding | Closure |
|---------|---------|
| P1 AdsProvider equated `adsAllowed` → `setUserConsent(true)` | Authoritative `yandexUserConsent` in optional-sdk-sync; AdsProvider force-applies before/after init |
| P1 Play Billing Library 7.1.1 unsupported for updates after 2026-08-31 | Minimal migration to **8.3.0** (PBL 8 deadline **2027-08-31**, extension **2027-11-01**) |
| P2 RuStore Billing exclusion manual / fragile | Tracked RuStore-safe excludes + `prepare-store-native.cjs` prepare/restore |
| P2 Banner impression dedupe ignored SDK refresh | `bannerImpressionGate` resets on each `onAdLoaded` |

## P1 — Yandex consent (fail-before / pass-after)

**Fail-before (5914bcf `AdsProvider`):** when channel + `adsAllowed`, code called `applyYandexUserConsent('granted')` regardless of personalization refusal — overwriting `setUserConsent(false)` while ads stayed eligible under serve-after-refuse.

**Pass-after:** `tests/privacy/yandex-consent-adsprovider.integration.test.ts` (9 scenarios) mounts real `PrivacyConsentProvider` + `AdsProvider`; asserts native `MobileAds.setUserConsent` arguments for cold-start denied, first-run refuse, grant, withdrawal, analytics independence, async init races, restart, STANDARD, UNKNOWN.

Official: https://ads.yandex.com/helpcenter/en/dev/android/gdpr

## P1 — Play Billing Library

- Module pin: `com.android.billingclient:billing:8.3.0`
- Official FAQ support: PBL 7 deadline 2026-08-31 (ext 2026-11-01); PBL 8 deadline **2027-08-31** (ext **2027-11-01**)
- Release notes: 8.3.0 stable (2025-12-23); 9.x exists — not required for minimal migration
- Preserved: `getBillingConfigAsync` only, ephemeral countryCode, timeout/disconnect → UNKNOWN, no purchases

## P2 — Store-aware Billing exclusion

- Tracked `package.json` excludes `google-ump-consent` + `play-billing-country`
- `scripts/prepare-store-native.cjs --store=googleplay|rustore` / `--restore-default`
- QA build + validators assert RuStore-safe tracked default; Play prepare includes Billing then restores

## P2 — Banner impression refresh

- `src/ads/bannerImpressionGate.ts` + `BannerAdSlot` wiring
- Regression: `tests/ads/banner-impression-gate.test.ts` (incl. fail-before sticky-flag vs pass-after)

## Monetization preserved (Phase 9.6)

Banner retry 30/60/120 (max 3); interstitial cooldown 90s; session cap 5; cold-launch 6–10; share-return; protected screens; store-specific units. No new formats/triggers.

## Verification (agent)

| Check | Result |
|-------|--------|
| Jest | 95 suites / 660 tests PASS |
| `tsc --noEmit` | PASS |
| ESLint | PASS (pre-existing Array\<T\> warnings only) |
| validate rustore / googleplay | PASS |
| validate:play-listing | PASS |
| Focused consent + banner + prepare-store-native | PASS |

## Remaining external risks / gates

- Billing without IAP remains **EXTERNAL RISK** unless an explicit applicable prohibition is established (business-first).
- Signed production AAB / Play App Signing / Console Data Safety paste remain owner artifact gates (not opened in 9.8).
- Independent full audit deferred; targeted recheck of these four findings only.

## QA APK / OPPO

| Item | Value |
|------|-------|
| APK | `release-artifacts/qa/shiftcalendar-qa-googleplay-demo-unknown-npa0-20261203-203120.apk` (also `…-latest.apk`) |
| SHA256 | `2AB518E7CA47A425BDE63C8DD7CCA48DE5B92C7AC774BC6BE2A5EABB0C965743` |
| Package | `com.calculatorplatform.shiftcalendar.qa` |
| Device | OPPO `6af40c5` |
| Production RuStore package | Untouched (`com.calculatorplatform.shiftcalendar` still installed) |

### OPPO SDK consent verification (`[QAConsentDiag] setUserConsent=…`)

QA-only diag (`EXPO_PUBLIC_QA_CONSENT_DIAG=1` + `appVariant=qa`); impossible for production identity.

| Step | Native argument |
|------|-----------------|
| Cold start / first paint (UNKNOWN) | `false` |
| First-run «Продолжить» (personalization refuse; ads remain eligible) | `false` |
| Privacy → personalization ON | `true` |
| Privacy → personalization OFF (withdraw) | `false` |
| Force-stop + restart after refusal | `false` |

### Store native evidence

- **Google Play APK merged manifest:** `com.google.android.play.billingclient.version` = **8.3.0**; `com.android.vending.BILLING` present. Build log: Play Billing present; UMP/AdMob absent.
- **RuStore clean prebuild:** autolinking resolve has **no** `play-billing-country` / `google-ump-consent` / `billingclient`; `settings.gradle` / `app/build.gradle` have no Billing refs.
- Tracked `package.json` default exclude restored: `["google-ump-consent","play-billing-country"]`.

### DevTools

`forestMusicDevTools` **v1.5.7** — `d775189be82b588c7ee7987a9b6580361f10c832` (pushed).
