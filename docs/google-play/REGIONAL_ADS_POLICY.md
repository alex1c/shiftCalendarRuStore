# Regional advertising policy — ForestMusic reusable design

**Module:** `src/privacy/regional-ads-policy.ts`  
**Owner policy:** `FORESTMUSIC_ADS_MONETIZATION_POLICY.md`  
**Yandex strategy:** `YANDEX_ADS_IMPLEMENTATION_STRATEGY.md` (Option F — pending implementation approval)  
**Consumers (this app):** `consent-policy.ts`, `consent-context.tsx`, `ConsentModal`, `PrivacySettingsScreen`  
**Portfolio:** sync playbooks into `alex1c/forestMusicDevTools` (do not silently change other production apps)

## Separation of concerns

| Layer | Meaning | Control |
|-------|---------|---------|
| Advertising availability | May the app request banner/interstitial units? | Regional mode + store `optionalAdsEnabled` + notice/ack where required |
| Personalized advertising | May Yandex process personal data for relevance (GDPR countries)? | `MobileAds.setUserConsent` |
| Non-personalized / restricted processing | Request ads with `setUserConsent(false)` | **Target** under Option F after device fill verification; see `YANDEX_CONSENT_BEHAVIOR.md` |
| Application analytics | ForestMusic AppMetrica events | Independent purpose grant |
| Ads SDK embedded telemetry | Vendor diagnostics after ads init | Disclosed; not first-party kill-switched |

**Owner rule:** refusal of **personalization** must not automatically refuse **all advertising** when a lawful and technically workable alternative exists. Unknown jurisdiction must not disable monetization by default, and must not be treated as proof that consent is unnecessary.

## Regional requirements (official / primary sources)

| Region | Primary sources | Engineering posture |
|--------|-----------------|---------------------|
| Russia | [152-FZ](https://www.consultant.ru/document/cons_doc_LAW_61801/); Yandex publisher terms; RuStore rules | Ads on by default after notice; no universal ads kill switch |
| EEA / UK / CH | [Yandex GDPR](https://ads.yandex.com/helpcenter/en/dev/android/gdpr); GDPR / ePrivacy | Consent for personalization / personal-data processing; pass `setUserConsent` every launch; withdrawal; investigate NPA-after-refuse |
| United States | [Play Ads / AAID](https://support.google.com/googleplay/android-developer/answer/9857753); state privacy | Ads on; personalization opt-out scaffold |
| Brazil | LGPD | Personalization consent until counsel says otherwise; prefer keep availability |
| Other / unknown | — | **Availability on** after notice; personalization conservative (`setUserConsent(false)` unless granted) — Option F target (not yet runtime if gates still old) |

## Modes

| Mode | Intent | Runtime today | Option F target |
|------|--------|---------------|-----------------|
| `STANDARD_AD_SUPPORTED` | Ads on after notice; no disable-all-ads | **Active (RuStore)** | Unchanged |
| `NON_PERSONALIZED_AD_SUPPORTED` | Serve with `setUserConsent(false)` | Scaffold | Activate after QA fill proof |
| `CONSENT_REQUIRED` | Explicit personalization (+ analytics) choices | **Active (EEA override)** | Availability may continue via NPA after refuse once verified |
| `REGIONAL_OPT_OUT_REQUIRED` | Ads on; opt-out personalization | Scaffold → conservative | US when counsel ready |
| `UNKNOWN_REGION_RESTRICTED` | Uncertain jurisdiction | **Option F active** — notice + ads on; `setUserConsent(false)` default | Same; F3 country signal optional later |

## Region detection (allowed vs forbidden)

**Allowed**

- `EXPO_PUBLIC_PRIVACY_REGION` / explicit override
- Store channel heuristic: RuStore → `RU` (distribution signal, not GPS proof)

**Forbidden without owner approval**

- GPS / location permissions for geo
- Paid GeoIP products
- Language / timezone / SIM as jurisdiction

Yandex 8.7.0: no UMP-like GDPR-applies API. TCF keys only via certified CMP.

## Recommended defaults

| Distribution | Mode | Ads UI |
|--------------|------|--------|
| RuStore | `STANDARD_AD_SUPPORTED` | Monetization notice; analytics toggle; **no** disable-all-ads |
| Google Play (F4 monetized) | `UNKNOWN` until geo known | Consent-before-SDK; `optionalAdsEnabled=true`; refuse → no init |
| Explicit EEA/UK/CH | `CONSENT_REQUIRED` | Personalization + analytics; withdrawal |

Notice copy:

- RU: «Приложение предоставляется бесплатно благодаря показу рекламы.»
- EN: «This free app is supported by advertising.»

## Monetization impact (expected)

| Change | Impact |
|--------|--------|
| Option F UNKNOWN (ads on + consent false) | **Strong positive** vs worldwide opt-in |
| NPA after GDPR refuse (if fill works) | Recovers part of EEA revenue |
| No universal ads kill switch | Protects RuStore / STANDARD revenue |
| Defer production ads until strategy approved | Neutral / required |

## Privacy controls required

- Privacy policy + contact
- Analytics independent opt-in / withdraw
- Monetization notice (STANDARD / UNKNOWN-F) or personalization consent (CONSENT_REQUIRED)
- Local deletion
- Zero location consent to Yandex
- No dark patterns

## Remaining uncertainties

1. Device fill rate with `setUserConsent(false)` (must QA).
2. ePrivacy Art. 5(3) treatment of AAID for “non-personalized” requests in EEA.
3. 152-FZ edge cases for in-app display ads.
4. US state “share” / opt-out activation timing.
