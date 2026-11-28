# Phase 5.2 — Android Home Screen Widgets

**Verdict: PHASE 5.2 IMPLEMENTATION READY — PHYSICAL WIDGET UX PENDING OWNER**

Full interactive ColorOS home-screen acceptance is incomplete (see Remaining conditions). Native providers, snapshot pipeline, privacy wipe, automated gates, and QA APK install are complete.

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `819a7bf5614f9aa2c91415c9b814b7958b059923` |
| Final SHA | `73e472e643da121eaeb9a216b15111c1dc637d18` |

Codex Checkpoint A accepted. Checkpoint B remains after Phase 5 feature expansion.

---

## Architecture

See `docs/google-play/WIDGET_ARCHITECTURE.md`.

**Chosen:** local Expo module + classic `AppWidgetProvider` / `RemoteViews` reading a JS-built JSON snapshot.  
**Rejected:** `react-native-android-widget` (requires headless JS to re-render); full Glance stack (unnecessary dependency surface for three layouts).

## Widget inventory

| Variant | Provider | Default size | Contents |
|---------|----------|--------------|----------|
| Small | `SmallShiftWidgetProvider` | ~2×2 | Date, shift, hours, tomorrow |
| Compact | `CompactShiftWidgetProvider` | ~4×2 | Profile, current, ~7 days |
| Monthly | `MonthlyShiftWidgetProvider` | ~4×4 | Month grid + summary |

Configuration: optional profile picker (`WidgetConfigureActivity`); default follows active profile.

## Snapshot & privacy

- Horizon: −7 … +62 civil days  
- Path: `files/widget/snapshot.json`  
- Cleared in `clearAllLocalAppData` via `wipeWidgetSnapshotForDeletion`  
- Listed in `DATA_INVENTORY.md`  
- Mutation gate: delayed writes rejected (`tests/widgets/widget-wipe.test.ts`)

## Localization

Widget UI strings and day labels pre-baked for all 10 locales (RU, EN, DE, ES, FR, PT-BR, IT, PL, TR, ID). Picker XML fallbacks are English; in-widget copy follows app language from the snapshot.

## Advertising

Widgets are ad-free. No ads/analytics init from providers or the Expo module bridge. Existing interstitial / banner policy unchanged. Google Play production ads remain disabled.

## Manifest additions

| Component | Exported | Purpose |
|-----------|----------|---------|
| 3× `AppWidgetProvider` | yes | Launcher binding |
| `WidgetConfigureActivity` | yes | Optional profile bind |
| `RECEIVE_BOOT_COMPLETED` | — | Refresh after reboot |

No exact-alarm permission. No foreground service.

## Automated verification

| Check | Exit code |
|-------|-----------|
| `tsc --noEmit` | 0 |
| Jest (399 tests) | 0 |
| ESLint | 0 (warnings only, pre-existing) |
| validate-release-config rustore | 0 |
| validate-release-config googleplay | 0 |
| `git diff --check` | 0 |
| Signing credentials | **not verified** (`SHIFT_CALENDAR_SIGNING_PROPERTIES` unset) |

## Physical QA (OPPO `6af40c5`)

See `docs/google-play/WIDGET_QA.md` and `evidence/phase-5.2/QA_APK_PROVENANCE.md`.

| Evidence | Result |
|----------|--------|
| QA APK build / install | **PASS** (`BUILD SUCCESSFUL`, streamed install Success) |
| Production package preserved | **PASS** |
| Three providers in `dumpsys appwidget` | **PASS** |
| Interactive add / resize / multi-profile / deletion UX | **NOT RUN** (owner ColorOS steps required) |

### Remaining conditions for full physical acceptance

1. Owner places all three widgets from the ColorOS widget picker.  
2. Owner exercises resize, multiple instances, profile configure, schedule + language updates, tap navigation, complete local deletion, and re-onboarding.  
3. Home-screen screenshots filed under `docs/google-play/evidence/phase-5.2/`.

## Known limitations

- Exact midnight refresh is **not** guaranteed on ColorOS / Doze.  
- Snapshot must be refreshed by opening the app (or 30-minute `updatePeriodMillis`) after the +62 day horizon.  
- Month grid cells use short labels; very long custom names may ellipsize.  
- Widget picker labels in the system UI use English resource strings; in-widget content is fully localized from the snapshot.  
- Force-stop may temporarily disable package receivers on ColorOS until the app is opened again.

## Out of scope (later Phase 5)

Schedule comparison, ICS export, image export, unpaid breaks.
