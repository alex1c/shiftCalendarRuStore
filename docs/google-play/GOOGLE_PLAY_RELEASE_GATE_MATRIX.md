# Google Play release gate matrix (Phase 6.2)

**Baseline Phase 6.1:** `8f8e99668751f668d04be26134d0be9bec147dc2`  
**Updated:** 2026-12-01 (Phase 6.2)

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
| Regional modes STANDARD / CONSENT / UNKNOWN Option F | Yes | F1 Jest; UNKNOWN notice + consent false default | F2 NPA-after-refuse QA pending | Counsel on EEA/NPA | Run `OPTION_F_F2_OPPO_QA.md` |
| app-ads.txt on forest-music.ru | Yes (shared) | HTTP 200 on 2026-12-01 | Append only if required | Yandex if new rows needed | Do not wipe file |
| Privacy policy Landing RU/EN | Yes | Live HTTPS 200 | — | — | Use in Play listing |
| Play privacy URL status | **published** | Landing deploy `771e898` / run `46666189876` | — | — | Paste URL in Console |
| Data Safety draft + RU owner answers | Yes | Docs | Align Console with vendor pages | Vendor Data Safety | Console submit |
| Network packet capture | Procedure in Phase 6.2 report | **NOT PASS** | Run OPPO procedure | Tooling | Assist capture app if needed |
| Production signing | Config path exists | **SKIPPED** without props | Provide signing properties | — | Supply credentials |
| Production AAB | Not built this phase | — | Build in later phase | — | Approve |
| Checkpoint B / B-05 formal accept | Eng. fixed | Automated; not formal | Codex pre-release checkpoint | Independent accept | Accept B-05 |
| Process-death export cache FS | Code present | Physical **NOT VERIFIED** | Optional debuggable QA | — | Optional |
| ICS external calendar import | Export OK | Import **NOT VERIFIED** | — | Calendar app | Optional import |
| Widget picker full matrix | Providers + wipe OK | Partial physical | Owner picker actions | — | Optional |

## Carry-forward gates

| Gate | Class | Notes |
|------|-------|-------|
| B-05 formal acceptance | **Prod blocker** (for claimed export-lifecycle acceptance) | Engineering closed; consolidated Codex checkpoint later — **no Codex in 6.2** |
| Process-death native cache FS evidence | **Nonblocking** acceptance condition | Sandbox/`run-as` limit on release QA |
| ICS external calendar import | **Nonblocking** | File share verified |
| Full widget picker reconfigure matrix | **Nonblocking** | Hosted widgets + wipe verified |
| Network packet capture | **Prod blocker** for “no undeclared transmission” claims; **not** a hard blocker for AAB build if Data Safety stays vendor-honest | Remains NOT PASS |
| Final privacy policy live URL | **Closed for publication** | Live; listing paste still owner Console step |
| Final Data Safety / Ads / AAID declarations | **Prod blocker** | Owner answers prepared (`PLAY_CONSOLE_OWNER_ANSWERS_RU.md`) |
| Production signing properties | **Prod blocker** for release AAB | Currently SKIPPED |
| Final AAB verification | **Prod blocker** | Not started |
| Enable Play `optionalAdsEnabled` | **Prod blocker** for monetization | Explicit owner flip after cabinet + network |
| Paid CMP | **Not required** for Yandex-only launch | Becomes prod blocker only if AdMob personalized EEA/UK/CH added |
| GeoIP / GPS | **Not approved** | Remains out of scope |

## Do not reopen without evidence

Accepted Phase 5 feature sets (templates, salary Checkpoint B math, widgets architecture, export ownership engineering, RuStore ads policy) stay closed unless a concrete regression appears.
