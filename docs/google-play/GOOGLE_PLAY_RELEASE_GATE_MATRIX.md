# Google Play release gate matrix (Phase 7)

**Baseline Phase 6.1:** `8f8e99668751f668d04be26134d0be9bec147dc2`  
**Option F code baseline:** `a2be889dbc1ec0ef97c9ad0b8eeb5642f7dfb3fa`  
**Updated:** 2026-12-01 (Phase 7 — store listing & release prep)

Legend: **Dev blocker** = stop coding toward release; **Prod blocker** = block store submission / production ads; **Nonblocking** = accepted condition / follow-up.

## Implementation status matrix

| Item | Already implemented | Verified | Requires correction | External confirmation | Owner action |
|------|---------------------|----------|---------------------|----------------------|--------------|
| Yandex Ads 8.7.0 + manual init + auto-init prevention | Yes | QA native compile + deps graph | — | — | — |
| Location consent denied; no location permission | Yes | Manifest / code policy docs | — | — | — |
| Sticky banners + share/launch interstitial policy | Yes | Phase 5.13 physical (demo) | — | Fill with production units on device | Enable GP channel later (F4) |
| RuStore production units `-1`…`-6` | Yes | Prior RuStore work | — | — | Preserve |
| GP units `-7`…`-12` configured in code | Yes | Source + validators | — | Cabinet block **types** | Verify in Yandex cabinet |
| `optionalAdsEnabled=false` on Play | Yes | `store.ts` + validators | Flip only after F4 gates | — | Approve enable |
| First-party consent / withdrawal / wipe | Yes | Phase 4–5.13 | — | Counsel optional | — |
| Regional modes STANDARD / CONSENT / UNKNOWN Option F | Yes | F1 Jest + F2 OPPO RU/DE QA accepted | — | Counsel on EEA/NPA optional | Ads channel still owner flip |
| F2 NPA-after-refuse QA flag | Yes (QA-only embed) | F2 device PASS (demo) | — | Commercial fill | Keep out of production extras |
| F3 country signal | Proposal only | `OPTION_F_F3_COUNTRY_SIGNAL.md` | **Not integrated** | Owner approve Worker | **Deferred** — not required for publish |
| app-ads.txt on forest-music.ru | Yes (shared) | HTTP 200 on 2026-12-01 (rechecked Phase 7) | Append only if required | Yandex if new rows needed | Do not wipe file |
| Privacy policy Landing RU/EN | Yes | Live HTTPS 200 (Phase 7 recheck) | — | — | Paste URL in Console |
| Play privacy URL status | **published** | Landing | — | — | Paste in listing |
| ASO copy (10 locales) | Yes | `ASO_DRAFT.md` Phase 7 | Owner wording tweaks | — | Paste in Console |
| Store screenshot plan + feature graphic brief | Plan ready | `STORE_ASSET_PLAN.md` | Produce graphic + framed shots | — | Design / capture |
| Play 512 icon candidate | `assets/icon_gpt512.png` | 512×512 file present | Owner confirm upload | — | Upload |
| Data Safety draft + RU owner answers | Yes | Docs | Align Console with **uploaded** AAB | Vendor Data Safety | Console submit |
| Network packet capture | Procedure in Phase 6.2 report | **NOT PASS** | Optional OPPO procedure | Tooling | Assist capture if claiming zero undeclared tx |
| Production signing | Plugin + owner guide | **SKIPPED** without props | Provide signing properties | — | `SIGNING_SETUP_OWNER.md` |
| Production AAB | Not built Phase 7 | — | Build after signing | — | Approve |
| Release identity `1.1.0` / VC `4` | Code bumped Phase 7 | Automated metadata tests | Owner confirm VC free | RuStore next ≥ 5 after Play ships 4 | Confirm |
| Checkpoint B / B-05 formal accept | Eng. fixed | Automated; not formal | Optional Codex later | Independent accept | Accept or publish with documented conditions |
| Process-death export cache FS | Code present | Physical **NOT VERIFIED** | Optional debuggable QA | — | Optional |
| ICS external calendar import | Export OK | Import **NOT VERIFIED** | — | Calendar app | Optional |
| Widget picker full matrix | Providers + wipe OK | Partial physical | Owner picker actions | — | Optional |

## Carry-forward gates

| Gate | Class | Notes |
|------|-------|-------|
| B-05 formal acceptance | **Governance** for “Checkpoint B closed” claim; **not** shortest-path publish blocker if conditions stay documented | Engineering closed; no Codex in Phase 7 |
| Process-death native cache FS evidence | **Nonblocking** | Sandbox/`run-as` limit on release QA |
| ICS external calendar import | **Nonblocking** | File share verified |
| Full widget picker reconfigure matrix | **Nonblocking** | Hosted widgets + wipe verified |
| Network packet capture | **Prod blocker** only for strong “no undeclared transmission” claims; **not** hard blocker if Data Safety stays vendor-honest | Remains NOT PASS |
| Final privacy policy live URL | **Closed for publication** | Live; listing paste still owner Console step |
| Final Data Safety / Ads / AAID declarations | **Prod blocker** | Match **ads-off** AAB first; see Console checklist |
| Production signing properties | **Prod blocker** for release AAB | Follow `SIGNING_SETUP_OWNER.md` |
| Final AAB verification | **Prod blocker** | Not started (explicitly out of Phase 7) |
| Feature graphic + framed screenshots | **Prod blocker** for complete listing | Brief ready; assets not produced |
| Enable Play `optionalAdsEnabled` | **Prod blocker for monetization only (F4)** | Parallel track; first publish may stay ads-off |
| Paid CMP | **Not required** for Yandex-only launch | Becomes prod blocker only if AdMob personalized EEA/UK/CH added |
| GeoIP / GPS / F3 | **Deferred** | Not on publish critical path |

## Do not reopen without evidence

Accepted Phase 5 feature sets (templates, salary Checkpoint B math, widgets architecture, export ownership engineering, RuStore ads policy) stay closed unless a concrete regression appears. Feature development frozen as of Phase 7.
