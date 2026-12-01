# Option F — F4 final advertising activation preparation

**Verdict:** Cabinet **PASS** · production config **prepared** · Play channel **still OFF** pending owner flip  
**Baseline:** `6e3ea8836b2637346f24ee890d243ab9df1b5f59`  
**Date:** 2026-12-01  
**Codex / new APK / VPN / AAB / Play upload:** not used  

Companion: `F4_PRODUCTION_ADS_ACTIVATION.md`

## 1. Cabinet verification (owner) — PASS

| Unit | Format (owner) | Strategy (owner) | Code map |
|------|----------------|------------------|----------|
| `R-M-20020358-7` | banner | Maximum Revenue CPM | Calendar sticky |
| `R-M-20020358-8` | banner | Maximum Revenue CPM | Today sticky |
| `R-M-20020358-9` | banner | Maximum Revenue CPM | Statistics sticky |
| `R-M-20020358-10` | banner | Maximum Revenue CPM | Other eligible sticky |
| `R-M-20020358-11` | interstitial | Maximum Revenue CPM | Share-return |
| `R-M-20020358-12` | interstitial | Maximum Revenue CPM | Cold-launch threshold |

**Gate status:** **PASS** (owner-confirmed active units + formats).  
This phase does **not** invent cabinet state; it records the owner confirmation.

## 2. Intended production surface (already implemented)

| Requirement | Status in code |
|-------------|----------------|
| Small bottom sticky banners on eligible screens | Yes — `GOOGLE_PLAY_ADS_POLICY_NOTES.bannerStyle` + placement map |
| Interstitial after schedule sharing | Yes — `schedule_share_return` |
| Interstitial every 10–15 meaningful cold launches | Yes — `LAUNCH_THRESHOLD_MIN/MAX` 10–15 |
| Existing cooldowns | Yes — 120s global; max 3 / session |
| Protected flows | Yes — splash, consent, onboarding, learning, privacy, critical |
| RuStore advertising | Preserved (`optionalAdsEnabled=true`, units `-1…-6`) |
| Availability ≠ personalization | Option F + F4 refuse path |
| No universal ads kill-switch on STANDARD/UNKNOWN | Yes |
| No fabricated consent | `setUserConsent` from durable purposes / defaults only |
| No F3 / paid CMP / extra networks | Yes |

**Play channel:** `STORE_CONFIGS.googleplay.optionalAdsEnabled === false` until explicit owner approval.

## 3. Official Yandex `setUserConsent(false)` (confirmed vs assumption)

Sources rechecked 2026-12-01: [GDPR Android](https://ads.yandex.com/helpcenter/en/dev/android/gdpr), [SDK FAQ](https://ads.yandex.com/helpcenter/en/support/faq/sdk-integration), prior `YANDEX_CONSENT_BEHAVIOR.md`.

| Claim | Class |
|-------|-------|
| Pass consent boolean **every launch** before/with init | **Confirmed** (docs) |
| GDPR-country personal data processed only **with** consent | **Confirmed** (docs wording) |
| Sample Accept → `true`, Decline → `false`, then continue SDK use | **Confirmed** (sample pattern) |
| `false` = contractual “NPA mode” with fill SLA | **Assumption / not documented** |
| Demo `[DEMO AD]` fill under `false` (F2) | **Confirmed** (device QA) |
| Commercial fill under `false` on Max CPM units | **Not proven** |
| `false` alone = ePrivacy Art. 5(3) safe harbor | **Not established** (counsel optional) |

## 4. F4 policy wiring (this phase)

CONSENT_REQUIRED now defaults to **`serveAdsWhenPersonalizationDenied: true`** (post-F2), always pairing refuse with `setUserConsent(false)`.  
QA flag `EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE` remains available for embeds but is **not** required for the product path.  
**Does not** flip `optionalAdsEnabled`.

## 5. Minimum remaining privacy / network verification

| Item | Required for flip? | Notes |
|------|--------------------|-------|
| Live privacy URL | **Done** | `https://forest-music.ru/privacy/shiftcalendar/` |
| app-ads.txt Yandex DIRECT | **Done** | Shared ForestMusic file |
| Cabinet unit types | **Done (PASS)** | Owner |
| Console Ads = Yes + Data Safety for **monetized** AAB | **Yes — owner** | See updated owner answers |
| Packet capture / MITM | **No** for activation if Data Safety stays vendor-honest | Still NOT PASS; strengthens “no undeclared tx” claims only |
| Commercial NPA fill proof | **No** as hard eng blocker | Accept demo limitation or observe post-launch without fake clicks |
| Counsel on EEA refuse+serve | **Optional** | Not an engineering blocker |
| F3 geography | **No** | Deferred |

## 6. GO / NO-GO for production activation

### Recommendation: **CONDITIONAL GO** (owner flip only)

Engineering and cabinet gates for a monetized Play build are ready **except** the explicit channel flip + Console declarations for that binary.

### Genuine remaining blockers (only)

1. **Owner approval** to set `optionalAdsEnabled=true` for Google Play and update validators/tests.  
2. **Play Console** Ads = **Yes** + Data Safety / AAID aligned to the **monetized** AAB (not an ads-off draft).  
3. **Signed monetized AAB** build/verify after flip (out of this F4 prep phase — no AAB here).

### Not blockers for activation decision

- F3 country signal  
- Paid CMP  
- Full packet capture  
- Formal Checkpoint B / B-05 ceremony  
- Commercial NPA fill certification  
- Icon/feature graphic (listing blockers, not ads-SDK blockers)

## 7. Restrictions honored

No production ads enablement in this commit’s channel flag · no Codex · no APK · no VPN · no new features · no AAB · no Play upload.
