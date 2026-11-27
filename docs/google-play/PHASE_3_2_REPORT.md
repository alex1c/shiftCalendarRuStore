# Phase 3.2 — Revenue-first regional advertising policy

**Status:** REVENUE-FIRST REGIONAL ADVERTISING POLICY — VALIDATED MODES IMPLEMENTED  
**Branch:** `feature/google-play-adaptation`  
**Baseline:** `1857f0a9ba6d2617bc839cb2974b03c1a755de37`  
**Google Play production ads:** still **disabled**  
**Merge to main:** not performed

## Summary

Advertising is treated as the primary revenue layer for free ForestMusic apps. The universal “optional ads opt-in” was replaced with a reusable **regional policy engine**. Only **verified** modes change runtime gates:

- RuStore → `STANDARD_AD_SUPPORTED` (monetization notice; no disable-all-ads toggle)
- Google Play without region → `UNKNOWN_REGION_RESTRICTED` (consent-required serving; channel still off)
- Explicit EEA/UK/CH → `CONSENT_REQUIRED`
- `NON_PERSONALIZED_AD_SUPPORTED` / `REGIONAL_OPT_OUT_REQUIRED` → documented scaffolding; **not** activated for NPA-while-serving

## Deliverables

| Doc / code | Path |
|------------|------|
| Regional policy | `docs/google-play/REGIONAL_ADS_POLICY.md` |
| Yandex consent evidence | `docs/google-play/YANDEX_CONSENT_BEHAVIOR.md` |
| Engine | `src/privacy/regional-ads-policy.ts` |
| Policy version | `CONSENT_POLICY_VERSION = 2` (forces re-notice) |
| UI | `ConsentModal.tsx`, `PrivacySettingsScreen.tsx`, `strings.ts` |
| Tests | `tests/privacy/regional-ads-policy.test.ts` + consent policy cases |

## Yandex SDK behavior (8.7.0)

See `YANDEX_CONSENT_BEHAVIOR.md`. Key verified fact: `setUserConsent` gates **personal-data processing for GDPR countries**, not a documented “kill all ads” switch. NPA-while-serving is **unverified**.

## Implementation results

| Requirement | Result |
|-------------|--------|
| Separate ads availability vs personalization vs analytics | Done in engine + UI |
| RuStore ads without unnecessary opt-in | Done (`STANDARD_AD_SUPPORTED`) |
| Play production ads remain disabled | Preserved (`optionalAdsEnabled: false`) |
| No GPS / GeoIP | Honored |
| Unknown region conservative | Play → UNKNOWN |
| Frequency / placements / IDs / SDK 8.7.0 | Unchanged |
| Fail-closed for unresolved | Scaffolded modes keep grant-required serving |
| No paid CMP / no merge | Honored |

## Monetization impact

Expected uplift on RuStore from removing permanent ads opt-out; Play unchanged until channel enable + region strategy.

## Tests / validators

Run TypeScript, Jest (incl. regional engine), both release validators after implementation.

## Remaining owner / counsel decisions

1. Confirm 152-FZ posture for STANDARD RuStore notice-only (vs extra personalization consent).
2. Ask Yandex whether `setUserConsent(false)` still allows lawful fill (unlocks NPA mode).
3. Choose Play region strategy before enabling `optionalAdsEnabled`.
4. Publish portfolio playbook into `forestMusicDevTools`.
5. Legal review of US/BR scaffolds before activation.
