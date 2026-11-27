# Yandex Mobile Ads SDK upgrade — Phase 3

**Baseline:** `b75d5cdeb091d64eca396b158c62482d1fe91e5f`  
**Decision:** Upgrade React Native plugin + Android native SDK to **8.7.0**.

## Evidence

| Item | Result |
|------|--------|
| npm `yandex-mobile-ads` latest | **8.7.0** (peer: react `*`, react-native `*`) |
| Native Android artifact in wrapper | `com.yandex.android:mobileads:8.7.0` |
| Expo 57 / RN 0.86 | Compatible (peer wildcard; no RN 0.87 requirement for Android path) |
| Consent APIs | `MobileAds.setUserConsent` / `setLocationConsent` / `initialize` unchanged in wrapper surface |
| Mediation / AdMob serving | **Not** added — no `mobileads-mediation` |
| Maven Central | New SDK versions require `https://ads.maven.yandex.net/` |

## Maven repository

Persistent Expo plugin: `plugins/withYandexAdsMavenRepo.js`  
Injects filtered Yandex Maven into `settings.gradle` / project `build.gradle` repositories.

## Reference SHAs

| Repo | SHA |
|------|-----|
| forestMusicDevTools | `ef960f5f092cb771482e6b2d39c85bf13a2abad0` |
| forestMusicDevTools PR #1 tip | `c149f716a35e3a1541f5f6bf6826b2581be1bf4f` |
| ForestMusicLanding (app-ads.txt) | `06b862b13b574c2c9cf538684a594964ce2f79b9` |

## Privacy revalidation after upgrade

Phase 2.2 controls remain: manual init meta, location consent false, blocked permissions, GP ads channel off, persist-before-grant. Re-run merged-manifest / dependency graph after prebuild when device QA is available.
