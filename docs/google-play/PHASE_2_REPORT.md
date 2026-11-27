# Phase 2 report — International privacy, consent, legal foundation

**Status:** PHASE 2 FOUNDATION COMPLETE — CMP DECISION / VALIDATION REQUIRED  
**Branch:** `feature/google-play-adaptation`  
**Baseline SHA:** `2b97173692b03493d4e0dace17c96b397846acbc`  
**Proposed first Play version (owner):** `1.1.0` / versionCode `4` — **not bumped in code this phase**

This phase delivers an engineering + documentation foundation. It is **not** a completed international compliance certification.

---

## Reference SHAs

| Repo | SHA |
|------|-----|
| bloodPressureDiaryRuStore | `8d74ef20ef42eec311570a2aa906c4d5b846e09d` |
| forestMusicDevTools | `ef960f5f092cb771482e6b2d39c85bf13a2abad0` |
| forestMusicDevTools PR #1 tip | `c149f716a35e3a1541f5f6bf6826b2581be1bf4f` |
| ForestMusicLanding | `9730cf497e8d872833ad5afb9e8e264f5bcc5fb7` |

Installed SDKs verified in `node_modules`: Yandex Mobile Ads **8.4.0** (`setUserConsent`, `setLocationConsent`); AppMetrica RN **4.2.0** (`activate`, `setLocationTracking`, `setDataSendingEnabled`).

Yandex GDPR docs reviewed: consent must be passed via `setUserConsent` every launch; TCF is a separate path.

---

## Consent implementation

- Durable AsyncStorage persistence with schema/policy versions + deny journal  
- Independent purposes: `ads`, `analytics`  
- Restore valid decisions on cold start (both stores) — **not** BP Play session-only  
- Fail closed on corrupt/untrusted storage  
- `ConsentModal` + Privacy settings (no ads on those surfaces)  
- CMP adapter interface; provider remains `first_party_gate`  
- Google Play **ads channel** stays `optionalAdsEnabled: false` until CMP/legal approval  

## Native initialization

| Control | Status |
|---------|--------|
| `AUTOMATIC_SDK_INITIALIZATION=false` | Plugin `withYandexAdsManualInit.js` |
| `APPMETRICA_EASY_INTEGRATION_ENABLED=false` | Same plugin |
| Location permissions stripped | `withBlockedPermissions.js` |
| `setLocationConsent(false)` | Every cold start |
| AppMetrica `locationTracking: false` | Activate + runtime |
| Pre-consent network packet proof | **PENDING** (not PASS) |

## SDK limitation (explicit)

Disabling AppMetrica does **not** eliminate all possible telemetry inside Yandex Mobile Ads. Ads denial stops load/show and sets `setUserConsent(false)`.

## CMP recommendation

See `CMP_EVALUATION.md`:

- **Primary:** Usercentrics App CMP (owner approval required before paid signup)  
- **Fallback:** ForestMusic first-party gate (current) — **not** a certified CMP  

## Owner decisions still required

1. Approve paid CMP (Usercentrics) or stay on first-party fallback for Yandex-only Play.  
2. Confirm counsel comfort for EEA/UK/CH with first-party UI if CMP deferred.  
3. Authorize Landing privacy publication when drafts finalize.  
4. Confirm first Play binary `1.1.0 (4)`.  
5. Approve enabling GP ads channel after CMP/units/runtime QA.  

## Remaining blockers

- CMP decision + any paid registration  
- Runtime/native pre-consent network verification on device  
- Published EN/RU policies on forest-music.ru  
- Real Google Play ad unit IDs  
- Closed testing / Play Console declarations  
