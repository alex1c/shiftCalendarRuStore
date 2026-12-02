# Listing metadata matrix (Phase 8)

Character counts are Unicode lengths from `scripts/google-play/listing_copy.py` after validation.  
Limits: title ≤ 30 · short ≤ 80 · full ≤ 4000 ([Play Console Help](https://support.google.com/googleplay/android-developer/answer/9859152), verified 2026-12-02).

Paste files: `release-artifacts/google-play/listing/<locale>/{title,short-description,full-description}.txt`

| Locale | Title | Ch | Short ch | Full ch | Primary keywords | Localization rationale |
|--------|-------|----|----------|---------|------------------|------------------------|
| en | Shift Calendar: Work Schedule | 29 | 73 | 961 | shift calendar; work schedule; rotating shifts; shift planner | EN title candidate kept after competitor check; short leads with planner + differentiate compare/widgets/estimate |
| ru | Мой график смен | 15 | 70 | 1060 | график смен; календарь смен; скользящий график; 2 через 2 | RuStore brand title; short packs 2/2·3/3 + compare + estimate |
| de | Schichtkalender: Dienstplan | 27 | 72 | 1044 | Schichtkalender; Dienstplan; Wechselschicht; Schichtplan | Dual head terms DE workers actually use |
| es | Calendario de turnos | 20 | 72 | 997 | calendario de turnos; horario rotativo; planificador de turnos | “Turnos” not English “shifts” |
| fr | Planning de travail | 19 | 75 | 1095 | planning de travail; horaires rotatifs; calendrier de garde | Native planning/horaires; dropped English title “shifts” |
| pt-BR | Escala de trabalho | 18 | 77 | 943 | escala de trabalho; calendário de plantões; escala rotativa | Broader “escala”; body keeps plantão |
| it | Calendario turni | 16 | 73 | 943 | calendario turni; turni rotativi; pianificazione turni | Compact title; offline trust cue in short |
| pl | Kalendarz grafiku zmian | 23 | 66 | 958 | grafik zmianowy; kalendarz zmian; grafik rotacyjny | “Grafik” is the local roster word |
| tr | Vardiya Takvimi | 15 | 65 | 993 | vardiya takvimi; dönüşümlü vardiya; nöbet çizelgesi | Loanword vardiya matches store language |
| id | Kalender Shift Kerja | 20 | 67 | 960 | kalender shift; jadwal kerja shift; jadwal rotasi | “Shift” loanword + kerja for clarity |

Exact short/full strings: `release-artifacts/google-play/listing/<locale>/`. Counts from `listing-validation.json` (`overall_ok: true`).

Secondary keywords and full text: see `COMPETITOR_KEYWORD_RESEARCH.md` and listing files.

## Claim checklist (all locales)

| Claim | Present | Estimate disclaimer |
|-------|---------|---------------------|
| Rotating / day / night | yes | n/a |
| Multiple profiles + compare | yes | n/a |
| Three widgets | yes | n/a |
| Earnings | yes | yes — estimate / not payslip |
| Reminders | yes | n/a |
| PDF / PNG / ICS | yes | n/a |
| Local backup | yes | n/a |
| Offline + no account | yes | n/a |
| Light/dark | yes | n/a |
| Ads may appear | yes | n/a |
| Ad-free / cloud sync / #1 / tax engine | **no** | n/a |
