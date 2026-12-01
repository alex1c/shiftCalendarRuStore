# Phase 6.2 — Privacy publication and advertising release preparation

**Verdict: PHASE 6.2 COMPLETE — PRIVACY PUBLICATION AND ADVERTISING ACTIVATION GATES PREPARED.**

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `8f8e99668751f668d04be26134d0be9bec147dc2` |
| App final SHA | `725ea201469f9dd851b99a2acd7a01bd432c4b53` |
| ForestMusicLanding | `771e89841c8dc9619b4b7fbcd79b3dd6d21b45ed` |
| Deploy | [Actions run 46666189876](https://github.com/alex1c/ForestMusicLanding/actions/runs/46666189876) **success** |
| Codex | **Not invoked** |
| Production ads / AAB / upload | **Not enabled / not built / not uploaded** |

## Privacy publication status

| URL | HTTP | Content |
|-----|------|---------|
| https://forest-music.ru/privacy/shiftcalendar/ | **200** | EN policy; package; Yandex Ads/AppMetrica; consent/withdrawal; shared-file limits |
| https://forest-music.ru/privacy/shiftcalendar/ru.html | **200** | RU policy; `lang=ru` |
| https://forest-music.ru/privacy/ | **200** | Directory card links to shiftcalendar |
| https://forest-music.ru/privacy/privacy.css | **200** | Shared privacy center styles |
| https://forest-music.ru/app-ads.txt | **200** | Unchanged; includes `yandex.com` / `yango-ads.com` `330008077` DIRECT |

Hexonica and other privacy pages preserved. Shared `app-ads.txt` not overwritten.

App wiring: Google Play `privacyPolicyUrl` → Landing URL; `privacyPolicyUrlStatus: 'published'`. RuStore keeps legacy GitHub Pages URL until owner migrates that channel. `optionalAdsEnabled` remains **false** on Play.

## Regional advertising readiness

| Mode | Status |
|------|--------|
| `STANDARD_AD_SUPPORTED` | RuStore only; unchanged |
| `CONSENT_REQUIRED` | Explicit EEA/UK/CH/BR (and Play+RU fallback) |
| `UNKNOWN_REGION_RESTRICTED` | Default Play without explicit region; **distinct mode label**; serving gates require durable ads grant (Option A eligibility after consent) |
| Channel gate | Play `optionalAdsEnabled=false` — no production ad requests until owner flip |
| Init before consent | Remains blocked (prior Phase 3.x device evidence + code gates) |
| Refusal / withdrawal | Effective; independent ads vs analytics purposes |
| NPA after refusal | **Not** enabled (unverified vendor support) |

## Advertising block verification (source)

| Placement | Unit | Source |
|-----------|------|--------|
| Calendar banner | `R-M-20020358-7` | `yandexAdsGooglePlayProduction` |
| Today | `R-M-20020358-8` | same |
| Statistics | `R-M-20020358-9` | same |
| Other banners | `R-M-20020358-10` | same |
| Share interstitial | `R-M-20020358-11` | same |
| Launch interstitial | `R-M-20020358-12` | same |

**Cabinet verification:** owner action — **not invented** in this phase. Types/fill remain external confirmation.

## Data Safety readiness

Owner-facing Russian answers: `PLAY_CONSOLE_OWNER_ANSWERS_RU.md`.  
Drafts updated: `DATA_SAFETY_DRAFT.md`, inventory cross-links. Device IDs / AAID / approximate location stay **owner VERIFY** against vendor guides for 8.7.0 / 8.5.1.

## Bounded network QA procedure (OPPO CPH2687RU)

**Status:** procedure prepared; packet capture remains **NOT PASS** (no capture executed in 6.2).

### Tooling (minimum)

| Layer | Preferred | Owner interaction |
|-------|-----------|-------------------|
| Standalone QA APK | Existing `scripts/build-qa-apk.ps1` + installed QA package | Install/clear via ADB if needed |
| Logcat | `adb logcat` filtered `YandexAds\|AppMetrica\|ReactNativeJS` | USB debugging on |
| DNS / connections | Android Private DNS logging **or** `adb shell dumpsys connectivity` / per-app network stats if OEM exposes | Accept metadata-only if no proxy |
| Packet capture | Optional **device-local** capture (e.g. PCAPdroid / similar user-space) **without** installing a system MITM CA into production configs | Owner installs one capture app on the **QA** device only |
| Metro / emulator | **Not required / not used** | — |
| Production TLS bypass | **Forbidden** | — |

Do not spend extended time debugging VPN/proxy. If capture app cannot be installed quickly, stop and record DNS + logcat + SDK init evidence only.

### Scenarios (one pass each)

| # | Scenario | How | Expected evidence layers |
|---|----------|-----|---------------------------|
| 1 | Cold launch before consent | Fresh data; open app; do not grant | No ads init log lines; no ad unit requests; DNS may still show OEM noise — attribute only app/SDK hosts if identifiable |
| 2 | Consent refusal | `EXPO_PUBLIC_PRIVACY_REGION=EEA` QA build; decline optional | No MobileAds init; channel remains gated |
| 3 | Unknown-region restricted | Default Play / `privacyRegion=UNKNOWN`; no grant | Same as consent-required gates; mode label UNKNOWN |
| 4 | Consent grant | Grant ads (+/− analytics) | Init + possible Yandex hosts **after** grant; still gated if Play channel off unless QA demo override |
| 5 | Consent withdrawal | Privacy settings → deny ads | Further load/show stopped; `setUserConsent(false)` path |
| 6 | Data deletion | In-app wipe | Local clear; optional SDKs disabled first; shared files not recalled |
| 7 | Widget refresh | Update widget with ads denied | Widget snapshot path; **no** ads initialization for widget alone |

### Evidence discipline

| Layer | Proves | Does **not** prove |
|-------|--------|--------------------|
| SDK init logs | Code called initialize / consent APIs | Absence of all network |
| Logcat | Partial SDK chatter | Complete traffic inventory |
| DNS / connections | Hostnames contacted | Payload / purpose |
| Packet capture | Bytes on wire (metadata or decrypted only with QA trust cert) | Full plaintext without MITM |

**Encrypted traffic limitation:** HTTPS payloads are opaque without a trusted QA-only MITM cert. Prefer metadata + honest Data Safety over insecure production TLS changes.

## Remaining owner actions

1. Confirm Live privacy URLs in Play listing when creating the app.  
2. Verify Yandex cabinet creative **types** for `-7…-12`.  
3. Confirm Data Safety / Ads / AAID answers (`PLAY_CONSOLE_OWNER_ANSWERS_RU.md`).  
4. Run or assist bounded OPPO network procedure; attach evidence.  
5. Approve flipping `optionalAdsEnabled` (Phase 7+ / later activation) — **not** done in 6.2.  
6. Optional: migrate RuStore privacy link from GitHub Pages to Landing.  
7. Supply production signing properties when ready for AAB.

## Remaining release blockers

See `GOOGLE_PLAY_RELEASE_GATE_MATRIX.md`. Headline: B-05 formal accept; network capture for strong “no undeclared transmission” claims; Console declarations; signing; AAB; owner ads enable.

## Automated gates (this phase)

| Gate | Result |
|------|--------|
| Jest | **79** suites / **582** tests — exit **0** (`docs/google-play/evidence/phase-6.2-jest.txt`) |
| `validate-release-config --store=googleplay` | PASS (signing SKIPPED) |
| `validate-release-config --store=rustore` | PASS (signing SKIPPED) |
| Emulator / APK rebuild | Not run (docs + config only) |

## Addendum — monetization geography (same phase)

See `MONETIZATION_GEOGRAPHY_INVESTIGATION.md` and `evidence/phase-6.2-vpn/`.

- Yandex 8.7.0: **no** UMP-like GDPR applicability API; optional TCF `IABTCF_gdprApplies` via certified CMP only.
- NPA / contextual-without-consent: **not** verified as product or EU safe harbor.
- Owner policy codified: `FORESTMUSIC_ADS_MONETIZATION_POLICY.md`.
- Recommended Yandex strategy: **Option F** (`YANDEX_ADS_IMPLEMENTATION_STRATEGY.md`) — availability-first; UNKNOWN ≠ kill ads; UNKNOWN ≠ consent-free personalization. Awaiting F0 approval before F1 code / production ads.
- OPPO VPN: RU baseline captured; DE/US/TR require owner VPN exits (`OWNER_VPN_MATRIX.md`).

## Restrictions honored

No Codex, emulator, paid CMP/GeoIP, production ads activation, production AAB, Play upload, main merge, or Phase 7 auto-start.
