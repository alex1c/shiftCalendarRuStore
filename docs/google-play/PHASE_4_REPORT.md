# Phase 4 — International Localization

**STATUS:** PHASE 4 COMPLETE — READY FOR INTERNATIONAL FEATURE EXPANSION  
**Branch:** `feature/google-play-adaptation`  
**Baseline SHA:** `938f465e34383755efc4da9c42de7e404ca9b12b` (Phase 3.3 PASS)  
**Final SHA:** `98de5b6` (localization `7dda1a7` + report SHA note)  
**Device:** OPPO CPH2687RU · Android 16 · ColorOS · `6af40c5`  
**Google Play production ads:** still **disabled**  
**Production AAB:** not built  
**Merge to main:** not performed

## 1. Reused ForestMusic components

Typed catalogs, `createTranslator` / `{param}` interpolation, system|manual locale preference, AsyncStorage UI prefs, plural helpers, and display-only currency formatting — adapted from `bloodPressureDiaryRuStore` i18n (not DevTools).

## 2. Localization architecture

See [LOCALIZATION_ARCHITECTURE.md](./LOCALIZATION_ARCHITECTURE.md).

- 10 locales with EN→RU fallback.
- UI preference key: `@shiftcalendar/ui-preferences-v1`.
- Notifications/PDF localized via safe overlays (domain keys/times preserved).
- Learning tutorial resolved through MessageKeys.

## 3. Language coverage matrix

| Locale | Catalog | Navigators | Calendar fmt | Currency pref | Notifications | PDF | Privacy UI | Learning |
|--------|---------|------------|--------------|---------------|---------------|-----|------------|----------|
| ru | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| en | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| de | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| es | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| fr | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| pt-BR | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| it | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| pl | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| tr | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| id | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

## 4. Translation key counts

| Metric | Value |
|--------|-------|
| Baseline keys (`ru`) | **507** |
| Locales | **10** |
| Missing keys | **0** (`assertCatalogCompleteness` ok) |

## 5. Calendar and currency

- Week-start preference reflows the grid only; civil dates and cycle math unchanged (Jest).
- Locale default: EN → Sunday; most other locales → Monday.
- Currency codes for display/input; **no FX**; IDR scale = 1.

## 6. Notifications

- Android channel name/description localized.
- Plan title/body rewritten with `localizeNotificationPlanSafe`.
- Language change triggers channel refresh + reschedule from `AppBootstrap`.

## 7. PDF / share

- `localizeCalendarExportModel` overlays titles, weekdays, legend, summary.
- Share dialog title uses `pdf.shareSubject`.
- Profile names remain user content.

## 8. Backup compatibility

- Backup schema unchanged (`BACKUP_VERSION = 1`).
- UI language prefs are **not** inside backup JSON.
- Restore still works across UI languages (Jest).

## 9. Physical-device QA

See [LOCALIZATION_QA.md](./LOCALIZATION_QA.md).

QA APK: `release-artifacts/qa/shiftcalendar-qa-rustore-latest.apk`  
Screenshots under `docs/google-play/evidence/phase-4/screenshots/` for RU/EN/DE/pt-BR/TR/ID plus EN product smoke.

## 10. Automated tests

| Suite | Result |
|-------|--------|
| TypeScript | PASS (`evidence/phase-4/typecheck.txt`) |
| Jest | **320** PASS (`evidence/phase-4/jest-results.txt`) |
| ESLint | 0 errors |
| RuStore validator | PASS |
| Google Play validator | PASS |

New coverage: catalog parity, preferences, PDF/notifications locale, format/plural/backup independence, learning key resolution.

## 11. Advertising and privacy regression

- Regional ads engine **not** redesigned.
- Consent gates unchanged; UI strings localized.
- GP production channel still false (validators).
- Demo banners still load on RuStore QA APK.

## 12. Preliminary ASO

See [ASO_DRAFT.md](./ASO_DRAFT.md).

## 13. Reusable improvements for forestMusicDevTools

- Catalog completeness assertion shared across apps.
- Notification/PDF “localize overlay” pattern for domain-neutral plans.
- UI preference document separate from domain backup.
- Learning content as MessageKeys instead of hardcoded locale blobs.

## 14. Remaining backlog

| Priority | Item |
|----------|------|
| P1 | Professional linguistic review of DE/FR/PL/TR long strings |
| P1 | Publish final localized legal/privacy policy pages (separate phase) |
| P2 | Deeper native plural sentences in salary/stats catalogs |
| P2 | Optional in-app “pseudo-locale” QA toggle |
| P2 | Final ASO keyword research after feature expansion |

## Deliverable checklist

- [x] Typed i18n + 10 catalogs  
- [x] Screens / privacy / onboarding / learning wired  
- [x] Calendar week-start + currency prefs  
- [x] Notifications + PDF refresh on language change  
- [x] Tests + both release validators  
- [x] OPPO multi-language screenshots  
- [x] Docs: PHASE_4_REPORT / LOCALIZATION_ARCHITECTURE / LOCALIZATION_QA / ASO_DRAFT  
- [x] Commit + push on `feature/google-play-adaptation`
