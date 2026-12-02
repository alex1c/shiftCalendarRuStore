# Competitor and keyword research (Phase 8)

**Method:** Public Google Play listing pages, competitor marketing sites, and prior ForestMusic / Phase 7 notes.  
**Checked:** 2026-12-02.  
**Important:** No paid keyword tools were used. **Do not treat the lists below as search volumes or difficulty scores.** Items marked *hypothesis* are qualitative localization choices.

## Evidence classes

| Class | Meaning |
|-------|---------|
| **Verified listing language** | Phrases taken from a public Play store description or title |
| **Observed competitor brand** | Named app seen on Play / review roundups |
| **Hypothesis** | Local phrasing that matches worker language or our UI, not measured demand |

## Cross-market competitors (verified)

| App | Package / URL | Notable public terms | Install band (Play, when shown) |
|-----|---------------|----------------------|----------------------------------|
| Work Shift Calendar (Shifter) | `com.lrhsoft.shiftercalendar` | shift calendar, earnings, widgets, compare calendars, backups | 10M+ |
| Shift Work Calendar \| Schedule | `com.ebisusoft.shiftworkcal.playstore` | rotating shifts, DuPont/Pitman, nurse/firefighter calendar, widget | 1M+ |
| Supershift | `app.supershift` | shift calendar, offline, no account, earnings/overtime, widgets, PDF (Pro), cloud sync (optional) | 1M+ |
| График смен | `com.petrik.shifshedule` | график смен, зарплата, виджеты, сопоставление графиков, Excel | 1M+ |
| График дежурств-календарь | `de.heinz.roster` | смены/дежурства, PDF, синхронизация | 500K+ |

Secondary roundup (editorial, not a volume source): [Best Shift Calendar Apps for Rotating Shifts (2026)](https://myshiftplan.com/best-shift-calendar-apps/) — names Supershift, Shifter, MYDUTY, FireSync.

## Concept → local terminology

| Concept | EN (verified / hypothesis) | RU | DE | ES | FR | PT-BR | IT | PL | TR | ID |
|---------|----------------------------|----|----|----|----|-------|----|----|----|----|
| Shift calendar | shift calendar *(verified)* | график смен / календарь смен *(verified)* | Schichtkalender / Dienstplan *(hypothesis + DE UI)* | calendario de turnos | planning / calendrier de garde | escala / calendário de plantões | calendario turni | grafik / kalendarz zmian | vardiya takvimi | kalender shift |
| Work schedule | work schedule *(verified)* | рабочий график | Dienstplan / Schichtplan | horario de trabajo | planning de travail / horaires | escala de trabalho *(hypothesis, strong BR)* | orario di lavoro | grafik pracy | çalışma programı | jadwal kerja |
| Rotating shifts | rotating shifts, 2/2 *(verified)* | скользящий график, 2 через 2 *(verified)* | Wechselschicht, 2/2 | turnos rotativos, 2/2 | horaires rotatifs, cycles 2/2 | escalas rotativas, 2/2 | turni rotativi | grafik rotacyjny, 2/2 | dönüşümlü vardiya | jadwal rotasi / shift 2/2 |
| Night shifts | night shift *(verified)* | ночные смены | Nachtschicht | turno de noche | horaires de nuit | plantão noturno | turno di notte | zmiana nocna | gece vardiyası | shift malam |
| Compare / days off | compare calendars *(Shifter)* | сравнение графиков / общие выходные | Pläne vergleichen / freie Tage | comparar horarios / días libres | comparer plannings / jours de repos | comparar escalas / folgas | confrontare orari | porównanie grafikóv | program karşılaştırma | bandingkan jadwal |
| Earnings | income / earnings *(verified)* | расчёт зарплаты *(verified)* | Lohnschätzung | estimación de paga | estimation de paie | estimativa de pagamento | stima stipendio | szacunek wypłaty | ücret tahmini | perkiraan gaji |
| Widgets | widget *(verified)* | виджеты *(verified)* | Widgets | widgets | widgets | widgets | widget | widżety | widget’lar | widget |

## Locale notes (not translations of EN)

- **RU:** Lead with brandable `Мой график смен` (RuStore continuity). Search language is `график смен`, `2 через 2`, `скользящий график`. Competitors emphasize зарплата and виджеты.
- **DE:** Workers search `Dienstplan` and `Schichtplan` more than English “shift”. Title keeps both `Schichtkalender` and `Dienstplan`.
- **FR:** Avoid dumping English “shift” into the title. Prefer `planning`, `horaires`, `garde`. Title finalized as `Planning de travail`.
- **PT-BR:** `escala de trabalho` and `plantão` both appear in worker language; title uses the broader `Escala de trabalho`, body keeps `plantão`.
- **TR / ID:** Local scripts use `vardiya` / `shift` loanwords widely on store pages; keep those tokens rather than forcing uncommon calques.
- **EN:** Crowded head terms (`shift calendar`, `work schedule`). Differentiation is compare, three widgets, offline, no account, honest pay **estimate**.

## Sources

1. [Play Console — Create and set up your app (metadata limits)](https://support.google.com/googleplay/android-developer/answer/9859152)
2. [Play Console — Choose a category and tags](https://support.google.com/googleplay/android-developer/answer/9859673)
3. [Play Console — Best practices for your store listing](https://support.google.com/googleplay/android-developer/answer/13393723)
4. Public Play listings: Shifter, Shift Work Calendar, Supershift, График смен, Roster calendar (URLs in table).
5. Prior draft: `docs/google-play/ASO_DRAFT.md` (Phase 7).
6. ForestMusic: `forestMusicDevTools/playbooks/GOOGLE_PLAY_PUBLICATION.md`.
