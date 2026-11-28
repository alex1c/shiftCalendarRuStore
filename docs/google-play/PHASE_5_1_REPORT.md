# Phase 5.1 — International Shift Schedule Templates

**Verdict: PHASE 5.1 COMPLETE — INTERNATIONAL SHIFT TEMPLATES READY**

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Baseline | `7bfa58f29eebb3bdae0255fa1296e49da87ad2f2` |
| Final SHA | `55da3fafb94c78c4e8b8510184ffba1dcaf37ae1` |

Codex Checkpoint A (Phase 4) accepted; physical OPPO scenarios executed in 4.4. This phase expands templates only — no widget / ICS / comparison / image export / unpaid breaks.

---

## Inventory

### Existing (cycles unchanged)

`2-2`, `1-1`, `3-3`, `1-3`, `5-2`, `day-night-48`

### New

`4-4`, `7-7`, `24-48`, `24-72`, `pitman-223`, `pitman-223-night`, `panama-223`, `dupont`, `continental-223`, `4-4-dn`

Full cycle definitions, aliases, sources: `docs/google-play/INTERNATIONAL_SHIFT_TEMPLATES.md` and `docs/google-play/specs/international-shift-templates.v1.json`.

---

## Exact cycles & sources (summary)

| Template | Definition | Primary sources |
|----------|------------|-----------------|
| Pitman 2-2-3 | 14-day D/N fixed tour: 2-2-3-2-2-3 on/off | PlanKit; BlueShifts |
| Panama 2-2-3 | 28-day: day Pitman block + night Pitman block | PlanKit; BlueShifts |
| DuPont | 4N 3O 3D 1O 3N 3O 4D 7O | Circadian; getshiftcal |
| Continental 2-2-3 | PHMSA/Miller 28-day M/A/N | PHMSA white paper |
| 24/48 · 24/72 | duty24 + offs | Industry compare tables |
| 4/4 · 7/7 · 4/4 DN | fixed / DDNN | Industry compare tables |
| 12/36 | **Alias of `1-1`** (same civil cycle) | PlanKit notes |

Panama ≠ Pitman in this catalog (shared rhythm; different day/night assignment). Continental ≠ Panama (8h three-shift vs 12h two-shift).

---

## Aliases / duplicate handling

- Search aliases on each template (`filterSchedulePresets`).
- `12/36` → `1-1` (no second persisted ID).
- `2-2-3` / `2-3-2` → Pitman family; `panama` → Panama only.
- DuPont day-first starts via **cycle position**, not a fork ID.

---

## Localization

All ten locales (RU, EN, DE, ES, FR, PT-BR, IT, PL, TR, ID):

- `preset.<id>.name|desc|detail`
- Category / search / cycle-position UI strings
- `shift.morning*`, `shift.afternoon*`, `shift.duty24*`

Catalog parity test **PASS**.

---

## UI changes

- Categorized preset picker + search (`PresetSelectScreen`).
- Cycle preview chips; cycle length + typical hours meta.
- Cycle-position picker on start-date step (tap pattern day).
- Confirm persists rotated cycle via `createWorkScheduleFromPreset({ cycleStartIndex })`.
- Custom builder unchanged.
- No interstitial / consent / ads policy changes.

---

## Calendar correctness

Engine reused (`getCycleIndex` / `resolveShiftForDate`). Covered by golden vectors:

- Forward cycles, negative offsets, leap day (`2028-02-29`), year boundary 2026→2027
- Overnight night shifts; 24h `duty24` (equal clocks → 1440 minutes)
- Cycle rotation / start index
- Legacy `2-2` vector unchanged

Manual day overrides, vacation/sick/OT, salary, notifications, PDF, backup paths are engine-consumers of the same cycle resolver — not rewritten. Multi-profile onboarding still uses the same Confirm → `addProfile` path.

---

## Backward compatibility

- Legacy preset IDs and cycles byte-for-byte preserved.
- No destructive migrations.
- New schedules store only the shift types used by their cycle.
- Existing backups remain restorable (schema unchanged).

---

## Web compatibility

Portable JSON + golden vectors under `docs/google-play/specs/`. No first-calc repo changes; no new shared package.

---

## Advertising / privacy

Unchanged. GP production ads remain disabled (validators PASS).

---

## Automated verification (actual exit codes)

| Check | Exit |
|-------|------|
| `tsc --noEmit` | **0** |
| `jest --runInBand` (52 suites / 389 tests) | **0** |
| `eslint . --ext .ts,.tsx` | **0** (warnings only) |
| `validate:release-config:rustore` | **0** |
| `validate:release-config:googleplay` | **0** |
| `git diff --check` (worktree) | **0** |
| Signing | **SKIPPED** (credentials unset) |

Evidence logs: `docs/google-play/evidence/phase-5.1-*.txt`

---

## Known limitations

- Built-in clock times are defaults; employers often differ — shown as “typical hours”, not payroll.
- Continental Metropolitan 8-day 2-2-2 is documented as related, not shipped as a silent alias.
- Agency naming of Panama/Pitman remains inconsistent in the field — UI copy warns users to confirm their roster.
- Physical device feature acceptance deferred to consolidated Phase 5 pass (no native risk requiring early device run).
- No production AAB; no merge to main.

---

## Deliverables

- `docs/google-play/PHASE_5_1_REPORT.md` (this file)
- `docs/google-play/INTERNATIONAL_SHIFT_TEMPLATES.md`
- `docs/google-play/specs/international-shift-templates.v1.json`
- `docs/google-play/specs/international-shift-templates.golden.json`
- Domain + UI + i18n + Jest golden suite
