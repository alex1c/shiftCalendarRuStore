# Phase 7.3 — Final localization and store asset cleanup

Verdict: **release-ready** for the approved Google Play visual set.

80/80 screenshots are 1080×1920 24-bit RGB and were inspected individually.
Icon `icon-512.png` and feature graphic `feature-graphic-1024x500.png` are the
approved Phase 7.1 masters and were not regenerated. No AAB was built. No merge
to `main`.

## Root causes and fixes

1. **Flaky UI fixture setup.** Phase 7.2 changed language, names, and currency
   by tapping the settings UI. Missed taps left the previous locale’s profile
   names and a shared USD rate in storage.
   Fix: QA-only `applyPlayScreenshotFixture` replaces profiles, salary, and UI
   preferences in one write. Capture opens
   `shiftcalendarqa://play-fixture?locale=…`, waits for `PLAY_FIXTURE_OK`, and
   aborts the slot if the on-screen profile name or currency marker is wrong.
   Production identity throws `PlayFixtureUnavailableError`. There is no
   currency conversion and no production salary-path change.

2. **English-only native widget chrome.** Picker labels, empty states, and the
   configuration activity read `values/strings.xml`. On-widget schedule text was
   already localized from the snapshot, which is why cells looked translated
   while widget labels stayed English. A stored custom short name `ДС` was also
   rendered as-is in non-Russian demos.
   Fix: string resources for all 10 locales, `locales_config.xml`, and
   `LocaleManager.setApplicationLocales` from the snapshot locale before
   `WidgetRenderer.refreshAll`. The configuration activity resolves its title
   with that locale. Built-in shift ids still go through
   `localizedShiftShortName`. Any other id keeps the stored name. Screenshot
   fixtures use only built-in ids plus one vacation override. Widget code does
   not start ads or analytics. Wipe and snapshot lifecycle are unchanged.

3. **Defective frames hidden by contact sheets.** Fullscreen demo interstitials,
   a System UI ANR, and a Play sign-in sheet were captured under otherwise
   correct captions.
   Fix: dismiss those blockers before the shot, then recapture the bad slots
   and inspect the composed PNG.

## Changed production files

- `App.tsx` — mounts the QA fixture bridge before navigation.
- `src/qa/play-screenshot-fixtures.ts` — deterministic locale fixture.
- `src/qa/QaPlayFixtureBridge.tsx` — deep link, unavailable on production.
- `modules/shift-calendar-widget/android/src/main/AndroidManifest.xml`
- `modules/shift-calendar-widget/android/src/main/java/expo/modules/shiftcalendarwidget/ShiftCalendarWidgetModule.kt`
- `modules/shift-calendar-widget/android/src/main/java/expo/modules/shiftcalendarwidget/WidgetConfigureActivity.kt`
- `modules/shift-calendar-widget/android/src/main/res/xml/locales_config.xml`
- `modules/shift-calendar-widget/android/src/main/res/values*/strings.xml` (10 locales)

Capture tooling only: `scripts/google-play/capture_play_batch.py`,
`scripts/google-play/locale-fixtures.json`. Regression tests:
`tests/qa/play-screenshot-fixtures.test.ts`,
`tests/widgets/native-locale-resources.test.ts`.

## Screenshot regeneration

All **80** phone screenshots were regenerated. Fixture identity (profile,
language, currency, abbreviations) is visible on every slot, so a partial set
would have mixed old and new data. Icon and feature graphic: **0** regenerated.

After the batch, these frames were recaptured because the first file was an
interstitial, an ANR dialog, a store sign-in sheet, or a home page that missed
the monthly widget: `ru/01-calendar`, `ru/03-compare`, `ru/04-widgets`,
`en/03-compare`, `fr/05-salary`, `pt-BR/07-patterns`, `pl/02-today`,
`tr/06-statistics`.

## Per-locale validation

Illustrative demo rates. Totals are 16 scheduled work days × 12 h, with 96
night hours at a 20% night premium. IDR uses minor scale 1; the others use 100.

| Locale | Profile | Currency | Rate | Salary total | App locale | Visual |
| --- | --- | --- | --- | --- | --- | --- |
| ru | Я / Анна | RUB | 500 | 105 600,00 ₽ | [ru] | pass |
| en | Me / Anna | USD | 23 | $4,857.60 | [en] | pass |
| de | Ich / Anna | EUR | 20 | 4.224,00 € | [de] | pass |
| es | Yo / Ana | EUR | 15 | 3.168,00 € | [es] | pass |
| fr | Moi / Anna | EUR | 18 | 3 801,60 € | [fr] | pass |
| pt-BR | Eu / Ana | BRL | 25 | R$ 5.280,00 | [pt-BR] | pass |
| it | Io / Anna | EUR | 16 | 3.379,20 € | [it] | pass |
| pl | Ja / Anna | PLN | 35 | 7 392,00 zł | [pl] | pass |
| tr | Ben / Anna | TRY | 200 | ₺42.240,00 | [tr] | pass |
| id | Saya / Anna | IDR | 35000 | Rp 7.392.000 | [id] | pass |

`scripts/google-play/validate_play_assets.py` reported `overall_ok: true`.
Contact sheets and `contact-sheets/INDEX.png` were rebuilt.

## Native widget localization

`cmd locale get-app-locales` followed the fixture for all 10 locales while the
Android system language stayed Russian. Each run logged `PLAY_FIXTURE_OK` with
the currency and profile in the table above. Home-screen widgets for all 10
locales show localized today/tomorrow or month copy, localized built-in
abbreviations (for example EN D/N/O, DE T/N/F, FR J/N/R, PL D/N/W, TR Gü/Ge/İz,
ID S/M/L, RU Д/Н/В), and no Cyrillic `ДС`. User-defined names stay untranslated;
the regression test keeps a custom short name `ДС` in English. Resource tests
require the 10 widget string keys in every qualifier and reject ads/analytics
initialization in the widget module. `setApplicationLocales` runs on snapshot
write, so a later refresh, process death, or reboot reads the same per-app
locale and snapshot.

## Regression tests

- `npx jest`: 593 passed (81 suites), including fixture and widget-resource tests.
- `npx tsc --noEmit`: pass.
- `npm run lint`: pass (four pre-existing warnings, none in the new files).
- `npm run validate:release-config:googleplay`: pass.
- `npm run validate:release-config:rustore`: pass.

## Remaining limitations

- Compare captions leave the cell legend slightly clipped at the bottom of the
  1080×1920 canvas. The month grid itself is complete. This matches the
  approved caption layout and was not redesigned.
- DE and PL vacation cells can show `URL` because the localized abbreviation is
  wider than the cell. The widget uses the shorter form (`Ur`).
- The salary period is the existing rolling window (3 Nov–2 Dec), not a
  calendar-month label.
- QA builds still show a demo banner in the raw capture. Compose crops it.
  Production advertising and RuStore billing were not changed.
- Widget picker and configuration strings are covered by resources and
  `LocaleManager`, not by a separate store screenshot.

## Review

`release-artifacts/google-play/review-7.3/`
