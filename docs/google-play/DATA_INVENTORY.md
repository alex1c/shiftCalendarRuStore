# Data inventory — Shift Calendar

**Package:** `com.calculatorplatform.shiftcalendar`  
**Baseline:** Phase 2 foundation (`feature/google-play-adaptation`)  
**Accounts / backend:** none  

## On-device only (not developer-operated off-device collection)

| Data | Storage | Notes |
|------|---------|-------|
| Shift cycles / presets / custom shifts | AsyncStorage | Local calendar engine |
| Day overrides (vacation, sick, extra, overtime) | AsyncStorage | Labels are UX enums; content stays local |
| Profile display names | AsyncStorage | Never in AppMetrica allowlist |
| Salary rates / bonuses settings | AsyncStorage | Integer kopecks; never in telemetry |
| Notification offsets / enabled flag | AsyncStorage + local OS notifications | Bodies generated on-device |
| Consent decisions | AsyncStorage privacy keys | Durable purposes |
| UI hints / learning flags | AsyncStorage | Local UX |
| Compare last-selected profile IDs | AsyncStorage `@shiftcalendar/compare-preferences-v1` | Stable profile IDs only — no duplicated schedules. Wipe-gated; cleared on complete local deletion. |
| Temporary PDF / PNG / ICS export files | App-owned `Paths.cache/shift-calendar-exports` + URI ownership registry (`@shiftcalendar/export-owned-uris-v1`) for native print/view-shot temps (internal **or** external app cache) + legacy root-cache scrub | Generated on demand for system share; not uploaded. Salary/notes excluded by default. Source-data `sourceEpoch` provenance; wipe verifies registered URIs absent before `ok:true`. External copies after share are outside app control. |
| Android widget schedule snapshot | App-private file `files/widget/snapshot.json` + SharedPreferences `shift_calendar_widget_prefs` | Derived cache from calendar engine (labels, colors, civil days). No salary, consent, analytics, or notes. Cleared on complete local deletion. |

## User-initiated export (not developer collection)

| Artifact | Contents | Leaves device when |
|----------|----------|--------------------|
| PDF month export | Schedule grid + RuStore/Play CTA | User shares via system sheet |
| JSON backup | Schedules, overrides, salary, notifications | User exports / restores |

ForestMusic does **not** receive these files unless the user explicitly sends them.

## Optional off-device (after consent)

| SDK | Purpose | Typical categories (VERIFY vendor docs for shipped versions) |
|-----|---------|--------------------------------------------------------------|
| AppMetrica 4.2.0 | Application analytics | App activity (allowlisted events), device/app IDs, IP (vendor), diagnostics |
| Yandex Mobile Ads 8.4.0 | Advertising | Advertising ID, device/app IDs, IP, ad interaction diagnostics |

**Distinction:** Disabling AppMetrica does **not** claim zero telemetry inside the ads SDK. Ads purpose denial stops in-app load/show and passes `setUserConsent(false)`.

## Not collected by app code

- Precise/coarse/background location permissions  
- GPS / Wi-Fi / cell location APIs  
- Accounts, contacts, photos, payment instruments  
- GeoIP services operated by ForestMusic  

**IP-derived approximate location by vendors:** possible per vendor infrastructure — **not disproven** by absence of Android location permissions. Mark Data Safety approximate location only after owner verifies current Yandex/AppMetrica guides for shipped SDK versions.

## Android backup

| Channel | Behavior |
|---------|----------|
| Google Play | `allowBackup=false` via config plugin — Auto Backup disabled for app data |
| RuStore | Platform default left unchanged (evaluated separately) |

`allowBackup=false` does not alone prove all OEM device-to-device transfer paths are off.

## Deletion

| Scope | Mechanism | Limitation |
|-------|-----------|------------|
| Local app data | Privacy settings → clear local data (schedules, profiles, salary, notifications, hints, compare prefs, ads first-launch flag, consent, widget snapshots) / uninstall | Does not erase shared PDF/backup copies |
| Consent | Withdraw / clear local | Re-prompt when required; wipe disables optional SDKs first |
| Vendor servers | Email `rustore-alex1c@yandex.ru` request path | Developer cannot wipe Yandex backends unilaterally |
