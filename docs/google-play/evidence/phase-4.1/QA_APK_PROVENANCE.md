# Phase 4.1 QA APK provenance

## Source

- Exact source Git SHA: `e84eec8eb07b9a807dc90748504c0df20744c095`
- Branch: `feature/google-play-adaptation`
- Build variant: standalone QA (embedded JS bundle; no Metro)
- Package ID: `com.calculatorplatform.shiftcalendar.qa`
- Store channel: rustore
- Demo advertising only (QA)
- Google Play production ads: disabled

## Artifact

- APK path: `D:\petProject\shiftCalendarRuStore\release-artifacts\qa\shiftcalendar-qa-rustore-20261128-101143.apk`
- Latest alias: `D:\petProject\shiftCalendarRuStore\release-artifacts\qa\shiftcalendar-qa-rustore-latest.apk`
- Size bytes: 87624554
- SHA256: `cab467eb08fde3caa142958b60f2ed31fa370336978f71a6b5d67a48e5fb695c`

## Build configuration

- Script: `scripts/build-qa-apk.ps1 -Store rustore -SkipPrebuild -SkipInstall`
- APP_VARIANT / embedded identity: qa
- EXPO_PUBLIC_QA_DEMO_ADS: enabled for QA builds
- Production advertising IDs not used for QA demo units

## Device (target)

- Model: OPPO CPH2687RU
- Android: 16
- Device serial (NOT a Git SHA): `6af40c5`
- Emulator: not used

## Device regression status (2026-11-28)

`adb devices` returned an empty list after adb server restart. Physical OPPO was **offline / not attached**.

All targeted device scenarios below are **NOT RUN** (not marked PASS):

- Existing salary data survives language changes — NOT RUN
- Currency selection behavior — NOT RUN
- Correct PDF statistics — NOT RUN
- Custom shift onboarding in English — NOT RUN
- Correct localized notification content — NOT RUN
- Interstitial cancellation during protected flows — NOT RUN
- Valid Share interstitial still works — NOT RUN
- Clear local data returns to clean application state — NOT RUN
- Deleted data does not reappear after language change or restart — NOT RUN

Automated Jest / TypeScript / validators cover the same defect classes and are PASS; physical confirmation remains outstanding when the OPPO reconnects.
