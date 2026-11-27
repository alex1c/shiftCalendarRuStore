# Localization Architecture

**App:** Shift Calendar (`shiftCalendarRuStore`)  
**Pattern source:** ForestMusic `bloodPressureDiaryRuStore` typed catalogs  
**UI locales:** `ru`, `en`, `de`, `es`, `fr`, `pt-BR`, `it`, `pl`, `tr`, `id`  
**Fallback chain:** requested locale → `en` → `ru`

## Modules (`src/i18n`)

| Module | Role |
|--------|------|
| `locale.ts` | `AppLocale`, `LocalePreference`, native names, Intl tags |
| `device-locale.ts` | System language tag → supported locale |
| `dictionaries/*` | One catalog per locale; RU is the typed baseline |
| `translate.ts` | `{param}` interpolation + fallback |
| `plural.ts` | Slavic one/few/many vs one/other helpers |
| `format.ts` | Display-only dates / weekday labels / week-start |
| `currency.ts` | Display currency preference (no FX conversion) |
| `preferences.ts` | AsyncStorage `@shiftcalendar/ui-preferences-v1` |
| `provider.tsx` | React context; immediate UI switch |
| `shift-labels.ts` | Built-in shift ID display names |
| `localize-notifications.ts` | Overlay reminder title/body; keys unchanged |
| `localize-pdf.ts` | Overlay PDF titles/legend/summary |

## Preference model

```ts
type UiPreferences = {
  locale: 'system' | AppLocale
  weekStart: 'locale' | 'monday' | 'sunday'
  currency: CurrencyCode // RUB default for existing installs
}
```

- Stored separately from schedule backup payloads.
- Changing language never rewrites cycle math, civil dates, or stored salary minor units.
- Suggesting a currency when leaving RUB is display-only.

## Privacy / ads boundary

- `privacyRegion` and store ads channel are **not** driven by UI language.
- Consent copy is translated; gates and regional policy engine are unchanged.
- Google Play production ads remain disabled.

## Web / domain independence

- Canonical cycle IDs, ISO dates, and shift-type IDs stay language-neutral.
- first-calc.com / calc1.ru are out of scope for this phase.
