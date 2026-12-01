# Google Play release gate matrix (Phase 7 + F4 prep)

**Baseline Phase 6.1:** `8f8e99668751f668d04be26134d0be9bec147dc2`  
**Option F code baseline:** `a2be889dbc1ec0ef97c9ad0b8eeb5642f7dfb3fa`  
**Phase 7 tip:** `6e3ea8836b2637346f24ee890d243ab9df1b5f59`  
**Updated:** 2026-12-01 (F4 advertising activation **preparation**)

Legend: **Dev blocker** = stop coding toward release; **Prod blocker** = block store submission / production ads; **Nonblocking** = accepted condition / follow-up.

## Implementation status matrix

| Item | Already implemented | Verified | Requires correction | External confirmation | Owner action |
|------|---------------------|----------|---------------------|----------------------|--------------|
| Yandex Ads 8.7.0 + manual init + auto-init prevention | Yes | QA native compile + deps graph | — | — | — |
| Location consent denied; no location permission | Yes | Manifest / code policy docs | — | — | — |
| Sticky banners + share/launch interstitial policy | Yes | Phase 5.13 physical (demo) | — | — | Enable GP channel (F4 flip) |
| RuStore production units `-1`…`-6` | Yes | Prior RuStore work | — | — | Preserve |
| GP units `-7`…`-12` configured in code | Yes | Source + validators | — | — | — |
| **Yandex cabinet unit types `-7…-12`** | Configured | **Owner PASS 2026-12-01** (banner×4 + interstitial×2, Max CPM) | — | — | Recorded |
| `optionalAdsEnabled=false` on Play | Yes | `store.ts` + validators | Flip only after owner approve | — | **Approve F4 flip** |
| First-party consent / withdrawal / wipe | Yes | Phase 4–5.13 | — | Counsel optional | — |
| Regional modes STANDARD / CONSENT / UNKNOWN Option F | Yes | F1 Jest + F2 OPPO RU/DE | — | Counsel on EEA optional | — |
| F4 refuse→serve + `setUserConsent(false)` | Yes (product default) | F2 demo + Jest | — | Commercial fill empirical | Flip channel separately |
| F3 country signal | Proposal only | Docs | **Not integrated** | — | Deferred |
| app-ads.txt on forest-music.ru | Yes (shared) | HTTP 200 | — | — | Do not wipe |
| Privacy policy Landing RU/EN | Yes | Live HTTPS 200 | — | — | Paste in Console |
| ASO + store asset plan | Phase 7 | Docs | Produce feature graphic / framed shots | — | Listing |
| Data Safety draft (ads-off vs monetized) | Yes | Docs | Use **monetized** answers when shipping ads-on AAB | Vendor pages | Console submit |
| Network packet capture | Procedure exists | **NOT PASS** | Optional | — | Optional |
| Production signing | Plugin + owner guide | **SKIPPED** without props | Provide props | — | `SIGNING_SETUP_OWNER.md` |
| Production AAB | Not built | — | After signing (+ after ads flip if monetized first) | — | Approve |
| Checkpoint B / B-05 formal | Eng. fixed | Automated | Optional Codex later | — | Optional |
| ICS import / process-death cache / full widget picker | Partial | See Phase 5.13 | — | — | Optional |

## Carry-forward gates

| Gate | Class | Notes |
|------|-------|-------|
| Owner F4 channel flip (`optionalAdsEnabled`) | **Prod blocker for monetization** | Prep complete; **not flipped** in F4 prep |
| Console Ads=Yes + Data Safety for monetized AAB | **Prod blocker for monetized listing** | `PLAY_CONSOLE_OWNER_ANSWERS_RU.md` |
| Production signing + AAB | **Prod blocker** for binary upload | Separate from policy prep |
| Feature graphic + framed screenshots | **Prod blocker** for complete listing | Phase 7 plan |
| Cabinet `-7…-12` types | **Closed PASS** | Owner 2026-12-01 |
| Packet capture | **Nonblocking** if Data Safety vendor-honest | Remains NOT PASS |
| Commercial NPA fill proof | **Nonblocking** for go decision | Demo ≠ commercial |
| F3 / paid CMP | **Nonblocking** / not required | Deferred |
| B-05 formal Codex | **Governance only** | Not shortest-path ads blocker |

## Do not reopen without evidence

Accepted Phase 5–7 feature/listing prep stays closed unless a concrete regression appears. Feature development remains frozen; F4 prep does not add product features.
