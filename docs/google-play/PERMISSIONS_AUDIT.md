# Permissions audit — Shift Calendar

**Sources:** prior release AAB manifest dumps (`tmp-aab-inspect/manifest.xml`), Expo plugins, SDK deps.  
**Phase 2 controls:** `plugins/withBlockedPermissions.js`, `plugins/withYandexAdsManualInit.js`.

## ZERO LOCATION (mandatory)

| Permission | Status |
|------------|--------|
| ACCESS_FINE_LOCATION | **Blocked** by plugin (stripped after prebuild) |
| ACCESS_COARSE_LOCATION | **Blocked** |
| ACCESS_BACKGROUND_LOCATION | **Blocked** |

App code does not request location. AppMetrica `locationTracking: false`. Yandex `setLocationConsent(false)` every cold start.

**Caveat:** Vendor IP-based approximate location may still exist server-side — see DATA_INVENTORY.md.

## Production-oriented strips (`APP_VARIANT=production`)

| Permission | Action | Rationale |
|------------|--------|-----------|
| SYSTEM_ALERT_WINDOW | Strip | Overlay not required for product; often injected by templates |
| READ_EXTERNAL_STORAGE | Strip | Legacy; sharing uses Storage Access / share sheet |
| WRITE_EXTERNAL_STORAGE | Strip | Same |

## Retained (document why)

| Permission | Why retained |
|------------|--------------|
| INTERNET | Ads + analytics + policy links |
| ACCESS_NETWORK_STATE | SDK / connectivity |
| POST_NOTIFICATIONS | Shift reminders (user-enabled) |
| RECEIVE_BOOT_COMPLETED | Reschedule reminders after reboot |
| VIBRATE / WAKE_LOCK | Notification delivery |
| AD_ID | Yandex Ads / advertising ID when ads allowed |
| com.google.android.gms… / badge OEM perms | Transitive from notifications / GMS — review each release AAB; remove when proven unused |

## Verification required before Play upload

1. Prebuild + `bundleRelease` for `APP_STORE=googleplay`.  
2. `bundletool dump manifest` — assert zero location permissions.  
3. Confirm SYSTEM_ALERT_WINDOW / legacy storage absent in production.  
4. Native network evidence pre-consent — **pending** physical QA (not claimed PASS in Phase 2).
