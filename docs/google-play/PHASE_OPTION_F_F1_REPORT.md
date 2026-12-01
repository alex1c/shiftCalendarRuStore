# Option F — F1 implementation report

**Verdict:** F1 complete · F2 prepared · production Play ads **still disabled**

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Policy | Owner-approved Option F |
| Codex | Not invoked |

## F1 changes

| Area | Change |
|------|--------|
| `UNKNOWN_REGION_RESTRICTED` | Monetization notice; ads after ack; **no** ads kill switch; `defaultYandexUserConsent=false` |
| RuStore `STANDARD` | Unchanged |
| EEA `CONSENT_REQUIRED` | Personalization UI retained; settings toggle for grant/deny |
| Play + explicit `RU` | STANDARD gates allowed (explicit override, not GeoIP) |
| US / scaffold modes | Fall back to Option F UNKNOWN availability gates |
| F2 QA flag | `EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE=1` enables serve-after-refuse with `setUserConsent(false)` |
| `optionalAdsEnabled` | **false** on Google Play |

## Caveats (documented)

- `setUserConsent(false)` ≠ proven consent-free vendor processing.
- NPA fill ≠ EEA legal compliance.
- F3 free country signal: investigation only (`OPTION_F_F3_COUNTRY_SIGNAL.md`).

## F2

Procedure: `OPTION_F_F2_OPPO_QA.md` (OPPO + owner VPN).

## Automated gates

| Gate | Result |
|------|--------|
| Jest | **79** suites / **584** tests — exit **0** (`evidence/option-f-f1-jest.txt`) |
| `validate-release-config --store=googleplay` | PASS · ads channel still disabled |
