# Store visual assets plan (Phase 7)

**Goal:** one reusable Play screenshot system + feature graphic brief — not ten separate designs.  
**Device sources:** existing OPPO QA evidence (Phase 5.13 / widgets) + `release-artifacts/screenshots/` product set.  
**Do not** redesign the launcher icon without owner approval.  
**Do not** start emulator troubleshooting loops.

## 1. Inventory (current)

| Asset | Path / note | Play requirement | Status |
|-------|-------------|------------------|--------|
| Launcher / Expo icon master | `assets/icon_gpt.png` (1254×1254) | Listing uses separate 512 | Keep as app icon source |
| Play listing icon candidate | `assets/icon_gpt512.png` (**512×512** PNG) | 512×512, 32-bit PNG+alpha, ≤1024 KB | **Present** — verify alpha/size before upload |
| Adaptive foreground | `assets/icon-adaptive-foreground.png` | Device adaptive | Keep |
| Product screenshots (8) | `release-artifacts/screenshots/01…08-*.png` | Phone screenshots | Raw UI captures — need framed localized set |
| Widget / feature evidence | `docs/google-play/evidence/phase-5.2*` / `phase-5.13` | Source crops | Available |
| Feature graphic 1024×500 | — | JPEG or 24-bit PNG **no alpha** | **MISSING** — brief below |

### Icon check (Phase 7)

- `icon_gpt512.png` measures **512×512** (matches Console requirement).
- Max file size rule: ≤ **1024 KB** — current file ~225 KB (OK).
- Owner still confirms: full-bleed square art, **no** fake badges/ratings text; Play applies mask/shadow.
- **No icon redesign** in this phase.

## 2. Screenshot plan (8 slots)

Use **one** frame template for all locales: phone bezel optional; solid brand panel; caption bar; same crop guides.

| # | Scene | Source behavior | Synthetic data notes | Primary caption key |
|---|-------|-----------------|----------------------|---------------------|
| 1 | Main shift calendar | Month grid with day/night colors | Profile `Я` / `Alex` · 2/2 | `shot.calendar` |
| 2 | Today | Today tab overview | Next shift + hours | `shot.today` |
| 3 | Templates | Template picker / onboarding catalog | Show 2/2, 3/3, Continental | `shot.templates` |
| 4 | Widgets | Home with Small+Compact+Monthly | Nova/ColorOS hosted widgets from 5.13 | `shot.widgets` |
| 5 | Compare | Two-profile compare month | `Я` vs second profile | `shot.compare` |
| 6 | Salary | Salary screen estimate | Hourly + unpaid break (5.13 numbers OK) | `shot.salary` |
| 7 | Statistics | Stats month summary | Same profiles | `shot.stats` |
| 8 | Export | Share sheet or PDF/PNG/ICS chooser | Filename visible; no interstitial on sheet | `shot.export` |

**Capture rules**

- Prefer physical OPPO QA package (demo ads OK if cropped out of marketing frame).
- Hide or crop `[DEMO AD]` / debug chrome for store frames.
- Same month/year across a locale set for visual consistency.
- Phone screenshots: JPEG or 24-bit PNG, min side ≥ 320, max ≤ 3840 (Play rules).

## 3. Shared visual design system

| Token | Value | Use |
|-------|-------|-----|
| Brand blue | `#1D98FE` | Caption bar, accent underlines (matches adaptive icon bg) |
| Panel / page bg | Soft light blue-gray gradient (not flat white; not cream) | Behind phone frame |
| Caption type | Bold sans, high contrast white on brand blue bar | One line + optional subline |
| Phone frame | Single consistent mock (all locales) | Reuse PSD/Figma component |
| Safe margins | Keep focal UI away from outer 8% edges | Feature + shot crops |
| Locale work | **Translate captions only** — do not restyle per language | One layout |

### Caption strings (all 10 locales)

| Key | en | ru | de | es | fr | pt-BR | it | pl | tr | id |
|-----|----|----|----|----|----|-------|----|----|----|----|
| calendar | Month shift calendar | Календарь смен на месяц | Monatlicher Schichtkalender | Calendario mensual de turnos | Calendrier mensuel des shifts | Calendário mensal de plantões | Calendario turni del mese | Miesięczny kalendarz zmian | Aylık vardiya takvimi | Kalender shift bulanan |
| today | Today at a glance | Сегодня одним взглядом | Heute auf einen Blick | Hoy de un vistazo | Aujourd’hui en un coup d’œil | Hoje em um olhar | Oggi a colpo d’occhio | Dziś w skrócie | Bugüne tek bakış | Hari ini sekilas |
| templates | Ready-made shift patterns | Готовые шаблоны графиков | Fertige Schichtmuster | Plantillas de turnos | Modèles de cycles | Modelos de escala | Modelli di turni | Gotowe wzorce grafiku | Hazır vardiya şablonları | Pola shift siap pakai |
| widgets | Home-screen widgets | Виджеты на домашнем экране | Homescreen-Widgets | Widgets en inicio | Widgets d’accueil | Widgets na tela inicial | Widget nella home | Widżety na ekranie | Ana ekran widget’ları | Widget layar utama |
| compare | Compare two schedules | Сравнение двух графиков | Zwei Pläne vergleichen | Compara dos horarios | Comparer deux plannings | Comparar duas escalas | Confronta due orari | Porównaj dwa grafiki | İki programı karşılaştır | Bandingkan dua jadwal |
| salary | Pay estimate | Оценка оплаты | Lohnschätzung | Estimación de paga | Estimation de paie | Estimativa de pagamento | Stima stipendio | Szacunek wypłaty | Ücret tahmini | Perkiraan gaji |
| stats | Month statistics | Статистика за месяц | Monatsstatistik | Estadísticas del mes | Statistiques du mois | Estatísticas do mês | Statistiche del mese | Statystyki miesiąca | Aylık istatistikler | Statistik bulanan |
| export | Export & share | Экспорт и отправка | Exportieren & teilen | Exportar y compartir | Exporter et partager | Exportar e compartilhar | Esporta e condividi | Eksport i udostępnianie | Dışa aktar ve paylaş | Ekspor & bagikan |

## 4. Feature graphic brief (1024×500)

**File:** `release-artifacts/store-listing/feature-graphic-1024x500.png` (to create)  
**Format:** 24-bit PNG **without alpha** or JPEG.  
**Do not** duplicate the app icon as the only focal element.

### Composition (one scene)

1. **Left ~40%:** Product name wordmark — RU `Мой график смен` **or** EN `Shift Calendar` (owner picks primary listing language); keep clear of left/right cutoff zones.
2. **Center-right:** Crop of month calendar UI (from shot 1) at slight angle or flat device; show colored shift cells.
3. **Small supporting strip:** three mini glyphs — widget · compare · export (simple line icons, not emoji spam).
4. **Background:** brand blue → deeper blue horizontal gradient; subtle calendar-grid watermark at low opacity.
5. **Tagline (one line):** EN `Rotating shifts, clearly` / RU `Смены по порядку` — not both at once on the same asset if primary locale is fixed; localize graphic per default listing language if needed.

### Explicit avoid

- Screenshots of ads, consent walls, or debug QA labels.
- Fake stars, “#1”, or Play badge lookalikes.
- Pure white/dark-gray full bleed (Play guidance).
- Dense paragraphs of text.

### Owner / designer checklist

- [ ] Export exactly **1024×500**, no transparency.
- [ ] Focal content centered (Play cutoff zones).
- [ ] Color family matches `#1D98FE` icon world.
- [ ] Optional second locale variant after primary approved.

## 5. Remaining visual owner actions

1. Confirm `icon_gpt512.png` as Play Console high-res icon (or export fresh 512 from master).
2. Produce feature graphic from this brief.
3. Produce 8 framed screenshots × priority locales (minimum **ru** + **en**; then other 8 catalogs).
4. Upload phone screenshots (and tablet only if owner wants — not required for this plan).
5. Keep raw evidence under `docs/google-play/evidence/` — store-ready frames under `release-artifacts/store-listing/` (local; APKs stay gitignored).

## 6. Out of scope this phase

- New in-app UI redesign.
- Promo video.
- Emulator farm.
- Icon redesign.
