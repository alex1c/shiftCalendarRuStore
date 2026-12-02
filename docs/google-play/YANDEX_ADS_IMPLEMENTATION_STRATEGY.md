# Yandex Mobile Ads — commercially effective compliant strategy

**Status:** **Option F approved** — F1 landed · F2 OPPO QA accepted · F3 **deferred** · **F4 production channel ON** (see `PHASE_OPTION_F_F4_FINAL_REPORT.md`).
**Date:** 2026-12-02 (Phase 9.1 doc sync)
**SDK:** Yandex Mobile Ads **8.7.0**
**Production Google Play ads:** **`optionalAdsEnabled=true`** after F4. Runtime still requires durable ads purpose + regional `canServeAdsUnderRegionalPolicy`. UNKNOWN / EEA refuse → **SDK init restricted** (no NPA-while-serving product path).
**F3:** free country signal — **investigation + proposal done** (`OPTION_F_F3_COUNTRY_SIGNAL.md`); **not integrated**; not required for Play publish.
**Not legal advice.**
**Phase 9.1:** this document was synchronized with F4 behavior only — monetization policy code was **not** changed in 9.1.

## Goal

Maximum **lawful** ad coverage for ForestMusic apps with **minimum unnecessary consent friction**, using Yandex-only demand.

## Official SDK constraints (verified)

| Fact | Implication | Source |
|------|-------------|--------|
| Pass `setUserConsent` every launch | Personalization / GDPR personal-data flag is mandatory API hygiene | [GDPR Android](https://ads.yandex.com/helpcenter/en/dev/android/gdpr) |
| “Data … in GDPR countries is only processed with the user's consent” | `false` restricts personal-data processing for GDPR-located users | Same + [FAQ](https://ads.yandex.com/helpcenter/en/support/faq/sdk-integration) |
| Sample Accept → `true`, Decline → `false`, then init SDK | Decline is **not** documented as “do not integrate ads” | [GDPR iOS sample](https://ads.yandex.com/helpcenter/en/dev/ios/gdpr) (same pattern Android) |
| Users may “opt out of **personalized** ads” | Vendor Data Safety framing separates personalization from “contains ads” | [App Privacy](https://ads.yandex.com/helpcenter/en/dev/android/app-privacy-android) |
| No client GDPR-applies detector | App must not invent jurisdiction; UNKNOWN ≠ “consent free” | Prior investigation |
| TCF `IABTCF_gdprApplies` | Only if certified CMP writes prefs | [TCF](https://ads.yandex.com/helpcenter/en/dev/android/tcf-2-0) |
| AAID improves relevance; loss may cut revenue | Personalization ≠ availability; still may request ads | [Ad ID](https://ads.yandex.com/helpcenter/en/dev/android/ad-id) |

**Fill SLA gap:** Official docs still do **not** publish a contractual “NPA fill rate” for `setUserConsent(false)`. Engineering inference from samples + Data Safety language: **prefer keep requesting ads** with consent `false` when availability remains the goal; **verify on device** before relying on revenue.

**EU ePrivacy caveat:** Access to advertising identifiers / similar terminal storage can still require consent under Art. 5(3) interpretations even for “contextual” ads. For **known EEA/UK/CH**, do not claim NPA is a complete legal substitute for consent without counsel. For **UNKNOWN**, prefer restricted personalization (`setUserConsent(false)`) **while keeping availability**, rather than zeroing monetization.

## Target mode matrix (Option F — availability-first)

| Region / mode | Ad availability | First-run UX | `setUserConsent` | Universal ads opt-out | Notes |
|---------------|-----------------|--------------|------------------|-----------------------|-------|
| **RU / RuStore `STANDARD_AD_SUPPORTED`** | On after monetization notice | Notice only | `true` after notice ack | **No** | Already matches policy |
| **Known EEA/UK/CH `CONSENT_REQUIRED`** | On after **personalization** decision path | Consent for ads personalization (+ analytics separate) | From user choice | No “disable ads” except as consequence of legal refuse **if** NPA not verified | After refuse: **Phase 1** stop requests; **Phase 2** (post QA) try NPA serve |
| **`UNKNOWN_REGION_RESTRICTED` (Play default today)** | **On** after monetization notice — **not** blocked | Notice (STANDARD-like availability) | **`false` by default** until explicit personalization grant or region becomes known non-GDPR | **No** | Unknown ≠ consent unnecessary; unknown ≠ kill ads |
| **US `REGIONAL_OPT_OUT` (scaffold)** | On after notice | Notice + later opt-out of personalization | Default on; honor opt-out / OS LAT | No | Activate only with counsel |
| **BR** | Until counsel: treat like consent for personalization | Consent UI | From choice | No | Prefer NPA-after-refuse once verified |

### What changes vs Phase 6.1 Option A

| Item | Option A (old) | Option F (policy-aligned) |
|------|----------------|---------------------------|
| Play UNKNOWN availability | Consent/opt-in before any ads | **Ads on** after notice |
| Play UNKNOWN personalization | Tied to same opt-in | **`setUserConsent(false)`** unless user grants personalization |
| GDPR known | Consent before ads | Consent for personalization; availability retained where lawful; NPA path after refuse when verified |
| Revenue | Low outside EEA | **High** where notice-only is lawful; GDPR residual via NPA attempt later |

## Commercially effective sequence (Shift Calendar)

### Phase F0 — Strategy approval (this document)

Owner approves Option F for ForestMusic / Shift Calendar. **No** `optionalAdsEnabled` flip yet.

### Phase F1 — Policy engine + UX (no production ads)

1. Split UNKNOWN gates in `regional-ads-policy.ts`:
   - `adsServingRequiresExplicitGrant = false`
   - `firstRunShowsMonetizationNotice = true`
   - `firstRunShowsAdsOptIn = false`
   - `showAdsAvailabilityToggle = false`
   - `personalizationRequiresExplicitGrant = true`
   - `defaultYandexUserConsent = false`
2. Wire ConsentModal / privacy settings so UNKNOWN shows **notice**, not dual opt-in for availability; optional personalization control may live in Privacy settings.
3. F4 final flips Google Play `optionalAdsEnabled = true` with consent-before-SDK for UNKNOWN/EEA refuse.
4. Expand Jest for grant/refuse gates.
5. QA (historical F2): demo NPA path recorded; **not** used as production lawful basis.

### Phase F2 — NPA refuse path (EEA) verification

1. Dedicated QA build: CONSENT_REQUIRED → decline personalization → **still request demo ads** with `setUserConsent(false)`.
2. Record fill / no-fill on OPPO under RU and DE VPN exits.
3. If fill acceptable: activate `NON_PERSONALIZED_AD_SUPPORTED` as effective mode after GDPR refuse.
4. If no fill: keep stop-serve on GDPR refuse only (narrow restriction).

### Phase F3 — Optional geography (owner approval required)

Only if EEA precision needed beyond UNKNOWN+NPA conservatism:

- Free privacy-minimizing country-code HTTPS, **or**
- UMP geography-only (new SDK approval),

then map RU/TR/most → STANDARD personalization-after-notice; EEA/UK/CH → CONSENT_REQUIRED.

### Phase F4 — Production activation (**done**)

Cabinet unit types `-7…-12` (**PASS** owner 2026-12-01) · `optionalAdsEnabled=true` for Google Play and RuStore · UNKNOWN/EEA refuse keep SDK restricted · Data Safety / signed production AAB remain release-track tasks.
Commercial NPA fill is **not** a lawful basis. See `PHASE_OPTION_F_F4_FINAL_REPORT.md`.

## Analytics

Remain **independent**. Do not bundle analytics opt-in into monetization notice. Ads SDK embedded AppMetrica components stay disclosed; not killed by analytics toggle.

## ForestMusic reuse

1. Copy `FORESTMUSIC_ADS_MONETIZATION_POLICY.md` + this strategy pattern into `forestMusicDevTools` playbooks.
2. New apps: start from Option F mode matrix; pin SDK version; do not ship Play ads until F0–F4 gates for that package.

## Explicit non-goals (now)

- Production ads enablement
- Paid CMP / paid GeoIP
- AdMob demand
- Weakening refusal/withdrawal where consent is required
- Claiming EU ePrivacy compliance solely via “contextual” labeling

## Approval checkbox

- [x] Owner approves **Option F** as Shift Calendar implementation strategy
- [x] Owner approves same principles for future ForestMusic ad apps
- [x] F3 preference: **free country signal, investigation only** (no UMP)
- [x] Owner authorizes **F1** code + **F2** preparation

F1 landed in `regional-ads-policy.ts` (UNKNOWN notice + `setUserConsent(false)` default).
F2 OPPO QA accepted (RU + DE): `PHASE_OPTION_F_F2_REPORT.md`.
F3 proposal: `PHASE_OPTION_F_F3_REPORT.md` / `OPTION_F_F3_COUNTRY_SIGNAL.md` — **deferred** (Phase 7).
Production Play ads channel is **on** after F4; serve still gated by consent + regional policy (F3 not required).
Phase 7 freezes features and prepares ASO / store assets / signing instructions.
