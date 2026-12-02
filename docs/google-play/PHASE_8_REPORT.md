# Phase 8 — International ASO and Google Play listing

**Verdict:** ASO package ready for Console paste. **Not published.** No AAB. No merge to `main`.

## Repository hygiene

- Removed **236** tracked files under `modules/shift-calendar-widget/android/build/` from the index (`git rm --cached`).
- Expanded `.gitignore` for module build outputs, capture probes, `raw/_emu/`, tmp logs, checksum sidecars, and ephemeral evidence dumps.
- Preserved source, native module config, Phase 7.3 marketing assets, and required QA evidence already tracked.
- Hygiene commit (separate): `c251e65657eeaa76cfef569c74a5611a258472e7`.

## Metadata table (all 10 locales)

| Locale | Title | Title ch | Short ch | Full ch |
|--------|-------|----------|----------|---------|
| en | Shift Calendar: Work Schedule | 29 | 73 | 961 |
| ru | Мой график смен | 15 | 70 | 1060 |
| de | Schichtkalender: Dienstplan | 27 | 72 | 1044 |
| es | Calendario de turnos | 20 | 72 | 997 |
| fr | Planning de travail | 19 | 75 | 1095 |
| pt-BR | Escala de trabalho | 18 | 77 | 943 |
| it | Calendario turni | 16 | 73 | 943 |
| pl | Kalendarz grafiku zmian | 23 | 66 | 958 |
| tr | Vardiya Takvimi | 15 | 65 | 993 |
| id | Kalender Shift Kerja | 20 | 67 | 960 |

Validator: `release-artifacts/google-play/listing-validation.json` → `overall_ok: true`.  
Limits verified 2026-12-02: [Play Console Help](https://support.google.com/googleplay/android-developer/answer/9859152).

## Full English description

See `release-artifacts/google-play/listing/en/full-description.txt`.

## Full Russian description

See `release-artifacts/google-play/listing/ru/full-description.txt`.

## Research sources

- Play competitor pages: Shifter, Shift Work Calendar, Supershift, График смен, Roster calendar.
- Prior `docs/google-play/ASO_DRAFT.md`.
- Official Play docs (limits, categories/tags, listing best practices).
- Details: `docs/google-play/aso/COMPETITOR_KEYWORD_RESEARCH.md` (verified vs hypothesis).

## Country prioritization

Tier 1: US, UK, DE, RU. Tier 2: ES, FR, IT, PL, BR, TR, ID. See `docs/google-play/aso/COUNTRY_PRIORITIES.md`.

Default listing language: **en-US**. Category: **Productivity**. Tags: prefer Calendar (+ Console-confirmed Productivity tags ≤5).

## DevTools

- Added `playbooks/GOOGLE_PLAY_ASO.md`.
- Linked from `playbooks/GOOGLE_PLAY_PUBLICATION.md` as Gate 2.5.

## Remaining release blockers (outside Phase 8 copy)

- Closed-test / production AAB not built this phase.
- Play Console app create, Data Safety, content rating, privacy URLs, tester enrollment.
- Independent Codex checkpoint (explicitly deferred).
- Owner paste of metadata + asset upload.
- No publication until publication playbook gates pass.
- Physical OPPO QA for app behavior remains the device policy for non-screenshot work; Pixel_10 reserved for store screenshots.

## Deliverables

- `docs/google-play/aso/*`
- `release-artifacts/google-play/listing/<locale>/*`
- `scripts/google-play/listing_copy.py`
- `scripts/google-play/validate_listing_metadata.py`
- `npm run validate:play-listing`
