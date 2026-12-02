# Availability-first advertising policy — technical plan

**Status:** Owner-approved commercial policy documented; **no production app code changes** until this plan is reviewed and an implementation phase is authorized.  
**Date:** 2026-12-02  
**Baseline (F4):** `docs/google-play/PHASE_OPTION_F_F4_FINAL_REPORT.md`  
**Engine today:** `src/privacy/regional-ads-policy.ts`, `src/privacy/consent-policy.ts`, `src/ads/AdsProvider.tsx`  
**Related investigation:** `docs/google-play/PHASE_9_1_OPPO_FOLLOWUP.md`

Owner decision supersedes prior **universal consent-before-ads** / UNKNOWN-as-EEA precaution for ForestMusic commercial apps.

---

## 1. F4 gap analysis

| Owner commercial policy | F4 / current Shift Calendar behavior |
|-------------------------|--------------------------------------|
| Russia: ads on by default; no voluntary ads disable | RuStore STANDARD: monetization notice; no kill switch — **aligned** |
| Unrestricted countries: ads on; no kill switch | Only reachable via explicit region override; Play default is not this path |
| UNKNOWN: ads on where legal/technical; not treat as EEA by precaution; no kill switch | Play default → `UNKNOWN_REGION_RESTRICTED` with **consent-before-SDK**, `showAdsAvailabilityToggle: true`, refuse → **no initialize** — **misaligned** |
| Regulated countries: mandatory rules only; contextual after personalization refuse where permitted | EEA/BR: personalization refuse → `serveAdsWhenPersonalizationDenied: false` → **SDK blocked** — **misaligned** (voluntary product restriction) |
| Analytics independent of ads | **Aligned** |
| Separate availability, personalization, analytics | Single persisted `ads` purpose conflates availability + personalization; UI label “Ad personalization” gates **all ads** — **misaligned** |

OPPO QA observation (Phase 9.1 follow-up): turning off both privacy switches removed all advertising because the mislabeled personalization switch sets `ads` purpose denied under UNKNOWN gates.

---

## 2. Mandatory Yandex / legal constraints

Sources (reviewed 2026-12-02):

- [GDPR | Android SDK 8](https://ads.yandex.com/helpcenter/en/dev/android/gdpr)
- [Integration / Quick start](https://ads.yandex.com/helpcenter/en/dev/android/quick-start)
- [Yandex Ads privacy policy](https://yandex.com/legal/international_ads_privacy_policy/en/)
- [Data safety (Mobile Ads)](https://ads.yandex.com/helpcenter/en/dev/android/app-privacy-android)

| # | Constraint | Implication |
|---|------------|-------------|
| 1 | Pass `setUserConsent` on **every** cold launch | Bridge must run before init / first request |
| 2 | In GDPR countries, personal data for personalization is processed only with consent | Never fabricate `setUserConsent(true)` |
| 3 | SDK docs do **not** state that `setUserConsent(false)` forbids ad requests | Blocking `MobileAds.initialize` on refuse is **not** a documented Yandex requirement |
| 4 | Yandex Ads privacy policy lists **“Display non personalized advertisements”** under **legitimate interest**, separately from personalized (consent) | Contextual / non-personalized serving after personalization refuse is the vendor’s stated purpose split — still not a fill guarantee |
| 5 | Configure privacy **before** SDK initialize; auto-init can race | Keep manual init after consent bridge (`AdsProvider`) |
| 6 | `setUserConsent(false)` ≠ proof of zero regulated processing | Data Safety / privacy policy must stay truthful |
| 7 | Owner: no paid CMP, no GPS, no language-as-jurisdiction | TCF optional out of scope; `setLocationConsent(false)` remains |

**Exact documented restriction vs desired behavior:** There is **no** Yandex doc line that requires “personalization refuse → do not initialize / do not request ads.” F4’s refuse→no-SDK path was a **voluntary ForestMusic product restriction**. Desired availability-first path for refuse/pending personalization: initialize and request with `setUserConsent(false)`, without claiming consent-free processing.

**Alternatives if counsel later rejects NPA-while-serving for a market:** (a) keep serving only after personalization grant in that market; (b) storefront-country gating that upgrades to personalization UI when EEA is known; (c) withdraw Play distribution from that market. Do not invent a paid CMP unless owner revisits that ban.

---

## 3. Regional decision matrix (target)

| Jurisdiction signal | Ads available by default | Ads kill switch | Personalization control | `setUserConsent` | Analytics |
|---------------------|--------------------------|-----------------|-------------------------|------------------|-----------|
| RU / RuStore channel | Yes (monetization notice ack) | No | No | `true` after notice | Optional, independent |
| Explicit unrestricted / non-regulated | Yes | No | No | `true` (product default) | Optional, independent |
| UNKNOWN (no reliable regulated signal) | Yes | No | No voluntary ads kill switch | Prefer `false` until explicit personalization grant; **still initialize and serve** | Optional, independent |
| EEA/UK/CH (reliably known) | Yes | No | Yes (mandatory) | `true`/`false` per choice; refuse still serve | Optional, independent |
| BR (reliably known) | Yes | No | Yes while treated like separable LGPD choice | Same as EEA until counsel says otherwise | Optional, independent |
| US | Yes | No | CCPA/opt-out scaffold later — not a kill switch | Do not invent EEA gates | Optional, independent |

Flow:

1. Resolve jurisdiction signal (section 4).
2. If RU / RuStore → STANDARD availability (notice, no kill switch).
3. Else if reliable regulated (EEA/UK/CH/BR) → ads on; personalization control only; refuse → `setUserConsent(false)` + still serve.
4. Else if US scaffold → ads on; no EEA-equivalent block.
5. Else UNKNOWN → ads on by default; not treated as EEA; no kill switch; `setUserConsent(false)` until personalization granted if such a control is shown; still serve.

Bump `CONSENT_POLICY_VERSION` on implementation so users re-see accurate controls.

---

## 4. Jurisdiction signals (free, privacy-minimizing)

Ordered resolution for a **later** implementation phase. Do **not** use UI language / locale as jurisdiction proof.

| Priority | Signal | Role | Limits |
|----------|--------|------|--------|
| 1 | Explicit override (`EXPO_PUBLIC_PRIVACY_REGION` / QA embed) | Owner/QA force | Already exists |
| 2 | Distribution channel (`APP_STORE=rustore` → RU) | Store heuristic | Not legal domicile proof |
| 3 | Google Play account / storefront country (e.g. Play Billing `getBillingConfigAsync`) | Prefer for Play builds; free; no GPS | Reflects Play distribution / account more than “current GPS jurisdiction” |
| 4 | Optional SIM / network ISO (`TelephonyManager`) | **Upgrade only** into regulated mode for known EEA/UK/CH(/BR) codes | Weak; false negatives/positives; never from language |
| 5 | Fallback UNKNOWN | Availability-first per matrix | Some regulated users may be missed until signal improves |

**Install vs current vs Play country:**

- Play storefront country ≈ account / distribution country at billing config time.
- SIM / network ISO ≈ current network identity.
- Neither is civil domicile. Prefer Play storefront for Play builds; RuStore heuristic for RuStore; UNKNOWN when missing or conflicting.

Out of scope: GPS, paid GeoIP (F3), paid CMP.

---

## 5. Minimum app changes (implementation phase — not authorized yet)

No edits to production sources in this documentation phase.

| Area | Change |
|------|--------|
| `src/privacy/consent-types.ts` | Split persisted fields: internal availability (default on; not a user kill switch), `adsPersonalization`, `analytics`; migrate legacy `ads` |
| `src/privacy/regional-ads-policy.ts` | UNKNOWN/EEA: `showAdsAvailabilityToggle: false`; enable serve when personalization denied; stop mapping UNKNOWN to EEA-equivalent block |
| `consent-policy.ts` / `consent-context.tsx` / `AdsProvider.tsx` | `adsAllowed` from availability; `setUserConsent` from personalization only; analytics untouched |
| `ConsentModal.tsx` / `PrivacySettingsScreen.tsx` / i18n | Remove kill-switch UX; show personalization only when required; fix misleading “personalization” copy that disables all ads |
| New jurisdiction helper + tests | Signal order above; extend `tests/privacy/regional-ads-policy.test.ts` and consent tests |
| Docs after ship | Sync `YANDEX_ADS_IMPLEMENTATION_STRATEGY.md`; write implementation phase report |

**Out of scope until implementation approval:** production code, QA APK rebuild, emulator, Codex, AAB, publication.

---

## 6. Residual risks

1. Serving with `setUserConsent(false)` may lower fill / eCPM; **demo fill ≠ production fill**.
2. Without reliable EEA detection, some regulated users remain on UNKNOWN availability-first — mitigate with Play storefront + optional SIM upgrade, honest privacy policy, personalization UI when regulated signal fires.
3. Google EU User Consent Policy and Play Data Safety must be re-checked before shipping the implementation phase.
4. `setUserConsent(false)` does not eliminate all regulated processing claims; do not overclaim “consent-free SDK.”

---

## 7. DevTools

ForestMusic-wide commercial rules live in `forestMusicDevTools/playbooks/ADS_MONETIZATION_POLICY.md`. Future apps follow the same availability-first principle.

---

## 8. Review gate

**Stop:** documentation and DevTools policy only.  
**Next (owner):** approve or amend this plan → separate implementation phase on the app branch.
