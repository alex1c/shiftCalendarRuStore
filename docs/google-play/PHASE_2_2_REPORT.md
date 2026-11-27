# Phase 2.2 report — Privacy hardening and Android runtime validation

**Status:** PHASE 2.2 CODE COMPLETE — RUNTIME VALIDATION PENDING  
**Branch:** `feature/google-play-adaptation`  
**Baseline SHA:** `3ed9080f0a63664b3ca26ac5d0f7c9ac28b29634`  
**Owner posture:** No paid CMP; first-party durable gate for Yandex-only; GP production ads remain disabled; not a certified CMP / worldwide compliance claim.

## Codex 2.1 findings

| ID | Finding | Status |
|----|---------|--------|
| P1-1 | Grants enabled before durable persist | **FIXED** — grants activate only after successful write; denials disable immediately; persist failure fail-closes |
| P1-2 | Pending never called `setUserConsent(false)` | **FIXED** — null/pending → false via bridge; cold start applies deny before restore |
| P1-3 | Yandex may init on first ad request | **MITIGATED** — auto-init meta false + null units + init generation guards; runtime packet proof still PENDING |
| P1-4 | Incomplete local wipe / backup | **FIXED** — full app-owned key wipe + notifications cancel; GP `allowBackup=false` plugin |
| P1-5 | Silent version upgrade | **FIXED** — missing/mismatched schema/policy versions rejected |
| P1-6 | Ads-embedded AppMetrica telemetry | **OPEN / DOCUMENTED** — cannot eliminate without removing ads SDK; disclosed in UI + legal drafts |

## Consent persistence and races

- `savePurposes`: denials sync-disable gates + `setUserConsent(false)`; new grants wait for disk; failures set pending + fail closed.
- Deny journal retained / main scrubbed on denial write failures.
- AdsProvider / BannerAdSlot / interstitial `shouldAbort` / AnalyticsProvider + `activateAnalytics` recheck consent after async work.
- Generation tokens on optional SDK sync and ads init.

## Local deletion and backup

- `clearAllLocalAppData` disables SDKs → durable dual-deny → `clearAllAppOwnedStorage` → hints/ads keys/consent → cancel notifications.
- Does not delete user-exported PDF/JSON outside app storage or vendor servers.
- Google Play: `withAndroidBackupControls` → `allowBackup=false` (RuStore unchanged). Residual OEM D2D risk documented.

## Native dependency graph (summary)

- Serving: Yandex Mobile Ads **8.4.0** only.
- GMS: `play-services-ads-identifier` / base / appset — helpers, not AdMob demand.
- AppMetrica ad-revenue-admob module = revenue reporting glue, not AdMob serving.
- No `play-services-ads` mediation serving stack in app monetization.

## Merged manifest evidence

| Build | Location perms | SYSTEM_ALERT_WINDOW | allowBackup | Yandex auto-init meta |
|-------|----------------|---------------------|-------------|------------------------|
| Release GP | **0** | **0** | **false** | `false` |
| Debug GP | **0** | may appear via expo-dev-client | **false** | `false` |

Artifacts: `docs/google-play/evidence/merged-manifest-googleplay-release.xml` (+ debug snapshot).

## Android runtime QA

See `ANDROID_PRIVACY_QA.md`. Device scenarios A–K: **PENDING** (no ADB device). Network capture: **PENDING**.

## Automated gates

| Check | Result |
|-------|--------|
| TypeScript | PASS |
| Jest | PASS (279+ including new privacy/plugin cases) |
| Release validators rustore/googleplay | PASS |
| Expo config plugins present | PASS |
| Production AAB | Not built (out of scope) |

## RuStore regression

- Consent still required in production (no bypass).
- RuStore ad channel remains enabled after ads grant; units unchanged.
- Calendar/PDF/backup/notifications code paths unchanged aside from consent gates.
- Version still `1.0.2 (3)` in code; planned first Play binary `1.1.0 (4)` not bumped this phase.

## Remaining P0 / P1 / P2

**P0:** none for continuing ads-implementation planning while GP ads stay off.  
**P1:** complete device runtime QA + network capture before enabling any GP ads work that depends on privacy PASS.  
**P2:** wire Privacy UI locale to system/app language; release-manifest CI gate; counsel review of drafts.

## External legal decisions still required

- Comfort with first-party (non-certified) consent for intended EEA/UK/CH distribution.
- Publish finalized policies on forest-music.ru.
- Data Safety approximate-location / AD_ID declarations.
- Whether/when to enroll a paid certified CMP for future Google demand.
