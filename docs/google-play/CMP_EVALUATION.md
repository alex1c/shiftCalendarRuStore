# CMP evaluation — ForestMusic Shift Calendar

**Product:** Shift Calendar (`com.calculatorplatform.shiftcalendar`)  
**Stack:** Expo SDK 57 / React Native `0.86.3`, Yandex Mobile Ads `8.4.0`, AppMetrica `4.2`, **no AdMob today**  
**Developer:** Russia-based (ForestMusic portfolio)  
**Portfolio intent:** 15–30 apps sharing one consent architecture  
**Document status:** Evaluation only — **not** a purchase authorization  
**Date:** 2026-11-27

---

## Owner gate (mandatory)

**Paid CMP registration, trials that require a credit card for continued use, Enterprise sales contracts, or AdMob enrollment for UMP messaging must not happen without explicit owner approval.**

This document is decision support for Phase 2+ consent. Implementation and vendor signup remain owner-controlled.

---

## Context and non-negotiable Yandex rules

Primary monetization is **Yandex Mobile Ads**, not Google Mobile Ads. Yandex documents two related but **separate** consent mechanisms:

### 1) `setUserConsent` (required GDPR path)

Official Yandex Mobile Ads GDPR docs (Android / iOS / React Native) state:

- Consent for processing personal data **must be passed to the SDK on every app launch**.
- After the app collects a boolean consent decision, call `MobileAds.setUserConsent(true|false)` (React Native) / equivalent native APIs.
- Data from users in GDPR-covered regions is processed only with that consent.

References:

- [GDPR — Android SDK 8](https://ads.yandex.com/helpcenter/en/dev/android/gdpr)
- [GDPR — React Native SDK 8](https://ads.yandex.com/helpcenter/en/dev/react-native/gdpr)

**Implication for every candidate:** even if a CMP writes IAB TCF keys, ForestMusic must still implement an explicit bridge that derives a boolean and calls `setUserConsent` on **every cold start** before ad requests. Do **not** assume “TCF alone” replaces this API.

### 2) IAB TCF v2.0 (optional, separate)

If a **certified** IAB TCF CMP is used, Yandex Mobile Ads can **automatically read** standard in-app keys from `SharedPreferences` (Android) / `UserDefaults` (iOS), including:

| Key | Role |
|-----|------|
| `IABTCF_TCString` | Encoded TC string |
| `IABTCF_gdprApplies` | 0 / 1 / unset |
| `IABTCF_CmpSdkID` | Certified CMP ID |
| `IABTCF_PurposeConsents` | Purpose bitstring |
| `IABTCF_VendorConsents` | Vendor bitstring |
| `IABTCF_AddtlConsent` | Google Additional Consent (AC) string |

Yandex requires these values **before** ad requests and explicitly says to use **certified** CMPs for this path.

Reference: [TCF v2.0 Consent — Android SDK 8](https://ads.yandex.com/helpcenter/en/dev/android/tcf-2-0)

**Implication:** TCF support is valuable for future Google demand / mediation and for vendors that read IAB keys, but it does **not** remove the `setUserConsent` every-launch duty documented above.

### AppMetrica

Optional analytics remains a **separate purpose** from ads. Any CMP / first-party gate must keep AppMetrica behind its own grant/deny and must not treat ad consent as analytics consent (mirrors BP Diary purpose model).

### Google demand (future)

Google requires a **Google-certified** CMP integrated with IAB TCF when serving **personalized** ads via AdMob / Ad Manager / AdSense to users in the **EEA, UK, and Switzerland**. That rule is **not** automatically satisfied by a first-party Yandex dialog. Shift Calendar has **no AdMob today**; candidates are scored for mediation readiness without assuming AdMob is live.

---

## Evaluation matrix summary

| Candidate | RN / Expo fit | IAB TCF + Google-certified | Yandex `setUserConsent` | Yandex TCF keys | AdMob-ready | 15–30 apps cost | Russia-ops risk | Verdict |
|-----------|---------------|----------------------------|-------------------------|-----------------|-------------|-----------------|-----------------|---------|
| Google UMP | Good (native module / Expo install path) | Yes (CMP ID **300**) | **Not proven by Google docs**; must bridge manually | Likely writes IAB keys when EU message completes — **still ≠ Yandex GDPR proof** | Strong | Free SDK; needs AdMob apps × N | AdMob account + Play/ads policy | Weak as **primary** without AdMob |
| Usercentrics | Official RN SDK | Yes (CMP ID **5**, Google list web/app/CTV) | Manual bridge required | Yes — writes standard IAB prefs | Strong | App CMP from **€49/mo**, **unlimited apps** (≤500K DAU) | Card billing / sanctions screening | **Primary** |
| consentmanager | RN bridge (v3 / new-arch) | Yes (CMP ID **31**) | Manual bridge required | Yes (IAB TCF) | Strong | **inApp SDK = Enterprise only** (custom) | Sales + contract | Strong but costly fallback |
| Didomi | Official RN SDK (+ Expo config-plugin dep) | Yes (CMP ID **7**) | Manual bridge required | Yes (console/TCF config) | Strong | Custom **MUV** quote | Enterprise sales | Overkill / opaque price |
| Termly | **No mobile CMP SDK** | Web-oriented (listed elsewhere for web) | N/A in-app | N/A in-app | Web only | Per-site web pricing | N/A for apps | **Reject for apps** |
| ForestMusic first-party (BP Diary) | Perfect (already Expo/RN) | **No — not a certified CMP** | **Yes — proven pattern** | **No** | Blocks Google demand by design | ~€0 vendor | Low | **Fallback** (Yandex-only) |

---

## 1. Google UMP (User Messaging Platform)

### Native Android / React Native

- Native Android SDK: `com.google.android.ump:user-messaging-platform` (current docs cite 4.x).
- React Native: commonly via `react-native-google-mobile-ads` `AdsConsent` helper, or community Expo module `google-ump-react-native`.
- Requires `ca-app-pub-…` **AdMob Application ID** in `AndroidManifest` / iOS plist. Messages are authored in **AdMob Privacy & messaging**.

### Expo prebuild

- Compatible with **dev client / prebuild** (not Expo Go for production ads/consent natives).
- Expect config plugin / manifest metadata for AdMob app ID and ProGuard keep rules for consent internals.
- Adds Google Play services consent stack into the binary even if Yandex remains the only ad network.

### IAB TCF support and certification

- Google LLC CMP is on Google’s certified CMP list (**TCF CMP ID 300**, platforms: web and app).
- UMP can present a GDPR IAB TCF v2 European regulations message and persist IAB storage keys used by Google’s stack.
- Google’s own mediation docs show reading `IABTCF_*` from default `SharedPreferences` after consent.

### Compatibility with Yandex SDK (`setUserConsent` / TCF)

| Mechanism | Evidence-based status |
|-----------|------------------------|
| TCF SharedPreferences | UMP is known to write `IABTCF_*` keys; Yandex **can** auto-read those keys **if** present before ad requests. This is **indirect** compatibility, not a Yandex–UMP joint certification. |
| `setUserConsent` every launch | **Not documented by Yandex or Google as automatic.** ForestMusic would still need a first-party bridge: map UMP/TCF purpose/vendor outcome → `MobileAds.setUserConsent(bool)` on every launch. |
| “UMP satisfies Yandex GDPR” | **Do not claim.** Yandex’s mandatory GDPR quick guide is the boolean `setUserConsent` path; TCF is documented separately. |

### Google demand / AdMob mediation

- Best-in-class for AdMob / Google mediation once AdMob is enrolled.
- Poor fit as the **only** CMP while monetization is Yandex-only: you still create AdMob apps, IDs, and Privacy & messaging for every package.

### GDPR / UK / Swiss / US

- Strong for EEA / UK / CH via European regulations (+ regulated US state debug geography in recent UMP versions).
- US state / GPP messaging available through AdMob Privacy & messaging types (separate from EU TCF message).
- Geo targeting of messages is Google-console-driven.

### Languages

- Multi-language European regulations messages configured per app in AdMob (default + additional languages). Coverage depends on console setup per app, not an unlimited built-in pack.

### Persistent consent and revocation

- Consent persisted by UMP; `requestConsentInfoUpdate` on every launch; privacy options form for revocation when required.
- Aligns with “ask/update every launch” operationally, but still needs Yandex boolean re-apply.

### Pricing for 15–30 apps

- UMP SDK: no CMP SaaS fee.
- Operational cost: AdMob account maintenance, **one AdMob app + message config per package**, policy risk if AdMob is unused shell.
- Not “free” in portfolio ops time.

### Availability for Russia-based developer

- Requires Google AdMob / Google account access. Russia-based publishers often face **account verification, payment profile, and policy** friction. Treat as **elevated ops risk**, not automatic blocker.

### Required backend / account

- AdMob account; Privacy & messaging; Application IDs embedded in each app.
- Network dependency on Google fundingchoices / messaging endpoints at consent time.

### Additional SDK deps / permissions

- UMP (+ typically GMS). May pull Google Mobile Ads artifacts depending on RN wrapper chosen.
- No special dangerous Android permissions by itself; increases Google binary surface and Data Safety disclosures.

### Operational risks

- Couples consent UX to AdMob while ads are Yandex — confusing architecture and review story.
- False confidence: “Google-certified” ≠ “Yandex `setUserConsent` done.”
- Portfolio: N AdMob apps to mirror 15–30 packages.

---

## 2. Usercentrics

### Native Android / React Native

- Official `@usercentrics/react-native-sdk` wrapping native Apps SDK.
- Stated RN requirement historically ≥ 0.65; current GitHub notes newer RN/Fabric baselines — **verify exact SDK release against RN 0.86 before integration** (spike under owner approval).

### Expo prebuild

- Autolinking native module; **no first-party Expo config plugin required** for basic install (confirm in spike).
- Needs custom dev client / prebuild; not Expo Go.
- Offline caching documented (config cached; sync when online).

### IAB TCF support and certification

- IAB TCF (docs: TCF 2.x / v2.4 on App CMP plans).
- Google-certified CMP list: **UserCentrics CMP, TCF ID 5, platforms web / app / CTV**.
- Writes IAB keys to `SharedPreferences` / `NSUserDefaults`; RN helper `Usercentrics.getTCFString()`.

### Compatibility with Yandex SDK (`setUserConsent` / TCF)

| Mechanism | Status |
|-----------|--------|
| TCF keys | Compatible with Yandex auto-read **when** CMP finishes before ad requests and Yandex vendor/purposes are configured correctly in the CMP. |
| `setUserConsent` | **Still required** every launch via ForestMusic bridge (derive boolean from Usercentrics consents / TCF purposes). |
| Evidence gap | No Yandex doc naming Usercentrics specifically — compatibility is via **standard IAB keys + explicit boolean API**, not a joint badge. |

### Google demand / AdMob mediation

- Suitable Google-certified CMP if AdMob / mediation is added later.
- Additional Consent / non-IAB services supported in Usercentrics model.

### GDPR / UK / Swiss / US

- App CMP plans list GDPR, LGPD, POPIA, CCPA/CPRA and several US state frameworks.
- UK GDPR / Swiss FADP typically handled under EU-style GDPR configurations — confirm notice templates with counsel.
- Rulesets / geo configuration via dashboard (`SettingsID` / `RulesetID`).

### Languages

- Dashboard language settings + visible languages; device-language selection hierarchy with stored language after first init.
- Suitable for ForestMusic locale expansion (RU/EN + EU languages) if translations are maintained in console.

### Persistent consent and revocation

- Collect / update APIs; banner + second-layer preferences; cross-device sharing on higher tiers.
- Must wire in-app “Privacy settings” entry to re-open CMP UI.
- Re-apply Yandex + AppMetrica gates after every change.

### Pricing for 15–30 apps

- Published **App CMP** list price: from **€49 / month** for up to **500K DAU**, **unlimited apps and configurations**, all App SDKs, Consent or Pay included on App plans.
- Portfolio of 15–30 apps is the **main economic advantage** vs per-site Enterprise CMPs.
- Prices excl. VAT; card billing; 14-day trial common on web plans — **do not start paid/trial conversion without owner approval**.

### Availability for Russia-based developer

- Self-serve signup exists; payment is **credit-card centric**.
- No public “Russia blocked” statement found in App CMP marketing docs; **sanctions / payment-processor / KYC screening can still fail**. Treat account creation as an owner-approved experiment, not a guaranteed entitlement.

### Required backend / account

- Usercentrics account + App CMP configuration (`SettingsID` / ruleset).
- Network fetch of CMP configuration (cached thereafter).

### Additional SDK deps / permissions

- Usercentrics native SDK size on Android/iOS; INTERNET.
- Dashboard-configured vendors/services must match real SDKs (Yandex Ads, AppMetrica) — misconfiguration is the main compliance risk.

### Operational risks

- RN 0.86 / New Architecture compatibility must be spike-tested.
- Configuration drift across 15–30 package names if App-IDs are wrong in console.
- Still need durable first-party purpose mapping for AppMetrica vs ads.

---

## 3. consentmanager (consentmanager.net / iubenda)

### Native Android / React Native

- Native Android/iOS SDKs; React Native bridges: `cm-sdk-react-native-v3` (old arch) and `cm-sdk-react-native-v3-new-arch`.
- Bridge is explicitly a starting point; vendors encourage forks for edge cases.
- Consent UI via configured WebView layer; **requires reliable network** or consent determination can time out.

### Expo prebuild

- Possible via RN native module + prebuild; expect manual config for new architecture (RN 0.86 default Fabric).
- No first-class Expo Go path.

### IAB TCF support and certification

- Registered IAB CMP ID **31**.
- Google-certified for **web, app, and CTV**.
- TCF available on Essential+ for web; **in-app SDK only on Enterprise** per public feature matrix.

### Compatibility with Yandex SDK (`setUserConsent` / TCF)

- TCF / GPP signals intended for ad SDKs reading standard storage — aligns with Yandex TCF reader.
- `setUserConsent` still a ForestMusic every-launch bridge.
- Same evidence rule: standard keys ≠ documented Yandex waiver of `setUserConsent`.

### Google demand / AdMob mediation

- Strong certified option for future Google personalized ads in EEA/UK/CH.

### GDPR / UK / Swiss / US

- GDPR/ePrivacy on all plans; CCPA/CPRA and many extra jurisdictions (including a listed **RPDL / Russia** row) on **Enterprise**.
- GPP / US National & states supported in product marketing.

### Languages

- Multi-language CMP configurations via dashboard (enterprise mobile setups typically full i18n) — confirm contracted language pack.

### Persistent consent and revocation

- Server-backed CMP with local persistence; settings page re-open APIs in RN bridge (`checkAndOpen`, settings mode).
- Offline: documented failure mode if server unreachable and retry fails — **ads must fail closed**.

### Pricing for 15–30 apps

- Starter €23/mo (1 site, **no** in-app SDK); Essential €59/mo (3 sites, **no** in-app SDK).
- **Mobile SDK ⇒ Enterprise, custom 12-month contract**, max apps “individually” negotiated.
- For 15–30 apps this is likely **far above** Usercentrics App CMP list pricing unless a special portfolio deal is negotiated.

### Availability for Russia-based developer

- EU vendor; Enterprise sales process. Payment/contract feasibility for a Russia-based individual/studio must be confirmed with sales — **owner approval required before outreach that implies purchase intent**.

### Required backend / account

- consentmanager CMP Code-ID / URL config; Enterprise account.
- Dependency on consentmanager delivery endpoints.

### Additional SDK deps / permissions

- Native SDK + WebView; INTERNET; possible ATT hooks on iOS.
- Larger operational surface than a minimal first-party dialog.

### Operational risks

- Plan gating: easy to evaluate web CMP and discover too late that **apps need Enterprise**.
- RN bridge fragility / architecture split.
- Network-hard dependency at first consent.

---

## 4. Didomi

### Native Android / React Native

- Official `@didomi/react-native` wrapping native SDKs.
- npm package depends on `@expo/config-plugins` (Expo-aware packaging), still requires native build.

### Expo prebuild

- Reasonable fit: config-plugin dependency suggests Expo workflows are considered.
- Still needs prebuild/dev client; local `didomi_config.json` placement in native folders if used.

### IAB TCF support and certification

- IAB CMP ID **7**; Google-certified web/app/CTV.
- **Critical:** local `didomi_config.json` **disables TCF** and multi-regulation — TCF requires **Didomi Console** remote configuration.

### Compatibility with Yandex SDK (`setUserConsent` / TCF)

- Console/TCF mode can populate standard in-app TCF storage for Yandex auto-read.
- `setUserConsent` bridge still mandatory every launch.
- Do not ship local-only config if TCF is a goal.

### Google demand / AdMob mediation

- Strong enterprise CMP for Google personalized demand when configured correctly.

### GDPR / UK / Swiss / US

- Multi-regulation CMP; GPP US sections documented in third-party summaries; notice geo configured in console.
- MUV billing counts sessions even outside regulated regions unless init is gated — important for worldwide Play.

### Languages

- Console-driven notice translations; suitable for multi-locale apps when configured.

### Persistent consent and revocation

- Full preference center; remote config refresh (~60 minutes cache noted in docs); re-collection APIs.
- Must expose in-app manage-consent entry points on all launch surfaces (`setupUI` guidance).

### Pricing for 15–30 apps

- **No public CMP price list**; sold on **Monthly Unique Visitors (MUV)** with unlimited domains/apps narrative.
- Enterprise quote + likely annual contract. For a 15–30 app portfolio, MUV aggregation can become expensive even at modest per-app DAU.
- **Owner approval required** before any sales call that creates commercial expectation.

### Availability for Russia-based developer

- French enterprise vendor (Didomi SAS). Contracting/payment with Russia-based developer is **uncertain** until sales confirms — escalate to owner.

### Required backend / account

- Didomi Console, API key, notice ID.
- Remote config hosting (local file disables TCF).

### Additional SDK deps / permissions

- Native Didomi SDK; INTERNET; iOS Swift bridging header may be required.
- Analytics sampling inside Didomi (mobile MUV sampling noted at 10%) — disclose in privacy materials if relevant.

### Operational risks

- Opaque pricing vs ForestMusic early portfolio stage.
- Easy misconfiguration (local JSON ⇒ no TCF).
- Heavier vendor process than Usercentrics App CMP list pricing.

---

## 5. Termly

### Native Android / React Native

- **No documented native Android / iOS / React Native CMP SDK.**
- Product center is **website** cookie banner + script embed + policy generators.
- Mobile mentions in marketing refer mainly to **privacy policy** generation for app stores, not in-app TCF CMP runtime.

### Expo prebuild

- Not applicable for in-app CMP (unless WebView-wrapping a web CMP — **not recommended** for Play ads consent; fragile, poor TCF in-app storage guarantees).

### IAB TCF support and certification

- Termly appears on some Google certified CMP discussions for **web**.
- Irrelevant if there is no supported in-app SDK writing `IABTCF_*` for Yandex/AdMob app SDKs.

### Compatibility with Yandex SDK (`setUserConsent` / TCF)

- **No viable supported path** for Shift Calendar’s native Yandex stack.

### Google demand / AdMob mediation

- Not a workable app CMP substitute for Google’s app personalized-ads CMP requirement.

### GDPR / UK / Swiss / US

- Web CMP regional features exist on paid web plans — does not translate to app runtime.

### Languages

- Web banner languages on higher plans — N/A for app SDK.

### Persistent consent and revocation

- Web consent logs — N/A for app SDK storage keys.

### Pricing for 15–30 apps

- Web/site oriented; would not solve 15–30 **apps**.

### Availability for Russia-based developer

- Irrelevant given missing mobile SDK.

### Required backend / account

- Termly website account — insufficient.

### Additional SDK deps / permissions

- None useful for this project.

### Operational risks

- Selecting Termly would delay Play internationalization with a dead-end vendor choice.

**Verdict: eliminate for Shift Calendar / ForestMusic app portfolio CMP.**

---

## 6. Existing ForestMusic first-party consent module  
### (from `bloodPressureDiaryRuStore` privacy — reference SHA `8d74ef20…`)

**This is a first-party purpose gate. It is not an IAB-registered CMP and not a Google-certified CMP.**

### What exists (evidence from BP Diary)

| Module | Role |
|--------|------|
| `consent-policy.ts` | Store-specific rules; Play vs RuStore; marks `isFirstPartyGateOnly` |
| `consent-persistence.ts` | Durable purpose file + deny journal |
| `session-consent.ts` | Play 1.1.1 session-only SDK enablement (temporary model) |
| `sdk-consent-bridge.ts` | Calls `MobileAds.setUserConsent(enabled)` when ads purpose decided |
| `cmp-adapter.ts` | Explicit adapter: provider `first_party_gate`; **blocks Google demand until certified CMP** |
| `consent-regions.ts` | Jurisdiction matrix; documents Yandex vs Google CMP needs |
| `consent-modal.tsx` / context | UX for analytics + ads purposes |

BP Diary `INTERNATIONAL_CONSENT.md` states Google-certified CMP / AdMob / US Do Not Sell are **not** in that release, and owner legal comfort with first-party Yandex UI for EEA/UK remains an open decision.

### Native Android / React Native

- Pure Expo/React Native TypeScript + thin Yandex RN API — **best stack match**.

### Expo prebuild

- Already integrated in a sister Expo app; pairs with Yandex auto-init disable plugins / manifest metadata pattern.
- No third-party CMP native binary.

### IAB TCF support and certification

- **None.**
- `cmp-adapter.ts` forbids treating a loose TC string as consent.
- **Do not describe this module as a certified CMP** in Play listings, Data Safety narratives, or mediation checklists.

### Compatibility with Yandex SDK (`setUserConsent` / TCF)

| Mechanism | Status |
|-----------|--------|
| `setUserConsent` | **Direct match** to Yandex GDPR quick guide; bridge already written. Must still invoke **every launch** (including after durable restore). |
| TCF SharedPreferences | **Not implemented.** Yandex TCF auto-read path unused. |

For Yandex-only serving, this can be **technically sufficient** for the documented boolean GDPR API — subject to legal review of UX/copy (not a CMP certification claim).

### Google demand / AdMob mediation

- **Explicitly blocked** until a certified CMP integration flag is wired (`blocksGoogleDemandUntilCmp: true`).
- Correct posture for current Shift Calendar (no AdMob).

### GDPR / UK / Swiss / US

- Implements a conservative first-party SDK gate; region matrix encodes intent only (no live geo-IP CMP).
- US “sale/share” / GPP strings: **not** provided by this module today.
- UK/CH/EEA: legal adequacy of a custom dialog vs TCF for **Yandex-only** is an **owner/counsel** question; for **Google ads** it is insufficient.

### Languages

- App-owned strings (BP Diary ships RU/EN/ES/DE priority in region docs). Full control; full maintenance cost across 15–30 apps.

### Persistent consent and revocation

- RuStore path: durable restore supported.
- Play path in BP Diary 1.1.1: **session-only** enablement (disk preferences do not auto-enable SDKs) — Shift Calendar Phase 1 already notes **do not default to session-only** as the final Play model.
- Reject path includes deny journal / immediate gate flip patterns — strong engineering baseline.

### Pricing for 15–30 apps

- No CMP SaaS fee.
- Engineering + legal maintenance cost scales with portfolio (copy, locales, store policy changes).

### Availability for Russia-based developer

- Fully available; no foreign CMP billing dependency.

### Required backend / account

- None for CMP. Still need privacy policy hosting (ForestMusic Landing) and store Data Safety honesty.

### Additional SDK deps / permissions

- None beyond existing Yandex / AppMetrica / storage.

### Operational risks

- **Not certified** — cannot unlock Google personalized demand in EEA/UK/CH.
- Regulatory/UX risk if treated as “full GDPR CMP” without counsel.
- Portfolio drift if each app forks the module differently — needs a shared package/playbook.
- No AC string / GVL vendor maintenance.

---

## Recommendation

### Primary: **Usercentrics App CMP**

**Why this is the primary for ForestMusic Shift Calendar + 15–30 app portfolio:**

1. **Google-certified** IAB CMP (ID 5) with **app** certification — future AdMob/mediation path without re-platforming.
2. Writes standard **`IABTCF_*`** storage Yandex can auto-read (TCF path), while ForestMusic still implements the mandatory **`setUserConsent` every launch** bridge.
3. Official **React Native** SDK aligned with Expo prebuild/dev client.
4. Published App CMP economics: **unlimited apps** under DAU tiers (list from **€49/mo** ≤500K DAU) — uniquely aligned with a 15–30 app studio.
5. Multi-regulation / language dashboard vs maintaining 30 bespoke legal UIs.

**Primary integration sketch (after owner approval only):**

1. Owner approves Usercentrics account + App CMP plan.
2. Spike `@usercentrics/react-native-sdk` on RN 0.86 / Expo 57 prebuild.
3. Configure Yandex Mobile Ads + AppMetrica as services/vendors; enable TCF in console.
4. On every launch: wait for CMP ready → apply purpose gates → `MobileAds.setUserConsent(...)` → only then init/request ads.
5. Keep `cmp-adapter` boundary: Google demand remains off until certified CMP flag is verified in QA.
6. Do **not** remove first-party deny-to-disable SDK behavior.

### Fallback: **ForestMusic first-party consent module** (BP Diary privacy lineage)

**Why this is the fallback:**

1. Already proven against **Yandex `setUserConsent`** and AppMetrica purpose separation in a sister Expo app.
2. Zero foreign CMP billing — lowest Russia-ops friction.
3. Correctly **refuses** to claim Google CMP certification and blocks Google demand until a real CMP lands.
4. Can ship Google Play **Yandex-only** monetization with durable consent (prefer RuStore-style restore; **avoid** keeping Play on permanent session-only gates).

**Fallback constraints (must remain visible in release docs):**

- **Not a certified CMP.**
- No IAB TCF / GPP.
- Not sufficient for personalized **Google** ads in EEA/UK/CH.
- Legal copy/UX still needs owner (and optionally counsel) acceptance for EEA/UK/CH testers.

### If primary vendor fails commercial/access checks

Before buying a second paid CMP, re-evaluate under **owner approval**:

1. **consentmanager Enterprise** — certified app CMP, but expect custom pricing for 15–30 apps.
2. **Google UMP** — only if AdMob is intentionally enrolled; still requires Yandex `setUserConsent` bridge; does **not** by itself prove Yandex GDPR compliance.

**Didomi** remains optional enterprise later (opaque MUV pricing). **Termly** remains rejected for apps.

---

## Decision checklist for owner

- [ ] Approve **primary = Usercentrics** or reject and stay on first-party fallback.
- [ ] Explicitly authorize any **paid** CMP signup / trial conversion / Enterprise sales thread.
- [ ] Confirm Play consent durability model (restore grants on cold start vs BP session-only).
- [ ] Confirm whether Google demand / AdMob mediation is in-scope within 12 months (drives certified CMP urgency).
- [ ] Require QA proof: every cold start calls `setUserConsent` **before** first Yandex ad request; if TCF enabled, `IABTCF_*` keys present before ad request.
- [ ] Keep Data Safety / privacy policy text aligned with actual CMP (never claim “IAB certified CMP” for first-party module).

---

## Sources (non-exhaustive)

- Yandex Mobile Ads GDPR (Android / React Native) and TCF v2.0 Android docs — ads.yandex.com helpcenter  
- Google AdMob / Ad Manager certified CMP requirements and UMP setup docs  
- Usercentrics Apps SDK docs + App CMP pricing page  
- consentmanager feature matrix / React Native integration docs  
- Didomi React Native setup + offers/MUV docs  
- Termly CMP / API docs (web-centric)  
- In-repo reference: `bloodPressureDiaryRuStore` `src/privacy/*` and `docs/google-play/INTERNATIONAL_CONSENT.md`

---

*End of evaluation. No vendor registration is authorized by this document.*
