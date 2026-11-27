# Regional advertising policy — ForestMusic reusable design

**Module:** `src/privacy/regional-ads-policy.ts`  
**Consumers (this app):** `consent-policy.ts`, `consent-context.tsx`, `ConsentModal`, `PrivacySettingsScreen`  
**Portfolio proposal:** copy the module + docs into `alex1c/forestMusicDevTools` (do not modify other production apps yet)

## Separation of concerns

| Layer | Meaning | Control |
|-------|---------|---------|
| Advertising availability | May the app request banner/interstitial units? | Regional mode + store `optionalAdsEnabled` + durable notice/grant |
| Personalized advertising | May Yandex process personal data for relevance (GDPR countries)? | `MobileAds.setUserConsent` |
| Non-personalized advertising | Ads without personal-data processing | **Not a verified distinct SDK product mode** (see `YANDEX_CONSENT_BEHAVIOR.md`) |
| Ads SDK data processing | Vendor processing inside Mobile Ads | Driven by Yandex APIs + publisher agreement |
| Application analytics | ForestMusic AppMetrica events | Independent purpose grant |
| Ads SDK embedded telemetry | Vendor diagnostics after ads init | Disclosed; not first-party kill-switched |
| Legally required consent / opt-out | Jurisdiction-dependent | Regional engine + privacy UI |

**Rule:** refusal of personalization ≠ automatic refusal of all advertising **only when** a lawful and **technically verified** alternative exists. Today that alternative is **not** verified for Yandex 8.7.0 → conservative gates outside STANDARD.

## Regional requirements (official / primary sources)

| Region | Primary sources | Engineering posture |
|--------|-----------------|---------------------|
| Russia | [152-FZ](https://www.consultant.ru/document/cons_doc_LAW_61801/); Yandex publisher terms in cabinet; RuStore listing rules | Ad-supported free apps are the commercial norm; still require privacy notice / policy. Art. 15 152-FZ targets **promotion via communications**, not automatically every in-app display network impression — **counsel confirmation remains** for edge cases. |
| EEA / UK / CH | [Yandex GDPR](https://ads.yandex.com/helpcenter/en/dev/android/gdpr); [Google EU User Consent Policy](https://www.google.com/about/company/user-consent-policy/); GDPR | Pass `setUserConsent` every launch; obtain legally valid consent for personalization / local storage where required; keep records; allow withdrawal. |
| United States | [Play Ads / AAID](https://support.google.com/googleplay/android-developer/answer/9857753); state laws (CPRA etc.) | Honor OS “opt out of ads personalization”; design for opt-out of sale/share. Mode scaffolded, not activated. |
| Brazil | LGPD (general) | Treat as consent-required until counsel specifies alternatives. |
| Other / unknown | — | `UNKNOWN_REGION_RESTRICTED` → consent-required serving |

Google Play User Data: https://support.google.com/googleplay/android-developer/answer/10144311

## Modes

| Mode | Intent | Runtime status |
|------|--------|----------------|
| `STANDARD_AD_SUPPORTED` | Ads on after monetization notice; no universal disable-ads switch; analytics optional | **Implemented (RuStore default)** |
| `NON_PERSONALIZED_AD_SUPPORTED` | Serve ads with `setUserConsent(false)` | **Documented only** |
| `CONSENT_REQUIRED` | Explicit ads + analytics purposes before serving | **Implemented (EEA override / fallback)** |
| `REGIONAL_OPT_OUT_REQUIRED` | Ads on; opt-out of sale/share/personalization | **Scaffold → conservative grant required** |
| `UNKNOWN_REGION_RESTRICTED` | No reliable region | **Implemented (Play default)** |

## Region detection (allowed vs forbidden)

**Allowed signals**

- Explicit owner/test override: `EXPO_PUBLIC_PRIVACY_REGION`
- Store channel heuristic: RuStore → `RU` (distribution signal, **not** GPS jurisdiction)
- Fail closed when Play has no override → `UNKNOWN`

**Forbidden without owner approval**

- GPS / Android location permissions
- External GeoIP services
- Treating device language, timezone, or SIM country alone as legal jurisdiction

Yandex SDK 8.7.0: **no documented privacy-region detector API** (unlike Google UMP).

## Recommended defaults (this product)

| Distribution | Mode | Ads UI |
|--------------|------|--------|
| RuStore production | `STANDARD_AD_SUPPORTED` | Monetization notice; **no** disable-all-ads toggle; analytics toggle |
| Google Play (channel still off) | `UNKNOWN_REGION_RESTRICTED` | Keep consent-required gates prepared; `optionalAdsEnabled=false` |
| Explicit `EEA`/`UK`/`CH` | `CONSENT_REQUIRED` | Ads personalization + analytics toggles |

Suggested notice copy (shipped):

- RU: «Приложение предоставляется бесплатно благодаря показу рекламы.»
- EN: «This free app is supported by advertising.»

## Monetization impact (expected)

| Change | Impact |
|--------|--------|
| Remove RuStore universal ads opt-in | **Positive** — fewer users permanently zeroing ad requests |
| Keep Play ads disabled | Neutral until owner enables channel |
| Keep frequency / placements unchanged | Neutral vs Phase 3 |
| Defer NPA-after-decline | Avoids unlawful / unsupported serving assumptions |

## Privacy controls required

- Privacy policy link + contact
- Analytics independent opt-in / withdraw
- Monetization notice (STANDARD) or personalization consent (CONSENT_REQUIRED)
- Local data deletion
- Zero location consent to Yandex
- No dark patterns / no fake mandatory opt-out

## forestMusicDevTools proposal (do not apply to other apps yet)

1. Add `privacy/regional-ads-policy.ts` + this doc + `YANDEX_CONSENT_BEHAVIOR.md` to the playbooks.
2. Standardize `EXPO_PUBLIC_PRIVACY_REGION` override.
3. Ban universal “optional ads” toggles in RuStore templates unless counsel requires them.
4. Keep Play `optionalAdsEnabled` false until regional mode + units validated per app.

## Remaining legal uncertainties

1. Exact 152-FZ / 38-FZ treatment of Yandex in-app display ads vs direct marketing.
2. Whether Yandex will contractually support NPA fill under `setUserConsent(false)`.
3. Per-state US obligations (CPRA “share”, sensitive data).
4. LGPD lawful bases for Brazil beyond consent.
5. Swiss / UK nuances beyond “treat with EEA”.

These require owner/counsel confirmation — engineering stays fail-closed where unverified.
