# Monetization geography investigation (Phase 6.2 addendum)

**Verification date:** 2026-12-01  
**App baseline tip at investigation start:** `2961b845e3ebdc4398e177977f85b5d27260f904`  
**SDK:** Yandex Mobile Ads **8.7.0**  
**Not legal advice.** Production ads remain **disabled** on Google Play.

## Owner concern

Worldwide **consent-required before any ads** (Play `UNKNOWN` → consent gate) will likely cut opt-in and revenue, especially outside EEA. Commercial objective: ads **on by default where legally permitted**, without an unnecessary universal ads kill switch — while keeping mandatory consent, refusal and withdrawal effective where required.

## Official findings (Yandex 8.7.x)

| Question | Finding | Sources (checked 2026-12-01) |
|----------|---------|------------------------------|
| GDPR applicability / region signal API in Mobile Ads SDK? | **No client API** that returns “GDPR applies here”. Publisher must collect consent and call `setUserConsent` every launch. | [GDPR Android](https://ads.yandex.com/helpcenter/en/dev/android/gdpr), [SDK FAQ](https://ads.yandex.com/helpcenter/en/support/faq/sdk-integration) |
| Built-in regional consent UI? | **No.** Docs ship a **sample** dialog; app owns UX. | Same |
| Built-in regional mechanism that Yandex *reads*? | **Yes, optional TCF path:** if a **certified CMP** writes `IABTCF_gdprApplies` (+ TC string, purposes, vendors) to `SharedPreferences`, the SDK reads them. That is CMP-driven, not a free Yandex geodetector. | [TCF v2.0 Consent](https://ads.yandex.com/helpcenter/en/dev/android/tcf-2-0) |
| Server/IP restriction language? | Unity GDPR page: from v2.80 SDK can **restrict data collection for users located in EEA/CH without consent**. Still requires the app to pass consent; does **not** expose location to the app. | [GDPR Unity](https://ads.yandex.com/helpcenter/en/dev/unity/gdpr) |
| What `setUserConsent` means? | “Data collected from users in **GDPR countries** is only processed with the user's consent.” Scoped narrative: EEA + Switzerland (FAQ). | GDPR + FAQ |
| Documented NPA / contextual fill with consent `false`? | **Not guaranteed.** Data Safety helper says users may “opt out of **personalized** ads”; sample dialogs Accept/Decline then continue — **illustrative**, not a fill SLA. Open Bidding exposes separate `gdpr` and `ext.consent` fields (consent ≠ geography). | [App Privacy](https://ads.yandex.com/helpcenter/en/dev/android/app-privacy-android), [Open Bidding](https://ads.yandex.com/helpcenter/en/support/open-bidding/open-bidding-integration-android), existing `YANDEX_CONSENT_BEHAVIOR.md` |
| Location / GPS? | Separate API; we keep location consent **false**. Approximate location via IP may still exist on vendor servers. | App Privacy + project policy |

### Personalization vs serving (engineering vs law)

| Layer | Separable in our code? | Separable per Yandex docs? | Separable as EU legal safe harbor? |
|-------|------------------------|----------------------------|-------------------------------------|
| Ads load/show | Yes (store channel + purpose grant) | Docs emphasize personal-data processing consent, not “no impressions” | **Do not assume** contextual ads without consent are always lawful: ePrivacy Art. 5(3) can cover access to device information / advertising identifiers ([EDPB Guidelines 2/2023](https://www.edpb.europa.eu/system/files/documents/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf)); industry commentary notes contextual delivery often still uses device-originated info |
| `setUserConsent` | Yes | Yes (boolean every launch) | Required signal for GDPR-country personal-data processing per Yandex |
| NPA-while-serving after refuse | Scaffold only today | **Not** contractually verified for 8.7.0 | High legal + fill risk — do **not** enable without counsel + Yandex written confirmation |

## How established international ad apps handle geography

| Pattern | Who | Mechanism | Fit for Yandex-only Shift Calendar |
|---------|-----|-----------|-------------------------------------|
| UMP / Privacy & messaging | AdMob publishers | Google UMP `requestConsentInfoUpdate` decides if a form is required using **server-side geography (IP)**; no GPS; debug geography for QA ([UMP setup](https://developers.google.com/admob/android/privacy)) | Would add Google UMP (+ typically AdMob app id). **Not required** for Yandex-only CMP certification, but is the industry geography detector. Needs **owner approval** (new SDK). |
| Certified CMP + TCF | EEA-focused mediation stacks | CMP sets `IABTCF_gdprApplies`; Yandex can consume | Paid/certified CMP — **out of scope** unless owner approves |
| Store / market heuristic | Many RU-first apps | RuStore/RU listing → ads notice; Play EU listing → consent | Weak for a single Play APK worldwide |
| First-party IP country (coarse) | Some non-Google stacks | One HTTPS country code, cached; disclosed in policy; no GPS | Privacy-minimizing **if** owner approves; not in app today |

## IP-based region without GPS (options, no integration yet)

| Approach | Privacy | Reliability | Cost | Status |
|----------|---------|-------------|------|--------|
| Do nothing (Play → UNKNOWN → consent for ads) | Highest app-side | Fail-closed | None | **Current** — revenue hit |
| Owner VPN matrix only (QA) | N/A | Validates exits | None | Procedure ready; RU baseline captured |
| Minimal country-code HTTPS (e.g. Cloudflare `cdn-cgi/trace` / similar), cache, disclose | Low data (country only); still network call | Good enough for coarse RU vs EEA vs US vs TR; VPN/Tor misclassifies | Free tier / no paid GeoIP product | **Needs owner approval** before coding |
| Paid GeoIP SDK/DB | Higher | Higher | Paid | **Forbidden** without approval |
| Google UMP geography only | Google sees request | Industry-standard for Play+AdMob ecosystems | Free SDK; dependency + AdMob id friction | **Needs owner approval** |
| Language / timezone / SIM | Bad | Not jurisdiction | None | **Rejected** (existing policy) |

## Practical options (decision table)

| ID | Strategy | Legal fit | Tech complexity | Revenue (expected) | Recurring cost | Residual risk |
|----|----------|-----------|-----------------|--------------------|----------------|---------------|
| **A** | Keep Play UNKNOWN → consent before **any** ads (Phase 6.1 Option A) | Conservative | Low (done) | **Low** outside GDPR (opt-in friction) | None | Over-blocking |
| **B** | STANDARD ads-by-default on Play (RuStore-like notice) for everyone | Weak for EEA/UK/CH visitors | Low | **High** | None | Under-consent for GDPR users |
| **C** | Geography-gated: STANDARD outside GDPR; `CONSENT_REQUIRED` in EEA/UK/CH; keep refusal/withdrawal | Matches commercial goal + Yandex GDPR scope | Medium (needs approved country signal) | **High** in RU/TR/most; GDPR opt-in only where needed | None if free country endpoint | VPN mis-geo; counsel on TR/US/LGPD |
| **D** | C + try NPA serve after GDPR refuse | Unverified vs Yandex + ePrivacy | Medium–high | Partial GDPR recovery | None | **Do not ship** until verified |
| **E** | Buy certified CMP / UMP for TCF + geo | Strong if AdMob later | High | Neutral→better mediation | Possible CMP fees | Premature for Yandex-only |

## Recommendation (superseded by owner policy → Option F)

Owner-approved ForestMusic policy (`FORESTMUSIC_ADS_MONETIZATION_POLICY.md`) prioritizes **maximum lawful coverage** and forbids treating UNKNOWN as automatic full monetization shutdown.

**Preferred strategy: Option F** — see `YANDEX_ADS_IMPLEMENTATION_STRATEGY.md`:

| Layer | UNKNOWN / uncertain | Known EEA/UK/CH |
|-------|---------------------|-----------------|
| Availability | **On** after monetization notice | On; after refuse prefer NPA serve once QA-verified |
| Personalization | `setUserConsent(false)` until explicit grant (unknown ≠ consent free) | From durable consent choice |
| Geography SDK | Optional later (F3); **not** required to stop killing UNKNOWN ads | Explicit region or approved country signal |

Option **C** (geo-gated STANDARD) remains a **refinement** after F3, not a blocker for F1 availability/personalization split.  
Option **A** (consent before any ads worldwide) is **rejected** under the owner policy.  
Keep `optionalAdsEnabled=false` until F0 approval + F4 gates.

## OPPO VPN test status

| Exit | Status |
|------|--------|
| RU | **Done** — `188.134.88.66` → RU (SPb / ER-Telecom); no VPN active | `evidence/phase-6.2-vpn/ru-baseline-ip.txt` |
| DE / US / TR | **Blocked on owner** — connect existing VPN exits; follow `evidence/phase-6.2-vpn/OWNER_VPN_MATRIX.md` |

VPN alone will **not** change in-app consent mode today (by design). Matrix validates egress for a future country signal and for manual QA of demo fill variance.

## Restrictions honored

No Codex · no production ads · no paid GeoIP/CMP · no GPS · no weakening of refusal/withdrawal · no Phase 7.
