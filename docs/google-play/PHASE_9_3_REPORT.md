# Phase 9.3 — Google UMP + Yandex implementation report

**Date:** 2026-12-02  
**Branch:** `feature/google-play-adaptation`  
**App baseline:** `5c6d296`  
**DevTools baseline:** `84726ed`  
**App HEAD (report):** `47e6477` (implementation `1f5fe24`)  
**DevTools:** `9c2c565`

## Verdict

Google UMP is wired as the **primary Play regional consent** path with Yandex remaining the only ad-serving SDK. RuStore STANDARD is unchanged (no UMP). Owner must still supply a real AdMob `APPLICATION_ID` and publish Privacy & messaging with Yandex as partner before live Google forms work.

## What shipped

| Area | Change |
|------|--------|
| Native | `modules/google-ump-consent` — standalone `user-messaging-platform:3.2.0`, TCF read, gather / privacy options / debug reset |
| Plugin | `plugins/withGoogleUmpPlayOnly.js` — Play-only AdMob APPLICATION_ID meta; no invented ids; RuStore strips meta |
| Policy | `src/privacy/ump/ump-policy.ts` — status/TCF → `adsAllowed` + `setUserConsent` |
| Bootstrap | `src/privacy/ump/ump-bootstrap.ts` before Yandex gates; QA `EXPO_PUBLIC_UMP_DEBUG_GEOGRAPHY` |
| Consent | Play `usesGoogleUmp`; analytics-only first-party modal; no Play ads kill switch |
| UI | Privacy options entry; managed-ads help; missing APPLICATION_ID notice |
| i18n | All 10 locales: `umpPrivacyOptions`, `umpAdsManagedHelp`, `umpAdmobIdMissing` |
| Owner docs | `docs/google-play/ADMOB_UMP_OWNER_GUIDE_RU.md` (RU step-by-step, no invented IDs) |
| DevTools | `forestMusicDevTools/playbooks/GOOGLE_UMP_YANDEX.md` — preferred reusable architecture |
| Plan | `UMP_YANDEX_INTEGRATION_PLAN.md` marked implemented |

## Consent mapping (implemented)

- **NOT_REQUIRED** → ordinary ads, `setUserConsent(true)`
- **REQUIRED** (form outstanding, `canRequestAds` false) → wait for Google form
- **OBTAINED** → serve; personalization only from TCF purpose 1+4 + Yandex AC `1033`
- **UNKNOWN** → reuse prior `canRequestAds` when present; else serve + `setUserConsent(false)`
- UMP unavailable / network failure → same honest fallback (not consent-free proof)
- Analytics independent; analytics persist does not remap UMP `setUserConsent`

## Missing owner values (exact)

| Value | Status |
|-------|--------|
| `EXPO_PUBLIC_ADMOB_APPLICATION_ID` / `expo.extra.admobApplicationId` | **MISSING** — empty in `app.json` |
| AdMob GDPR Privacy & messaging message **Published** | **OWNER ACTION** |
| Yandex enabled in AdMob advertising partners (verify AC **1033**) | **OWNER ACTION** |
| Play Console Ads + Data safety declarations aligned | **OWNER ACTION** |

Implementation continued with fallback until these are provided. **Do not invent** application IDs.

## Tests run

| Suite | Result |
|-------|--------|
| `tests/privacy/ump-policy.test.ts` | statuses, TCF personalization, UNKNOWN reuse/fallback, unavailable, analytics out-of-band |
| `tests/privacy/consent.test.ts` | Play UMP overlay; RuStore without UMP; analytics-only pending |
| `tests/privacy/regional-ads-policy.test.ts` | engine baseline retained; UMP overlay documented |
| `tests/plugins/google-ump-play-only.test.ts` | no invented AdMob id; store resolution |
| Full `npm test` | **621 passed** / 87 suites |
| `npm run typecheck` | **pass** |
| `npm run lint` | **pass** (0 errors; pre-existing warnings) |

## OPPO physical QA prep (no routine emulator)

Package: `com.calculatorplatform.shiftcalendar.qa`

1. Rebuild QA APK **after** owner APPLICATION_ID (or with empty id to validate fallback) + clean prebuild Play flavor.
2. Install on OPPO; enable VPN exit in EEA and outside EEA.
3. QA env: `EXPO_PUBLIC_UMP_DEBUG_GEOGRAPHY=EEA` then `NOT_EEA` (QA embed only).
4. Matrix:
   - Form accept / refuse personalization
   - Privacy options withdrawal when required
   - Airplane / UMP update failure (previous-session reuse)
   - Cold start UNKNOWN path
   - Analytics off + ads still serving
   - RuStore build: no UMP meta / no Google form
5. Confirm Yandex init ordering: UMP gather → `setUserConsent` → initialize.
6. No release AAB in this phase.

## Restrictions honored

No custom GeoIP, GPS, paid CMP, new product features, release AAB, Codex checkpoint, merge, or publication.

## Commit SHA / push

| Repo | Commit | Push |
|------|--------|------|
| `shiftCalendarRuStore` | impl `1f5fe24`; HEAD includes this report | pushed with HEAD |
| `forestMusicDevTools` | `9c2c565` (v1.3.0) | pushed with HEAD |
