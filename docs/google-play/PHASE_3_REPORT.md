# Phase 3 report — Advertising monetization expansion

**Status:** PHASE 3 CODE COMPLETE — RUNTIME VALIDATION PENDING  
**Branch:** `feature/google-play-adaptation`  
**Baseline:** `b75d5cdeb091d64eca396b158c62482d1fe91e5f`  
**SDK commit:** `2c2d8e0f62f3a6784ea04c35ad9c14b04526bbc5` (Yandex 8.7.0 + Maven plugin)  

## Reference SHAs

| Source | SHA |
|--------|-----|
| forestMusicDevTools | `ef960f5f092cb771482e6b2d39c85bf13a2abad0` |
| forestMusicDevTools PR #1 | `c149f716a35e3a1541f5f6bf6826b2581be1bf4f` |
| ForestMusicLanding app-ads.txt | `06b862b13b574c2c9cf538684a594964ce2f79b9` |

## SDK decision

Upgrade to **yandex-mobile-ads@8.7.0** (native `mobileads:8.7.0`). Maven repo via `withYandexAdsMavenRepo`. No mediation / AdMob serving.

## Configuration

- RuStore units unchanged (sticky **-3**).  
- GP units **-7…-12** configured in map.  
- `STORE_CONFIGS.googleplay.optionalAdsEnabled === false` — runtime resolution null.  

## Product behavior

- Bottom banners on suitable screens (matrix).  
- Share interstitial: `schedule_share_return` after Share returns.  
- Launch counter: random threshold 10–15; one opportunity; cleared on wipe/withdraw.  
- Unified policy: cooldown 120s, session max 3; legacy triggers disabled.  
- Monetization analytics events with coarse allowlisted fields.

## Privacy regression

Phase 2.2 gates retained (persist-before-grant, pending=false, location false, version strictness, generation guards, wipe, protected Privacy/Consent). GP ads remain off. QA demo override still `__DEV__`-only.

## Runtime / network

**PENDING** — no ADB device. app-ads.txt URL verified reachable.

## Tests

TypeScript PASS · Jest 33 suites / 285 tests PASS · validators rustore/googleplay PASS.

## Remaining owner decisions

1. When to set `optionalAdsEnabled: true` for Google Play.  
2. Confirm Yandex app-ads.txt dashboard verification.  
3. Complete device runtime + network capture.  
4. First Play binary version `1.1.0 (4)` when releasing.
