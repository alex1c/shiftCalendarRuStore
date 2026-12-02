# Initial country prioritization (Phase 8)

**Scope:** Closed-test / first production geography recommendations for Google Play.  
**Does not change** regional advertising or privacy policy code paths.

## Principles

1. Ship where localized metadata + screenshots already exist.
2. Prefer markets where ForestMusic already operates ads/consent patterns (RU experience on RuStore; Option F Play consent for EEA).
3. Avoid “all countries” on day one for a new personal developer account — start measurable, then expand.
4. Country ≠ language: one language listing serves many countries (e.g. `es` for ES + LATAM gradually).

## Priority tiers

### Tier 1 — first closed test / early production

| Country | Listing language | Why |
|---------|------------------|-----|
| United States | en | Default listing language; largest English Play discovery surface |
| United Kingdom | en | English metadata reuse; EEA/UK consent path already designed |
| Germany | de | Strong `Dienstplan` search language; existing DE QA signal |
| Russia | ru | Existing RuStore product brand and user language (Play availability subject to Console/account policy) |

### Tier 2 — expand after install/conversion baseline

| Country | Listing language | Why |
|---------|------------------|-----|
| Spain | es | Localized es pack ready |
| France | fr | Localized fr pack; native planning terminology |
| Italy | it | Localized it pack |
| Poland | pl | Localized pl pack; shift-work employment common |
| Brazil | pt-BR | Localized pt-BR pack; large Android base |
| Turkey | tr | Localized tr pack |
| Indonesia | id | Localized id pack; large Android base |

### Tier 3 — later / selective

- Other English-speaking countries (CA, AU, IE, NZ) once EN conversion is known.
- Additional Spanish-speaking LATAM countries using `es` listing after ES/US baseline.
- Portuguese Portugal only after reviewing whether `pt-BR` copy is acceptable or a `pt-PT` pass is needed (not in Phase 8).

## Explicit non-goals for Phase 8

- No publication in this phase.
- No change to ads geography matrices.
- No inventing revenue forecasts per country.

## Measurement after go-live

Per Tier 1 country: listing visitors, store conversion, organic search share, D1 retention, crash-free rate. Promote a Tier 2 country only when Tier 1 instrumentation is readable for ≥14 days of meaningful traffic (or after closed-test opt-in requirements are met).
