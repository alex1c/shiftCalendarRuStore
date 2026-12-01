# Option F — F4 final production configuration

**Verdict:** Monetized Play channel **ON** · UNKNOWN/EEA refuse **SDK init restricted** · RuStore preserved  
**Baseline:** `82385bc305623dcfe143d7d310100fc36a7aadf6`  
**Date:** 2026-12-01  
**No F3 / paid CMP / new networks / VPN / emulator / Codex / production AAB**

## 1. Consent resolution (mandatory)

| Topic | Resolution |
|-------|------------|
| `setUserConsent(false)` as consent-free processing | **Rejected** as proof |
| Demo fill as commercial/legal basis | **Rejected** |
| UNKNOWN GDPR applicability without F3 | **Unresolved** → treat as consent-required before SDK |
| EEA refuse | **SDK initialize restricted** (no NPA-while-serving product path) |
| Fabricated consent | **Not used** — grant required for UNKNOWN/EEA serve |

## 2. `optionalAdsEnabled`

| Store | Value |
|-------|-------|
| Google Play | **`true`** (F4 final monetized) |
| RuStore | **`true`** (unchanged) |

Runtime still requires durable ads purpose + regional `canServeAdsUnderRegionalPolicy`.

## 3. Exact production behavior by state

| State | First-run UX | Ads purpose | `setUserConsent` | `MobileAds.initialize` / serve |
|-------|--------------|-------------|------------------|--------------------------------|
| **RuStore STANDARD** | Monetization notice | Ack → `granted` | `true` | **Yes** after ack |
| **Play + explicit RU STANDARD** | Monetization notice | Ack → `granted` | `true` | **Yes** after ack |
| **Play UNKNOWN (default)** | Ads opt-in + analytics | `granted` | `true` | **Yes** only if granted |
| **Play UNKNOWN** | same | `denied` / pending | `false` | **No** (restricted) |
| **EEA/UK/CH CONSENT_REQUIRED** | Ads + analytics choices | `granted` | `true` | **Yes** |
| **EEA/UK/CH** | same | `denied` | `false` | **No** (restricted) |
| **US/scaffold** | Maps to UNKNOWN consent-before-SDK gates | same as UNKNOWN | same | same |
| **Analytics** | Independent toggle/purpose | n/a | n/a | Independent of ads |

Placements (when serving allowed): sticky bottom banners on eligible screens; share-return interstitial; cold-launch every 10–15; 120s cooldown; protected flows unchanged. Units `-7…-12` (cabinet PASS).

## 4. Unresolved privacy limitations (documented, not bypassed)

1. Without F3/GeoIP, Play default stays **UNKNOWN** — users must **opt in** to ads; availability is lower than notice-only Option F.  
2. EEA refuse yields **no ads** (not contextual/NPA fill).  
3. Packet capture remains **NOT PASS** (optional claim strength).  
4. Vendor Data Safety subcategory lists still require owner VERIFY against Yandex 8.7.0 / AppMetrica 8.5.1 pages.  
5. Approximate location (IP) still **owner VERIFY**.

## 5. Remaining genuine release blockers (non-ads-policy)

1. Production signing properties + signed monetized AAB  
2. Play Console listing assets (feature graphic / framed screenshots) + app create  
3. Console Ads=Yes + Data Safety/AAID paste for monetized binary  
4. Owner confirm versionCode **4** free  

Not blockers: F3, paid CMP, commercial NPA proof, formal B-05 Codex.

## 6. Gates

| Gate | Result |
|------|--------|
| `tsc --noEmit` | PASS |
| Jest | **79** suites / **584** tests — exit **0** (`evidence/phase-f4-final-jest.txt`) |
| `validate-release-config --store=googleplay` | PASS (signing SKIPPED; ads channel **enabled**) |
| `validate-release-config --store=rustore` | PASS (signing SKIPPED) |
