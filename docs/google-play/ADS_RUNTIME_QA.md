# Ads + privacy runtime QA — Phase 3

**ADB devices this session:** none  
**Network capture:** **PENDING**  
**Demo ads only** (`__DEV__`). GP production channel remains closed.

## Phase 2.2 scenarios A–K

All remain **PENDING** pending emulator/device (see `ANDROID_PRIVACY_QA.md`).

## Phase 3 additional checks (PENDING)

- Banner on every matrix screen; Learning/Privacy empty of ads  
- No-fill → no empty footer gap  
- Keyboard hides banner  
- Bottom safe area / gesture nav  
- Share return interstitial only after sheet returns  
- Launch threshold 10–15; no splash interstitial  
- Cooldown 120s; session cap 3; no duplicates  
- Withdrawal while loading cancels show  
- Merged manifest + Gradle graph for SDK **8.7.0** after prebuild  

## app-ads.txt

- URL: https://forest-music.ru/app-ads.txt — **reachable** (HTTP 200, includes `yandex.com, 330008077, DIRECT`)  
- Landing SHA: `06b862b13b574c2c9cf538684a594964ce2f79b9`  
- Yandex dashboard verification: **owner confirmation required**
