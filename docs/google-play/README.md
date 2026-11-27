# Google Play adaptation — Мой график смен

Phase folder for the international / Google Play track of
`com.calculatorplatform.shiftcalendar` while keeping the existing RuStore
channel in the **same** repository.

## Status

| Item | State |
|------|--------|
| Phase 0 audit | Accepted |
| Phase 1 multi-store architecture | Implemented |
| Phase 2 privacy/consent foundation | Implemented — **CMP decision / runtime validation still required** |
| Consent / CMP | First-party durable gate hardened in Phase 2.2; certified CMP **not** registered |
| Phase 2.2 | `PHASE_2_2_REPORT.md`, `ANDROID_PRIVACY_QA.md` — hardened; device QA continued in 3.1 |
| Phase 3 | `PHASE_3_REPORT.md`, `AD_PLACEMENT_MATRIX.md`, `ADS_SDK_UPGRADE.md` — GP ads still disabled |
| Phase 3.1 | `PHASE_3_1_REPORT.md`, updated `ADS_RUNTIME_QA.md` / `ANDROID_PRIVACY_QA.md` — OPPO Android 16 QA APK; **PASS WITH CONDITIONS** |
| Phase 3.2 | `PHASE_3_2_REPORT.md`, `REGIONAL_ADS_POLICY.md`, `YANDEX_CONSENT_BEHAVIOR.md` — revenue-first regional modes; GP ads still disabled |
| app-ads.txt | https://forest-music.ru/app-ads.txt (Landing SHA `06b862b1…`) |
| Full i18n | RU+EN privacy strings only; 10 locales still planned |
| Play listing live | Not published |
| Policy eligibility | **Provisional** |

## Build-time store selection

```bash
# Development (APP_STORE optional — defaults to rustore)
npx expo start

# Inspect resolved Expo config
npm run config:rustore
npm run config:googleplay
npm run config:production:rustore
npm run config:production:googleplay

# Release validation (explicit store required)
npm run validate:release-config:rustore
npm run validate:release-config:googleplay
```

Production prebuild / AAB (later phases) must set:

```text
APP_VARIANT=production
APP_STORE=rustore|googleplay
```

Missing or invalid `APP_STORE` in production **fails closed** (no silent RuStore fallback).

## Key modules

| Module | Role |
|--------|------|
| `app.config.ts` | Embeds `extra.storeId` + `extra.appVariant` |
| `src/config/store.ts` | `STORE_CONFIGS`, URLs, SDK enable flags |
| `src/config/active-store.ts` | Runtime accessor + fail-closed rules |
| `src/config/release.ts` | About / PDF / identity getters |
| `src/config/ads.ts` | RuStore units + Google Play logical placements (IDs null) |
| `scripts/validate-release-config.cjs` | Store-aware release gate |

## Privacy publishing

Canonical future privacy center: [ForestMusicLanding](https://github.com/alex1c/ForestMusicLanding)
planned URL `https://forest-music.ru/privacy/shiftcalendar/` (not verified published yet).

RuStore continues to use the published GitHub Pages policy until Landing content is reviewed and deployed.

## Related docs

- `PHASE_1_REPORT.md` — this phase’s decisions and open items
- ForestMusic DevTools: `playbooks/GOOGLE_PLAY_PUBLICATION.md`, PR `#1` privacy/ads playbooks
- BP Diary multi-store reference (architecture only — do not copy product IDs)
