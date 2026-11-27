# Phase 1 report — Multi-store architecture

**Status:** READY FOR REVIEW  
**Branch:** `feature/google-play-adaptation`  
**Baseline SHA:** `f1eb9aa4fa6b9f742ca2805dcb384f1d05962f5e`  
**Application ID:** `com.calculatorplatform.shiftcalendar` (unchanged)  
**Version:** `1.0.2` / versionCode `3` (unchanged this phase)

---

## 1. Reference repositories and SHAs

| Repository | SHA used | Artifacts reused |
|------------|----------|------------------|
| `alex1c/bloodPressureDiaryRuStore` | `8d74ef20ef42eec311570a2aa906c4d5b846e09d` | `app.config.ts` store resolution; `src/config/{store,active-store,release,ads}.ts` layering; `scripts/validate-release-config.cjs` pattern |
| `alex1c/forestMusicDevTools` | `ef960f5f092cb771482e6b2d39c85bf13a2abad0` (main) | `playbooks/GOOGLE_PLAY_PUBLICATION.md`, release checklists |
| `alex1c/forestMusicDevTools` PR `#1` | tip `c149f716a35e3a1541f5f6bf6826b2581be1bf4f` | `ADS_MONETIZATION_STRATEGY.md`, `INTERNATIONAL_PRIVACY_AND_CONSENT.md` (guidance only) |
| `alex1c/ForestMusicLanding` | `9730cf497e8d872833ad5afb9e8e264f5bcc5fb7` | Privacy center path model (`public/privacy/<app>/`); Hexonica as formatting baseline — **not** copied as legal text |

**Not copied:** BP Diary package/ad IDs, health backup flags, session-only Play consent as a final product decision, invented Play developer IDs, invented Yandex Play block IDs.

---

## 2. Architecture summary

```
APP_STORE (+ APP_VARIANT=production for release)
  → app.config.ts embeds extra.storeId / appVariant
  → src/config/active-store.ts (fail-closed when production / !__DEV__)
  → STORE_CONFIGS (URLs, privacy, optional SDK flags)
  → releaseConfig (About / PDF)
  → adsConfig façade (RuStore units preserved; Play disabled)
```

### RuStore (regression target)

- Ads + analytics remain enabled (current behavior).
- Production units `R-M-20020358-*` unchanged; sticky banners still map to `-3`.
- Listing URL + other-apps developer URL unchanged.
- Privacy: published GitHub Pages URL.

### Google Play (preparation only)

- Listing URL template with `id=com.calculatorplatform.shiftcalendar`, marked **`appUrlVerifiedLive: false`**.
- Privacy: planned `https://forest-music.ru/privacy/shiftcalendar/` (`privacyPolicyUrlStatus: 'planned'`).
- Logical placements `GP_BANNER_*` / `GP_INTERSTITIAL_*` declared; production unit values **`null`**.
- `optionalAdsEnabled` / `optionalAnalyticsEnabled` = **false** until consent phase.
- Future interstitial policy notes documented in `src/config/ads.ts` (not implemented).

---

## 3. Signing / versionCode proposal (not enrolled)

### versionCode (global)

Same `applicationId` on both stores ⇒ **one monotonic versionCode sequence**.

| Channel | Current | Next suggested upload |
|---------|---------|------------------------|
| RuStore | 3 (`1.0.2`) | ≥ 4 when shipping next RuStore binary |
| Google Play first | — | Use next free code (≥ 4); never reuse a lower code than RuStore has already shipped |

Do **not** maintain separate versionCode counters per store for the same package id.

### Signing / Play App Signing

- Continue using the **existing RuStore upload keystore** (`SHIFT_CALENDAR_SIGNING_PROPERTIES`) as the Google Play **upload key** candidate.
- Play App Signing (Google-held app signing key) is a Console enrollment step — **not performed in Phase 1**.
- Do not generate a new keystore; do not commit secrets; do not print key material.
- Before enrollment: export upload-key certificate fingerprint and record it in the Play release report (later phase).

---

## 4. Policy eligibility

**Provisional.** ForestMusic DevTools requires an explicit personal-vs-org Play account / policy gate before first Play upload. This phase does **not** assert eligibility.

---

## 5. Out of scope (confirmed not done)

- CMP / durable consent UI
- Native auto-init disable plugins for Yandex/AppMetrica (Play path still JS-gated only)
- Full localization
- Publishing privacy pages to Landing
- Production AAB build
- Dependency upgrades / AsyncStorage→SQLite migration
- New interstitial behavior (share / cold-launch)

---

## 6. Owner decisions required

1. Confirm Play App Signing upload-key = existing RuStore keystore.  
2. Confirm first Play `versionCode` (recommend 4+).  
3. Approve durable consent model (do **not** default to BP session-only gate).  
4. Create real Google Play Yandex cabinet units before enabling ads.  
5. Publish + verify Landing privacy at `forest-music.ru/privacy/shiftcalendar/`.  
6. Confirm developer account eligibility for Google Play.

---

## 7. Next phases (suggested)

1. **Consent / privacy** — durable purposes, SDK init gates, Data Safety, Landing publish.  
2. **i18n core** — at least EN + locale-aware formatters.  
3. **Play packaging** — closed testing, 16 KB proof, signed AAB, listing.  
4. **Ads enablement** — real Play units + policy QA from DevTools PR `#1`.
