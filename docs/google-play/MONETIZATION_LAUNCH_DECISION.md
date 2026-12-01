# Monetization launch decision — Google Play (Phase 6.1)

**Verification date:** 2026-12-01  
**Baseline:** `87ad88e2202998a8cd4672be454528a6ba02fa3f`  
**Not legal advice.** Owner/counsel confirmations remain required before production ads go live.

## Product model (preserve)

| Surface | Policy |
|---------|--------|
| Banners | Sticky lower banners on applicable screens |
| Share interstitial | After safe share-return only |
| Launch interstitial | Every **10–15** meaningful cold launches (shared frequency + cooldown) |
| Protected | Splash, onboarding, consent, learning, privacy, critical flows |
| Kill switch | No universal voluntary “disable all ads” on STANDARD; refusal/withdrawal remain effective where consent is required |

## Demand stack (actual)

| Item | Status |
|------|--------|
| Serving SDK | `yandex-mobile-ads@8.7.0` → `com.yandex.android:mobileads:8.7.0` |
| App ID | `e0b1b59c-bed2-4f4f-a8e3-b14603f56a32` |
| Analytics | `@appmetrica/react-native-analytics` → AppMetrica **8.5.1** |
| Google AdMob **demand** | **Not integrated** (no `mobileads-mediation`, no `play-services-ads` ad unit serving) |
| `play-services-ads-identifier` | Present for AAID access only |
| AppMetrica `analytics-ad-revenue-admob-v23` | Revenue-reporting adapter artifact — **not** AdMob mediation fill |

## Google Play unit map (configured; channel still off)

| Placement | Unit |
|-----------|------|
| Calendar banner | `R-M-20020358-7` |
| Today banner | `R-M-20020358-8` |
| Statistics banner | `R-M-20020358-9` |
| Other banners | `R-M-20020358-10` |
| Share interstitial | `R-M-20020358-11` |
| Launch interstitial | `R-M-20020358-12` |

RuStore units `-1`…`-6` remain unchanged. Runtime gate: `STORE_CONFIGS.googleplay.optionalAdsEnabled === false`.

## CMP decision

| Question | Answer |
|----------|--------|
| Does publishing on Play alone require a Google-certified CMP? | **No.** Google’s certified-CMP / TCF rule applies to partners using **Google publisher products** (AdMob / Ad Manager / AdSense) for personalized ads in EEA/UK/CH ([AdMob CMP requirements](https://support.google.com/admob/answer/13554116?hl=en), [EU User Consent Policy help](https://www.google.com/about/company/user-consent-policy-help/), checked 2026-12-01). |
| Does Yandex-only demand need consent? | **Yes** for EEA/CH (and UK-aligned practice): pass `MobileAds.setUserConsent` every launch ([Yandex GDPR](https://ads.yandex.com/helpcenter/en/dev/android/gdpr), checked 2026-12-01). |
| Is the existing first-party consent gate sufficient for **current** Yandex-only config? | **Yes as the launch engineering choice** — durable ads + analytics purposes, withdrawal, policy link, `setUserConsent` / `setLocationConsent(false)`. |
| When would a paid/certified CMP become mandatory? | If Google AdMob / Google mediation demand is added for EEA/UK/CH personalized ads, or counsel requires TCF for other partners. **Do not purchase CMP now.** |
| Does NPA automatically remove consent needs? | **No.** NPA-while-serving under `setUserConsent(false)` is **not** a verified Yandex product guarantee (`YANDEX_CONSENT_BEHAVIOR.md`). |

## Regional strategy options

| Option | Legal fit | Complexity | Revenue | Cost | Risk |
|--------|-----------|------------|---------|------|------|
| **A. Play = UNKNOWN → CONSENT_REQUIRED; enable channel after policy publish** (recommended) | Matches fail-closed + Yandex consent API; no fake jurisdiction | Low (already implemented) | Ads after explicit grant worldwide on Play | None | Lower opt-in vs RuStore STANDARD |
| B. STANDARD on Play when “RU” | Needs reliable jurisdiction — language/SIM/timezone forbidden; GeoIP needs owner approval | Medium–high | Higher RU fill | GeoIP vendor if added | Misclassification / policy |
| C. Hard-disable ads outside RU on Play | Conservative | Low | Large revenue loss | None | Over-blocking |
| D. Buy Google-certified CMP now | Needed for AdMob personalized EEA/UK/CH; optional for Yandex-only | High | Neutral until AdMob | Paid CMP | Premature spend |
| E. Enable NPA-after-decline | Unverified SDK/contract | Medium | Uncertain fill | None | Non-compliant serving risk |

### Recommended launch configuration

1. Keep **Yandex-only** demand; keep **no AdMob serving**.
2. **Do not treat worldwide Play consent-before-ads as the final monetization design** — see `MONETIZATION_GEOGRAPHY_INVESTIGATION.md` (Option **C** preferred: STANDARD outside GDPR; `CONSENT_REQUIRED` only in EEA/UK/CH once a privacy-minimizing country signal is owner-approved).
3. Until that signal exists, keep fail-closed Play UNKNOWN → consent-required **serving** gates in code, and keep `optionalAdsEnabled=false` (no production ads yet).
4. Keep RuStore `STANDARD_AD_SUPPORTED` (monetization notice; no universal ads kill switch).
5. Landing privacy RU+EN **published** at `https://forest-music.ru/privacy/shiftcalendar/` (Phase 6.2).
6. Owner verifies Yandex cabinet block **types** for `-7`…`-12`, then flip `optionalAdsEnabled` only after geography decision + bounded network QA.
7. Defer paid CMP / paid GeoIP / UMP unless owner approves; do **not** enable NPA-after-refusal without written vendor+counsel confirmation.

## app-ads.txt

Live at `https://forest-music.ru/app-ads.txt` (checked 2026-12-01). Contains `yandex.com, 330008077, DIRECT` and `yango-ads.com, 330008077, DIRECT`. **Do not overwrite** the shared ForestMusic file; only append if Yandex cabinet requires new rows for this app.

## Owner actions before production ads

1. Confirm privacy policy publication on Landing.
2. Confirm cabinet creative types for GP units `-7`…`-12`.
3. Approve enabling `optionalAdsEnabled` for Google Play.
4. Confirm Data Safety / Ads / AAID Console answers against vendor guides for **8.7.0 / AppMetrica 8.5.x**.
5. Optional counsel: 152-FZ edge cases; US state “share”; LGPD basis beyond consent.
