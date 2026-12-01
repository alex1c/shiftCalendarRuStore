# F4 — Production Google Play ads activation (final)

**Status:** **Applied in code** — `optionalAdsEnabled=true` for Google Play  
**Posture:** Monetized first Play release with consent-before-SDK for UNKNOWN / EEA refuse  
**Detail:** `PHASE_OPTION_F_F4_FINAL_REPORT.md`

## Channel

| Store | `optionalAdsEnabled` |
|-------|----------------------|
| googleplay | **true** |
| rustore | **true** |

## Serving rules (runtime)

- Grant ads → `setUserConsent(true)` → initialize → banners/interstitials per existing policy.  
- Deny / pending on UNKNOWN or CONSENT_REQUIRED → **no** initialize.  
- RuStore STANDARD notice ack → initialize with `setUserConsent(true)`.  
- Analytics independent.

## Owner next steps

1. Signing properties → signed monetized AAB (`SIGNING_SETUP_OWNER.md`).  
2. Console: Contains ads **Yes**; Data Safety § monetized (`PLAY_CONSOLE_OWNER_ANSWERS_RU.md`).  
3. Listing assets (Phase 7 plan).  
4. Do not generate artificial clicks on production units.
