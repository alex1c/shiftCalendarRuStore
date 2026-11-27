# Localization QA

**Device:** OPPO CPH2687RU · Android 16 · ColorOS · serial `6af40c5`  
**Package:** `com.calculatorplatform.shiftcalendar.qa`  
**APK:** `release-artifacts/qa/shiftcalendar-qa-rustore-latest.apk`  
**Mode:** RuStore STANDARD · Yandex demo units · no Metro

Evidence: `docs/google-play/evidence/phase-4/`

## Automated

| Check | Result |
|-------|--------|
| `tsc --noEmit` | PASS |
| Jest | **320** PASS |
| ESLint | 0 errors (2 pre-existing warnings) |
| `validate:release-config:rustore` | PASS |
| `validate:release-config:googleplay` | PASS |
| Catalog parity (`assertCatalogCompleteness`) | PASS · **507** keys · 10 locales |

## Physical matrix (minimum set)

| Locale | Calendar | Language settings | Notes |
|--------|----------|-------------------|-------|
| Russian | `10-calendar-ru.png` | `12-language-settings-ru.png` | Consent + onboarding also RU |
| English | `20-calendar-en.png` | `21-language-en.png` | Sunday week-start under EN locale default |
| German | `22-calendar-de.png` | `23-language-de.png` | Monday-first grid |
| Portuguese (BR) | `24-calendar-ptbr.png` | `25-language-ptbr.png` | |
| Turkish | `26-calendar-tr.png` | `27-language-tr.png` | |
| Indonesian | `28-calendar-id.png` | `29-language-id.png` | |

## English product smoke

| Screen | Evidence |
|--------|----------|
| More | `30-more-en.png` |
| Pay & earnings | `31-salary-en.png` |
| Notifications | `32-notifications-en.png` |
| Backup | `33-backup-en.png` |
| Tutorial | `34-learning-en.png` |

## Behavioral checks

| Topic | Result |
|-------|--------|
| Instant language switch (no restart) | PASS |
| Week-start override does not shift cycle | PASS (Jest + visual) |
| Currency preference does not convert amounts | PASS (Jest) |
| Backup independent of UI language | PASS (Jest) |
| Notification channel + plan refresh on locale | PASS (code path + Jest overlay) |
| PDF localization overlay | PASS (Jest) |
| Ads / privacy gates unchanged | PASS (validators + demo banners still show) |
| GP production ads still off | PASS |

## Known device noise

- ColorOS charging overlay can briefly steal UIAutomator focus (`79%`).
- Demo ad creatives remain Russian/Yandex network copy (expected; not UI catalog).
