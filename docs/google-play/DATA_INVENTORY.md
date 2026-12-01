# Data inventory — Shift Calendar

**Package:** `com.calculatorplatform.shiftcalendar`  
**Baseline:** Phase 6.1 readiness (`87ad88e2202998a8cd4672be454528a6ba02fa3f`)  
**Accounts / backend:** none  
**Shipped optional SDKs (pin):** Yandex Mobile Ads **8.7.0**; AppMetrica RN **4.2.0** → native analytics **8.5.1** (QA deps graph 2026-12-01)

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
| Temporary PDF / PNG / ICS export files | App-owned `Paths.cache/shift-calendar-exports` + URI ownership registry (`@shiftcalendar/export-owned-uris-v1`) + native discovery (view-shot / Print) | Generated on demand for system share. Required `ExportSourceContext`. Ownership taken before stale asserts. Registry hydration fail-closed. Ownership key cleared only after verified absence (not via general AsyncStorage scrub). External shared copies not recallable. |
| Android widget schedule snapshot | App-private file `files/widget/snapshot.json` + SharedPreferences `shift_calendar_widget_prefs` | Derived cache from calendar engine (labels, colors, civil days). No salary, consent, analytics, or notes. Cleared on complete local deletion. |

## User-initiated export (not developer collection)

| Artifact | Contents | Leaves device when |
|----------|----------|--------------------|
| PDF month export | Schedule grid + stats labels + store/website CTA | User shares via system sheet |
| PNG calendar / comparison image | Schedule grid (no ads inside export) | User shares via system sheet |
| ICS calendar file | Shift events for selected range | User shares / imports into a calendar app |
| JSON backup | Schedules, overrides, salary, notifications | User exports / restores |

ForestMusic does **not** receive these files unless the user explicitly sends them. Shared copies outside app ownership cannot be recalled by in-app deletion.

## Optional off-device (after consent / ads init)

| SDK | Purpose | Typical categories (VERIFY vendor docs for shipped versions) |
|-----|---------|--------------------------------------------------------------|
| AppMetrica (application) | Application analytics | App activity (allowlisted events), device/app IDs, IP (vendor), diagnostics |
| Yandex Mobile Ads 8.7.0 | Advertising | Advertising ID, device/app IDs, IP, ad interaction diagnostics |
| Ads-embedded AppMetrica components | Ad diagnostics inside Mobile Ads | Not independently kill-switched by the application-analytics toggle |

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
