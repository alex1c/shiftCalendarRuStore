# Google Play release gate matrix (Phase 6.1)

**Baseline:** `87ad88e2202998a8cd4672be454528a6ba02fa3f`  
**Updated:** 2026-12-01

Legend: **Dev blocker** = stop coding toward release; **Prod blocker** = block store submission / production ads; **Nonblocking** = accepted condition / follow-up.

## Implementation status matrix

| Item | Already implemented | Verified | Requires correction | External confirmation | Owner action |
|------|---------------------|----------|---------------------|----------------------|--------------|
| Yandex Ads 8.7.0 + manual init + auto-init prevention | Yes | QA native compile + deps graph | — | — | — |
| Location consent denied; no location permission | Yes | Manifest / code policy docs | — | — | — |
| Sticky banners + share/launch interstitial policy | Yes | Phase 5.13 physical (demo) | — | Fill with production units on device | Enable GP channel later |
| RuStore production units `-1`…`-6` | Yes | Prior RuStore work | — | — | Preserve |
| GP units `-7`…`-12` configured in code | Yes | Source + validators | — | Cabinet block **types** | Verify in Yandex cabinet |
| `optionalAdsEnabled=false` on Play | Yes | `store.ts` + validators | Flip only after gates | — | Approve enable |
| First-party consent / withdrawal / wipe | Yes | Phase 4–5.13 | — | Counsel optional | — |
| Regional modes STANDARD / CONSENT / UNKNOWN | Yes | Unit tests + docs | NPA/US scaffolds remain inactive | Counsel on US/LGPD | — |
| app-ads.txt on forest-music.ru | Yes (shared) | HTTP 2026-12-01 | Append only if required | Yandex if new rows needed | Do not wipe file |
| Privacy policy drafts RU/EN | Yes | Drafts in `docs/legal/` | Publish + Landing wiring | — | Publish URL |
| Play privacy URL | Planned | `PLANNED_PRIVACY_POLICY_URL` | Point live after publish | — | Landing deploy |
| Data Safety draft | Yes | Draft | Align Console with SDK 8.7.0 | Vendor Data Safety pages | Console submit |
| Network packet capture | Procedure only | **NOT PASS** | Run bounded OPPO procedure | Tooling | Assist VPN/proxy if needed |
| Production signing | Config path exists | **SKIPPED** without props | Provide signing properties | — | Supply credentials |
| Production AAB | Not built this phase | — | Build in later phase | — | Approve |
| Checkpoint B / B-05 formal accept | Eng. fixed | Automated; not formal | Codex pre-release checkpoint | Independent accept | Accept B-05 |
| Process-death export cache FS | Code present | Physical **NOT VERIFIED** (no `run-as`) | Optional debuggable QA | — | Optional |
| ICS external import | Export OK | Import **NOT VERIFIED** | — | Calendar app | Optional import |
| Widget picker full matrix | Providers + wipe OK | Partial physical | Owner picker actions | — | Optional |

## Carry-forward gates

| Gate | Class | Notes |
|------|-------|-------|
| B-05 formal acceptance | **Prod blocker** (for claimed export-lifecycle acceptance) | Engineering closed; consolidated Codex checkpoint later — **no Codex in 6.1** |
| Process-death native cache FS evidence | **Nonblocking** acceptance condition | Sandbox/`run-as` limit on release QA |
| ICS external calendar import | **Nonblocking** | File share verified |
| Full widget picker reconfigure matrix | **Nonblocking** | Hosted widgets + wipe verified |
| Network packet capture | **Prod blocker** for “no undeclared transmission” claims; **not** a hard blocker for AAB build itself if Data Safety stays vendor-honest | Remains NOT PASS |
| Final privacy policy live URL | **Prod blocker** for Play listing / ads | Drafts ready; unpublished |
| Final Data Safety / Ads / AAID declarations | **Prod blocker** | Draft ready; owner Console |
| Production signing properties | **Prod blocker** for release AAB | Currently SKIPPED |
| Final AAB verification | **Prod blocker** | Not started |
| Enable Play `optionalAdsEnabled` | **Prod blocker** for monetization | Explicit owner flip |
| Paid CMP | **Not required** for Yandex-only launch | Becomes prod blocker only if AdMob personalized EEA/UK/CH added |
| GeoIP / GPS | **Not approved** | Remains out of scope |

## Do not reopen without evidence

Accepted Phase 5 feature sets (templates, salary Checkpoint B math, widgets architecture, export ownership engineering, RuStore ads policy) stay closed unless a concrete regression appears.
