# Phase 9.6 — Advertising revenue optimization and final release hardening

**Branch:** `feature/google-play-adaptation`  
**Implementation SHA:** `553a8ee2c963012cec5691bce068774039fe8c55`  
**Qwen audit baseline:** `d1156b46723c4351401fc27eb9cae51b58ae3b82`  
**DevTools:** `3755bb4e2aaa4f1636e9c80076f59b65e73b9451` (v1.5.5)  
**Phase 9.5 preserved:** regional privacy (no UMP / AdMob / paid CMP / GeoIP / location / country persistence / ads kill switch).

## Summary

Bounded banner auto-retry after failed loads; interstitial frequency retuned from a central parameter module; interstitial/banner analytics wired to real Yandex SDK lifecycle events; release metadata tests split for Expo CNG; `decode-uri-component` override for navigation transitive DoS advisories; ForestMusicDevTools standards updated.

## Advertising parameters

| Parameter | Previous | Phase 9.6 |
|-----------|----------|-----------|
| Interstitial cooldown | 120 000 ms | **90 000 ms** |
| Max interstitials / session | 3 | **5** |
| Cold-launch threshold | 10–15 | **6–10** |
| Banner auto-retry | none (blur→focus only) | **30 s / 60 s / 120 s**, max 3 |

Source of truth: `src/ads/adsMonetizationParams.ts` (re-exported by session policy / launch counter).

**Unchanged:** schedule_share_return trigger; protected screens; live pre-show eligibility; first-session protection; no splash / consecutive / delayed-wrong-screen ads; no `statistics_viewed` restore; no new triggers.

## Banner retry — SDK documentation

Yandex Adaptive sticky banner (RN): *“We strongly discourage attempting to load a new ad when receiving an error in the `onAdFailedToLoad` callback. If you need to load an ad from `onAdFailedToLoad`, limit retry attempts…”*  
https://ads.yandex.com/helpcenter/en/dev/react-native/adaptive-sticky-banner

**Deviation from “discourage”:** none on unbounded retry — implementation uses the documented *limited* retry path only. Successful banners keep SDK-managed refresh (no remount on success).

## Analytics event specification

### Interstitial

| Event | When |
|-------|------|
| `interstitial_requested` | Unit resolved; load starting |
| `interstitial_loaded` | Loader returned an ad |
| `interstitial_shown` | `onAdShown` |
| `interstitial_impression` | `onAdImpression` |
| `interstitial_dismissed` | `onAdDismissed` only |
| `interstitial_failed` | Load/show failure (`error_category`) |

`show()` Promise resolution is **not** impression or dismiss (`src/ads/interstitialLifecycle.ts`).

### Banner

| Event | When |
|-------|------|
| `banner_requested` | Focus/timed load start (deduped per `requestKey`) |
| `banner_loaded` | `onAdLoaded` |
| `banner_load_failed` | `onAdFailedToLoad` / stickySize failure |
| `banner_impression` | `onAdImpression` (once per requestKey) |
| `banner_retry` | Bounded timer fires a remount |

Properties allowlist adds `retry_attempt`, `error_category`. No `countryCode`, schedule, salary, notes, or profile identifiers.

## Dependency review

- Installed: `query-string@7.1.3` → was `decode-uri-component@0.2.2`
- Advisories: GHSA-vcc3-ghjq-m6fr, GHSA-qr28-fpjm-wq7f (DoS via percent-encoding)
- Remediation: `overrides.decode-uri-component=0.5.1` (no `--force`, no RN/Expo bump)
- Residual: other toolchain-only criticals (`cross-spawn`, `shell-quote`) documented in `docs/DEPENDENCY_AUDIT_NOTES.md`

## Regression verification

| Check | Result |
|-------|--------|
| Full Jest | **642** passed |
| `tsc --noEmit` | PASS |
| ESLint | 0 errors (3 pre-existing warnings) |
| `validate:release-config:rustore` | PASS |
| `validate:release-config:googleplay` | PASS |
| Banner retry fake timers | PASS |
| Interstitial lifecycle / dedupe | PASS |
| Regional ads / consent independence | PASS |
| Metadata source + missing-gradle fail | PASS |

## QA APK

| Field | Value |
|-------|-------|
| Package | `com.calculatorplatform.shiftcalendar.qa` |
| APK | `release-artifacts/qa/shiftcalendar-qa-googleplay-demo-default-npa0-20261203-193322.apk` |
| Size | 88 288 098 bytes |
| SHA-256 | `687D4B10B448EB90706C08B9F20211E933E14287ACC125C3256E720A776F29F2` |
| Device | OPPO CPH2687RU (`6af40c5`) — streamed install Success |
| RuStore production | preserved (`pm path` still present) |
| Provenance | `docs/google-play/evidence/phase-9.6/QA_APK_PROVENANCE.md` |

EEA QA evidence from Phase 9.5 (`875c57a`) preserved (no artificial commercial impressions).

## Remaining risks / blockers

- Physical re-verification of bounded banner retry + interstitial cadence on OPPO still recommended after install.
- Play Country ≠ physical jurisdiction (documented residual).
- Toolchain npm audit criticals remain (not in store binary path).
- **No** production AAB, main merge, or store publication in this phase.
- No Codex audit yet (per brief).

## DevTools

Repo `forestMusicDevTools` → VERSION **1.5.5**: ADS_MONETIZATION_POLICY §9.6, YANDEX_ADS_SDK_STANDARD banner/lifecycle notes, new `EXPO_CNG_RELEASE_METADATA.md`.
