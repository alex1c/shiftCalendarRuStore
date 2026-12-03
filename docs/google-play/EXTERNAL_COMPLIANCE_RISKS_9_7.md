# Remaining external compliance risks (Phase 9.7 freeze)

**Status:** Consolidated evidence — **no consent redesign**, no UMP, no new CMP.  
**Owner decisions already locked:** Phase 9.5 first-party Yandex baseline; Phase 9.6 monetization params.  
**Classification rule (2026-12-03):** ForestMusicDevTools `PLATFORM_COMPLIANCE_AND_BUSINESS_FIRST` — items in this file are **EXTERNAL RISK** unless a binding official requirement proves otherwise. They are **not** automatic release blockers.

## Confirmed requirements (implementation matches)

| Topic | Requirement / decision | Implementation |
|-------|------------------------|----------------|
| Yandex-only demand | No AdMob serving | Autolink / no AdMob units |
| First-party consent UI | Not a certified CMP | Privacy + in-app gates |
| Honest `setUserConsent` | Pass every cold start | AdsProvider path |
| Analytics ≠ ads | Independent toggles | optional-sdk-sync |
| No voluntary ads kill switch | Availability-first | regional-ads-policy |
| Ephemeral Play country | Consent UI only | play-billing-country module; no persistence |
| Advertising analytics | Lifecycle events, no PII/`countryCode` | Phase 9.6 events allowlist |

## Unresolved / residual EXTERNAL RISKS

| Risk | Why residual | Mitigation / owner stance |
|------|--------------|---------------------------|
| Play Billing present without IAPs | Reviewers may question Billing library | Document regulatory-only `getBillingConfig` / `countryCode`; no SKUs |
| Account country ≠ jurisdiction | Heuristic only | Privacy disclosure; UNKNOWN fallback |
| Ads after personalization refuse | Yandex may still process under LI / NPA | Disclose; do not claim consent-free |
| Certified CMP applicability | Google policy tied to Google publisher products | Current: Yandex-only → CMP not activated; revisit if AdMob added |
| UNKNOWN regional fallback | May under- or over-collect vs true locale law | Availability-first by owner decision; document |
| Vendor nested telemetry | Ads SDK embeds diagnostics | Privacy notes; analytics toggle does not wipe ads SDK |
| Packet capture | Never PASS | Optional future capture |
| Exact Data Safety subcategory list | Depends on vendor pages for pinned natives | **OWNER ACTION** before Console |

## Explicit non-goals this freeze

- UMP activation  
- Paid / free CMP shopping  
- GeoIP / GPS jurisdiction  
- Country persistence  
- Global ads kill switch  
- Architecture redesign
