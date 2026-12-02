# Google Play ASO strategy — Shift Calendar (Phase 8)

**Status:** Listing copy ready for Console paste — not published.  
**Baseline:** `456867bd17278f6c7387ba58ac218f992f5c3638` + hygiene `c251e65`.  
**Limits verified:** 2026-12-02 against [Play Console Help — Create and set up your app](https://support.google.com/googleplay/android-developer/answer/9859152) (title 30 · short 80 · full 4000).

## Product positioning

Practical **personal** shift-work planner for individual workers (healthcare, manufacturing, security, transport, retail, and similar roles). Not an employer rostering / workforce-management product.

### Verified claims (implemented)

- Day, night, and rotating shift schedules; international templates and custom cycles.
- Multiple profiles; compare two schedules and find common days off.
- Three Android home-screen widgets (today / upcoming / month).
- Estimated earnings with hourly or fixed rates, unpaid breaks, night premiums; paid working hours and statistics.
- Local shift reminders.
- PDF, PNG, and ICS export.
- Local backup and restore; offline use; no account required.
- Light and dark themes.

### Forbidden / avoided claims

- Advertisement-free operation.
- Guaranteed payroll accuracy or statutory tax / labor-law calculations.
- Cloud synchronization.
- Rankings, “#1”, “best of Play”, or superiority claims without evidence.
- Features not implemented.

Salary copy always states that figures are **estimates**, not an employer payslip.

## English title evaluation

Candidate: **`Shift Calendar: Work Schedule`** (29 characters).

| Factor | Assessment |
|--------|------------|
| Keyword relevance | Combines category phrase “Shift Calendar” with “Work Schedule”, both observed on competitor Play pages (Work Shift Calendar / Shifter, Shift Work Calendar \| Schedule, Supershift Shift Work Calendar). |
| Differentiation | Shorter than “Supershift Shift Work Calendar”; clearer than brand-only titles. |
| Brand | “Shift Calendar” matches the English product name used in visual assets. |
| Risk | Common terms — acceptable if description and screenshots differentiate (compare, three widgets, offline, no account). |

**Decision:** Keep as default English title.

## Default listing language

**English (United States) — `en-US`.**

Rationale: Play’s create-app default is en-US; international discovery outside RU/CIS indexes English metadata first; RU remains a fully localized store listing and the historic RuStore brand (`Мой график смен`).

## Category and tags

| Setting | Recommendation | Rationale |
|---------|-----------------|-----------|
| Application type | App | Not a game |
| Category | **Productivity** | Play examples include calendar / planning tools ([Choose a category and tags](https://support.google.com/googleplay/android-developer/answer/9859673)) |
| Tags (≤5) | Prefer **Calendar**, then Productivity-related tags that clearly match the listing (e.g. Calendar + Productivity). Confirm exact chips in Console Manage tags before save. | Tags must be obviously true from the listing; do not pick Health unless the product is declared as a health app |

Do **not** reclassify as Health to chase charts — that risks account/category policy issues (see ForestMusic Play publication playbook).

## Target audience

- Adults on rotating / day–night shifts coordinating life around work.
- Content rating expected: **Everyone** (confirm questionnaire).
- Not Families / designed for children.

## Screenshot order (unchanged Phase 7.3 pack)

1. Calendar · 2. Today · 3. Compare · 4. Widgets · 5. Salary estimate · 6. Statistics · 7. Patterns · 8. Export  

Lead with calendar clarity, then social/compare value, then widgets, then earnings (estimate language), then export trust.

## Initial ASO tests (hypotheses only)

1. EN short description emphasizing **compare + widgets** vs **pay estimate** (store listing experiments when available).
2. RU title remains brand `Мой график смен` vs a more keyword-heavy variant after first ranking snapshot.
3. DE title keeps `Dienstplan` (local search language) vs `Schichtkalender` alone.
4. FR uses native `Planning de travail` / `horaires` instead of English “shift”.

No invented volumes or difficulty scores. Measure after release with Play Console acquisition reports.

## Post-launch metrics

- Store listing visitors → installers (conversion) by country and language.
- Search vs explore vs paid/referral acquisition.
- Retention D1/D7 for organic installs.
- Crash-free users after first production cohort.
- Keyword presence: qualitative SERP checks for primary terms in EN, RU, DE, pt-BR (manual, dated notes).

## Related files

- Research: `COMPETITOR_KEYWORD_RESEARCH.md`
- Metadata matrix: `LISTING_METADATA_MATRIX.md`
- Countries: `COUNTRY_PRIORITIES.md`
- Paste files: `release-artifacts/google-play/listing/<locale>/`
- Validator: `python scripts/google-play/validate_listing_metadata.py`
- Owner Console guide (RU): `LISTING_CONSOLE_OWNER_GUIDE_RU.md`
