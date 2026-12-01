# Phase 6.1 — Google Play release readiness and monetization

**Verdict: PHASE 6.1 COMPLETE — GOOGLE PLAY RELEASE AND MONETIZATION DECISION READY.**

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `87ad88e2202998a8cd4672be454528a6ba02fa3f` |
| Final docs SHA | recorded in delivery message after push |
| Codex | **Not invoked** |
| Production ads / AAB / upload | **Not enabled / not built / not uploaded** |

## Readiness assessment

The app already has a practical Play monetization path: Yandex Mobile Ads **8.7.0**, configured GP units `-7`…`-12`, interstitial/banner policy matching the owner model, first-party consent architecture, RuStore STANDARD preserved, Play ads **channel still disabled**. Physical OPPO QA (Phase 5.13) is acceptable with conditions. Remaining work is mostly **publication, Console declarations, signing, bounded network evidence, and an explicit owner flip** of Play ads — not a redesign.

## Implementation review (concise)

| Area | Finding |
|------|---------|
| `docs/google-play/` | Strong prior coverage (`REGIONAL_ADS_POLICY`, `YANDEX_CONSENT_BEHAVIOR`, `DATA_*`, ads QA). This phase adds decision + gate matrix rather than duplicating. |
| `docs/legal/` | RU/EN privacy drafts + ToU drafts exist; privacy unpublished. |
| `src/privacy/` | Regional modes + consent persist/withdraw/wipe implemented. |
| `src/config/` | Store channel gates; GP `optionalAdsEnabled=false`. |
| Ads controllers | Share-return + launch 10–15 + cooldown; protected screens. |
| Analytics | Optional AppMetrica; independent purpose. |
| Native SDK | Manual init; location consent false; Yandex Maven plugin. |
| Validators | Enforce GP ads disabled + unit map present. |
| Permissions | No location for ads; AAID via Play Services identifier lib. |
| app-ads.txt | Live shared ForestMusic file includes Yandex DIRECT `330008077`. |
| forestMusicDevTools | Playbooks (`GOOGLE_PLAY_PUBLICATION`, privacy center) — reuse process, not copy foreign legal claims. |
| ForestMusicLanding | Hosts `public/app-ads.txt` + privacy center structure — target publish path for Shift Calendar. |
| bloodPressureDiaryRuStore | Ads config layering pattern already adapted; do not copy BP legal text. |

Full status columns: see `GOOGLE_PLAY_RELEASE_GATE_MATRIX.md`.  
Launch recommendation: see `MONETIZATION_LAUNCH_DECISION.md`.

## Advertising / CMP / region (summary)

- **Demand:** Yandex-only. AdMob revenue-reporting AppMetrica adapters ≠ Google advertising demand.
- **Google-certified CMP:** **Not required** for current Yandex-only configuration (Google rule targets Google publisher products). Checked 2026-12-01 via [AdMob CMP help](https://support.google.com/admob/answer/13554116?hl=en) and [EU User Consent Policy help](https://www.google.com/about/company/user-consent-policy-help/).
- **Still required:** First-party consent + `setUserConsent` for EEA/CH (Yandex GDPR docs); Play UNKNOWN stays consent-required serving.
- **Recommended:** Option A in monetization decision — enable Play ads later under CONSENT_REQUIRED/UNKNOWN gates after privacy URL is live; no paid CMP; no GeoIP/GPS.

## Data inventory / Data Safety

Updated `DATA_INVENTORY.md` and `DATA_SAFETY_DRAFT.md` for shipped SDK versions (**Ads 8.7.0**, AppMetrica analytics **8.5.1**), exports (PDF/PNG/ICS/compare), widgets, and CMP posture. Local schedules/salary/profiles remain **on-device** unless the user exports/shares. Vendor transmission only after optional purposes (or embedded ads SDK diagnostics when ads initialize).

### Play Console declaration drafts (owner confirms)

| Declaration | Draft |
|-------------|--------|
| Ads | Yes (contains ads) when shipping with ads channel on |
| Advertising ID | Yes — used by Yandex Ads / analytics per vendor; honor OS opt-out |
| Data Safety | Follow updated draft; approximate location **VERIFY** (IP) before asserting |
| Target audience | 18+ / not directed to children |
| Content rating | Questionnaire as utility/productivity calendar (no user UGC) |
| App access | All features available without login |
| Account deletion | N/A (no accounts); provide data deletion contact + in-app local clear |

## Privacy policy publication candidates

| Locale | Path | Canonical URL |
|--------|------|---------------|
| RU | `docs/legal/privacy-policy-ru.draft.md` | `https://forest-music.ru/privacy/shiftcalendar/` |
| EN | `docs/legal/privacy-policy-en.draft.md` | same (locale switch per Landing center) |

**Do not publish in this phase.** Required later steps (owner/Landing):

1. Copy finalized RU/EN into ForestMusicLanding privacy center for `shiftcalendar`.
2. Set effective date; link Yandex Ads + AppMetrica policies.
3. Switch Play `privacyPolicyUrlStatus` from planned → published when live.
4. Keep RuStore published Pages URL until migration completes (or dual-link deliberately).

Drafts updated to mention PNG/ICS/compare/widgets and Yandex-only CMP posture.

## Network verification preparation (bounded)

**Status today:** packet capture **NOT PASS**.

### Minimum procedure (OPPO `6af40c5`, QA or Play debug build)

1. Install store-channel build under test; clear app data.
2. Optional: system Private DNS logging **or** owner-approved local VPN/proxy (mitmproxy/HTTP Toolkit). Do **not** ship insecure TLS bypass in production.
3. Scenarios (one pass each): cold launch **before** consent; CONSENT_REQUIRED refusal (`EXPO_PUBLIC_PRIVACY_REGION=EEA`); UNKNOWN restricted (default Play); consent granted; withdrawal; Delete All Data; force widget refresh with ads purpose denied.
4. Record four evidence layers separately — never equate them:

| Layer | What it shows | Limitation |
|-------|---------------|------------|
| SDK init logs | `MobileAds.initialize` / consent calls | Absence ≠ no network |
| Logcat | App/SDK verbose hints | Incomplete; OEM noise |
| DNS / connection list | Hostnames contacted | No payload |
| Packet capture | Bytes on wire | HTTPS encrypted; need proxy trust **or** accept metadata-only |

### Owner assistance required

- Approve one capture tool and install trust cert **only on the QA device** if payload inspection is required.
- Or accept **DNS/connection metadata + SDK/logcat** as interim evidence while Data Safety stays conservative (“shared with Yandex when ads/analytics run”).

Do not spend extended time debugging VPN infrastructure in-phase.

## Phase 6.2 — minimal implementation plan (do not start now)

1. Owner publishes privacy RU/EN on Landing; mark Play privacy URL live.
2. Owner verifies Yandex cabinet types for `-7`…`-12`.
3. Flip `optionalAdsEnabled` for Google Play + validator expectations; rebuild QA/Play artifact.
4. Run bounded network procedure on OPPO; attach evidence.
5. Fill Play Console Data Safety / Ads / AAID from updated drafts.
6. Production signing + AAB verify (no upload until owner says).
7. Keep B-05 for consolidated pre-release Codex checkpoint (out of 6.2 coding unless owner orders).

## Restrictions honored

No Codex, emulator, new features, paid services, production ads activation, AAB upload, main merge, or privacy website deployment in this phase.
