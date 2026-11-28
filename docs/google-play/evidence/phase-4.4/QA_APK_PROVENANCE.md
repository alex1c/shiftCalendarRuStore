# Phase 4.4 QA APK provenance

## Source

- Exact source Git SHA: `05312d04685fafd5de312cee43499777e4814e40`
- Branch: `feature/google-play-adaptation`
- Approved baseline (pre-4.4): `c45545d8b9a68a1512405aee087adbf99046ba72`
- Build variant: standalone QA (embedded JS bundle; no Metro; no Dev Client runtime)
- Package ID: `com.calculatorplatform.shiftcalendar.qa`
- Store channel: rustore
- Demo advertising only (QA / Yandex demo units)
- Google Play production ads: disabled

## Artifact

- APK path: `D:\petProject\shiftCalendarRuStore\release-artifacts\qa\shiftcalendar-qa-rustore-20261128-131943.apk`
- Latest alias: `D:\petProject\shiftCalendarRuStore\release-artifacts\qa\shiftcalendar-qa-rustore-latest.apk`
- Size bytes: `87644030`
- SHA256: `4FC3EA64A54BA877DE07CA623025FA0A57E030837C4C6E69ED1A24922183B25E`

## Build configuration

- Prebuild: `npx expo prebuild --platform android --clean`
- Assemble: `gradlew.bat :app:createBundleReleaseJsAndAssets :app:assembleRelease --rerun-tasks`
- Env: `APP_VARIANT=qa`, `APP_STORE=rustore`, `EXPO_PUBLIC_APP_VARIANT=qa`, `EXPO_PUBLIC_QA_DEMO_ADS=1`, `NODE_ENV=production`
- No `EXPO_PUBLIC_QA_LAUNCH_THRESHOLD` / interstitial cooldown overrides (production 10–15 / policy retained)
- Production package `com.calculatorplatform.shiftcalendar` left installed beside QA

## Bundle markers (embedded)

- `demo-banner-yandex` present
- `isQaDemoAdsOverrideEnabled` present
- `R-M-DEMO` present
- No Metro `localhost:8081` dependency

## Device (target)

- Model: OPPO CPH2687RU
- Android: 16
- Device serial (NOT a Git SHA): `6af40c5`
- Emulator: not used
