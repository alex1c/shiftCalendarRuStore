# Phase 9.7 — Final release readiness and documentation freeze

**Branch:** `feature/google-play-adaptation`  
**Baseline:** Phase 9.6 `553a8ee` / docs tip `3506696` accepted  
**Feature freeze:** no new features; no ads architecture redesign; no dependency upgrades

## Final SHA

**`b9bcca668503d2d0cf80eebec61c723619865853`** (Phase 9.7 docs/QA tip on `feature/google-play-adaptation`).  
Implementation remains Phase 9.6 `553a8ee`; this phase is documentation + QA + narrowly scoped privacy/Console alignment.  
**Landing:** `9ce82e4031d71c21247646071bcf55caf9b0799f` · deploy run `47155964221` **success**.

## Changed files (app repo)

- `docs/google-play/PHASE_9_7_REPORT.md`
- `docs/google-play/PHASE_9_7_RELEASE_GATE_MATRIX.md`
- `docs/google-play/EXTERNAL_COMPLIANCE_RISKS_9_7.md`
- `docs/google-play/DATA_SAFETY_DRAFT.md` (rewritten for 9.5/9.6)
- `docs/google-play/PLAY_CONSOLE_OWNER_INSTRUCTIONS_RU.md` (new)
- `docs/google-play/PLAY_CONSOLE_OWNER_ANSWERS_RU.md` (freeze banner)
- `docs/legal/privacy-policy-en.draft.md` / `privacy-policy-ru.draft.md`
- `docs/google-play/evidence/phase-9.7/**` (physical QA)

## Landing / privacy publication

- Repo `ForestMusicLanding` commit `9ce82e4` — EN/RU Shift Calendar privacy aligned to Phase 9.5/9.6  
- Deploy workflow: `https://github.com/alex1c/ForestMusicLanding/actions/runs/47155964221`  
- URLs: `https://forest-music.ru/privacy/shiftcalendar/` · `…/ru.html`  
- `app-ads.txt` verified live (`yandex.com, 330008077, DIRECT`)

## Automated checks

| Check | Result |
|-------|--------|
| Jest | **642** PASS |
| `tsc --noEmit` | PASS |
| ESLint | 0 errors (3 pre-existing warnings) |
| `validate:release-config:rustore` | PASS |
| `validate:release-config:googleplay` | PASS |
| `validate:play-listing` | PASS (`issues: []`) |

## Physical QA (OPPO) — device vs automated

See `evidence/phase-9.7/PHYSICAL_QA.md`.

Highlights: cold start PASS; demo banners PASS; privacy/analytics independence PASS; share-return interstitial `AdActivity` PASS; banner retry NOT VERIFIED on device; RuStore production preserved.

## Remaining confirmed blockers

1. Production signing props + RuStore key continuity (**OWNER ACTION**)  
2. Play App Signing enrollment (**OWNER ACTION**)  
3. Signed production AAB (**NOT VERIFIED** / deferred)  
4. Console Data Safety / AAID / Ads=Yes paste (**OWNER ACTION**)  
5. Independent Codex checkpoint (**not started**)

## Remaining external risks (not automatic blockers)

See `EXTERNAL_COMPLIANCE_RISKS_9_7.md`. Under ForestMusicDevTools **v1.5.6**
[`PLATFORM_COMPLIANCE_AND_BUSINESS_FIRST`](../../../forestMusicDevTools/playbooks/PLATFORM_COMPLIANCE_AND_BUSINESS_FIRST.md):
unresolved EXTERNAL RISK items escalate to the owner and do **not** alone block
release. No speculative monetization/CMP/geography cuts were added in 9.7.

## Readiness for Codex checkpoint

**Ready for documentation/compliance Codex review** (cite binding sources only for policy Critical/High).  
**Not ready for publication** until confirmed blockers above clear. No AAB, no main merge, no store publish in this phase.
