# Phase 9.4 — Practical Yandex international ads verification report

**Date:** 2026-12-02  
**Branch:** `feature/google-play-adaptation`  
**Device:** OPPO CPH2687RU  

## 1. UMP isolation status

| Check | Result |
|-------|--------|
| Default `usesGoogleUmp` | **false** (requires `EXPO_PUBLIC_ENABLE_GOOGLE_UMP=1`) |
| Consent bootstrap | UMP gather **not** called when flag off |
| Native module autolinking | `google-ump-consent` **excluded** in `package.json` → `expo.autolinking.exclude` |
| Config plugin | `withGoogleUmpPlayOnly` **removed** from `app.json` plugins |
| AdMob APPLICATION_ID | **Not** present in `extra` / not required |
| Yandex consent when UMP off | First-party regional engine + `setUserConsent` (pre-UMP Play path restored) |
| RuStore STANDARD | **Unchanged** (`usesGoogleUmp: false`) |
| UMP source tree | **Preserved** for future opt-in |

## 2. APK provenance

| Field | Value |
|-------|--------|
| Package | `com.calculatorplatform.shiftcalendar.qa` |
| Mode | **Commercial** (`EXPO_PUBLIC_QA_COMMERCIAL_ADS=1`) |
| Store flavor | `googleplay` |
| Units | Play `R-M-20020358-7…12` (not demo) |
| Metro | None (embedded release JS) |
| Production RuStore package | Untouched |
| Source SHA | `6dcaf1d` (APK assembled from the same tree immediately before this commit) |
| Artifact | `release-artifacts/qa/shiftcalendar-qa-googleplay-commercial-default-npa0-20261202-184946.apk` (~88 MB) |
| Classpath | No `user-messaging-platform`; no AdMob ad-serving SDK. `play-services-ads-identifier` (GAID) present via Yandex — expected |

## 3. Owner VPN testing instructions

See **exact steps** in [`PHASE_9_4_INTERNATIONAL_ADS_VERIFICATION.md`](./PHASE_9_4_INTERNATIONAL_ADS_VERIFICATION.md).

Order: Russia (VPN off) → USA → Turkey → (Brazil, Indonesia, UK, Germany when practical).

Rules: no ad clicks, no artificial refresh, no automated VPN hopping; natural short sessions only.

## 4. Advertising verification results

| Country | VPN | Network country | Consent | SDK init | Banner | Interstitial | Errors / no-fill | Unit type | Partner Statistics |
|---------|-----|-----------------|---------|----------|--------|--------------|------------------|-----------|-------------------|
| RU | off | **awaiting owner** | | | | | | commercial `R-M-…` | |
| US | on | awaiting owner | | | | | | commercial | |
| TR | on | awaiting owner | | | | | | commercial | |

**Install smoke (agent):** commercial QA APK installed on CPH2687RU (`6af40c5`); package `com.calculatorplatform.shiftcalendar.qa` launched successfully; production `com.calculatorplatform.shiftcalendar` remains installed beside it. No UMP/`UserMessaging` markers required for cold start. **Geo matrix fills are owner-operated** (manual VPN).

## 5. Remaining consent-policy blockers

1. Play default region remains **UNKNOWN** without GeoIP/UMP → first-party ads grant still required before SDK init (F4 engine).  
2. GDPR geos: Yandex sample/`setUserConsent` path only — **no** certified CMP while UMP/AdMob paused.  
3. Owner must complete honest consent on device per country session.  
4. Partner Statistics geo evidence depends on YAN UI access and Active app status.

## 6. Minimal steps toward final release

1. Owner completes VPN matrix (RU / US / TR minimum).  
2. Confirm commercial fill ≠ demo in Partner Statistics.  
3. Decide GDPR consent approach (first-party only vs later UMP resume).  
4. Production Google Play AAB **only after** owner approval (not this phase).  
5. Keep RuStore production path as-is.

## Tests

- Jest: **627 passed** / 88 suites  
- `tsc --noEmit`: pass  
- Focused: UMP feature gate, consent first-party restore, QA commercial unit resolution  

## Commit / push

| Repo | Commit | Push |
|------|--------|------|
| App | `6dcaf1d` (+ report SHA note follow-up if any) | pushed |
| DevTools | `f8f442f` | pushed |

## Restrictions honored

No AdMob, no Yango onboarding, no GeoIP, no Codex, no AAB, no publication.
