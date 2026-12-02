# Phase 9.3 — OPPO physical QA prep (UMP + Yandex)

**Device:** OPPO (primary). **No emulator for routine UMP/ads QA.**  
**QA applicationId:** `com.calculatorplatform.shiftcalendar.qa`

## Before install

1. Owner supplies `EXPO_PUBLIC_ADMOB_APPLICATION_ID` when available (optional for fallback path QA).
2. Clean prebuild Google Play flavor so `withGoogleUmpPlayOnly` + `google-ump-consent` link.
3. Build/install QA APK only (no release AAB).

## Env knobs (QA only)

| Variable | Values | Purpose |
|----------|--------|---------|
| `EXPO_PUBLIC_UMP_DEBUG_GEOGRAPHY` | `EEA` / `NOT_EEA` / unset | Force UMP debug geography |
| `EXPO_PUBLIC_ADMOB_APPLICATION_ID` | real `ca-app-pub-…~…` | Manifest meta for live messages |

## Pass criteria

- EEA debug: Google standard form appears when REQUIRED; no duplicate first-party ads GDPR dialog.
- NOT_EEA: ordinary ads path; `setUserConsent(true)` after UMP NOT_REQUIRED.
- Refuse personalization: ads may still serve; `setUserConsent(false)`.
- Privacy options visible when Google requires them; withdrawal updates TCF mapping.
- Network failure: previous-session `canRequestAds` reused when present.
- Analytics off does not stop ads.
- RuStore APK: no UMP form / no AdMob APPLICATION_ID meta.
