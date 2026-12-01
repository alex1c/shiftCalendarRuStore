# Option F — F2 OPPO QA procedure (NPA / VPN)

**Status:** No-VPN + **DE VPN** matrices complete · production Play ads **disabled**  
**Report:** `PHASE_OPTION_F_F2_REPORT.md`  
**Baseline:** `a2be889`  
**Device:** OPPO CPH2687RU (`6af40c5`)  
**VPN:** DE egress verified `31.70.109.221` Berlin · US/TR optional skipped  
**Flag:** `EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE=1` on **QA builds only**

## Goals

1. UNKNOWN: after monetization notice, demo ads load while logcat shows `setUserConsent(false)` (or equivalent).
2. EEA: consent UI; grant → personalized path; refuse → with F2 flag, ads still requested with consent false.
3. VPN exits RU / DE (/ US / TR if available): repeat critical rows; record egress country.
4. Record that **fill ≠ legal compliance** for EEA.

## Build matrix (QA APK, no Metro)

| Build | Env | Purpose |
|-------|-----|---------|
| A | default / `PRIVACY_REGION` unset, `APP_STORE=googleplay` if testing Play identity | UNKNOWN Option F notice |
| B | `EXPO_PUBLIC_PRIVACY_REGION=EEA` | CONSENT_REQUIRED UI |
| C | `EXPO_PUBLIC_PRIVACY_REGION=EEA` + `EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE=1` | F2 NPA-after-refuse |

Keep `optionalAdsEnabled` production false; use QA demo units / existing QA override only.

## Scenarios

| ID | VPN | Build | Steps | Pass criteria |
|----|-----|-------|-------|---------------|
| U1 | none / RU | A | Clear data → notice → Continue | Ads may load (demo); consent false in bridge/logs; no ads kill switch |
| U2 | DE | A | Same | Same UI (app ignores VPN); note egress DE in evidence |
| E1 | DE | B | Decline optional | No ad requests (flag off) |
| E2 | DE | C | Decline optional | Ad requests allowed; setUserConsent false; **record fill/no-fill** |
| E3 | DE | C | Accept ads personalization | setUserConsent true path; fill |
| R1 | RU | RuStore STANDARD (preserve) | Notice → Continue | Unchanged RuStore behavior |

## Evidence to capture

- `docs/google-play/evidence/option-f-f2/<id>-ipinfo.json`
- Screenshot of notice / consent UI
- Logcat excerpt: Yandex init + consent (do not treat empty logcat as no network)
- Fill: demo creative visible Y/N

## Explicit limitations

- `setUserConsent(false)` does **not** guarantee consent-free SDK processing.
- Successful NPA fill does **not** establish EEA legal compliance.
- No MITM / TLS bypass; no production ads enablement in this procedure.
