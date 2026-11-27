# Permissions audit — Shift Calendar (Phase 2.2)

**Sources:** Expo plugins, `expo prebuild` app manifest, Gradle merged manifests (`processDebugMainManifest` / `processReleaseMainManifest`), SDK dependency graph.
**Controls:** `plugins/withBlockedPermissions.js` (`tools:node=remove`), `plugins/withYandexAdsManualInit.js`, `plugins/withAndroidBackupControls.js`.

## ZERO LOCATION (mandatory)

| Permission | Status |
|------------|--------|
| ACCESS_FINE_LOCATION | **Removed** via `tools:node="remove"` — absent in merged debug manifest inspected in Phase 2.2 |
| ACCESS_COARSE_LOCATION | **Removed** |
| ACCESS_BACKGROUND_LOCATION | **Removed** |

App code does not request location. AppMetrica `locationTracking: false`. Yandex `setLocationConsent(false)` every cold start (pending treated as false).

**Caveat:** Vendor IP-based approximate location may still exist server-side — see DATA_INVENTORY.md.

## Always stripped (app + merger)

| Permission | Action | Rationale |
|------------|--------|-----------|
| SYSTEM_ALERT_WINDOW | `tools:node="remove"` | Overlay not required; **debug** builds may still show it from `expo-dev-client` until release packaging without that dependency |
| READ_EXTERNAL_STORAGE | `tools:node="remove"` | Legacy; sharing uses SAF / share sheet |
| WRITE_EXTERNAL_STORAGE | `tools:node="remove"` | Same |

## Retained (document why)

| Permission | Why retained |
|------------|--------------|
| INTERNET | Ads + analytics + policy links |
| ACCESS_NETWORK_STATE | SDK / connectivity (transitive) |
| POST_NOTIFICATIONS | Shift reminders (user-enabled) |
| RECEIVE_BOOT_COMPLETED | Reschedule reminders after reboot (if present via expo-notifications) |
| VIBRATE | Notification delivery |
| AD_ID (`com.google.android.gms.permission.AD_ID`) | Yandex Ads / advertising ID when ads allowed |

## Google Play backup

`withAndroidBackupControls` sets `android:allowBackup="false"` when `APP_STORE=googleplay`. RuStore leaves the prior default. `allowBackup=false` does **not** alone guarantee all OEM device-to-device transfer paths.

## Dependency distinctions (installed graph)

| Artifact | Role |
|----------|------|
| `com.yandex.android:mobileads:8.4.0` | Yandex ad serving (kept) |
| `io.appmetrica.analytics:analytics:8.5.0` | AppMetrica (RN 4.2 resolves/aligns here) |
| `analytics-ad-revenue-admob-v23` | AppMetrica **revenue reporting** glue — **not** AdMob ad serving |
| `play-services-ads-identifier` | AAID helper — **not** AdMob mediation |
| `play-services-ads` / AdMob mediation adapters for serving | **Not present** as app monetization |

## Verification evidence

- Plugin unit tests: `tests/plugins/android-privacy-plugins.test.ts`
- Copied merged manifest snapshot: `docs/google-play/evidence/merged-manifest-googleplay-debug.xml`
- Release merged manifest: re-check after `processReleaseMainManifest` (debug may retain SYSTEM_ALERT_WINDOW from expo-dev-client)

## Remaining checks before Play upload

1. `bundleRelease` for `APP_STORE=googleplay` + assert zero location + no SYSTEM_ALERT_WINDOW in **release** merged manifest.
2. Native network evidence pre-consent — **PENDING** physical QA (no device attached during Phase 2.2).
