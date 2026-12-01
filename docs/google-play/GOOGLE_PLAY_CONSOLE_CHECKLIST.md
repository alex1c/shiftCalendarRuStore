# Google Play Console checklist (Phase 7)

**Package:** `com.calculatorplatform.shiftCalendar` → `com.calculatorplatform.shiftcalendar`  
**Proposed binary:** `1.1.0` (versionCode **4**, owner confirm)  
**Ads channel in code:** `optionalAdsEnabled=false` until separate F4  
**Privacy URL:** `https://forest-music.ru/privacy/shiftcalendar/`  
**Owner answers draft:** `PLAY_CONSOLE_OWNER_ANSWERS_RU.md`

Align declarations with the **actual AAB you upload**. Do not declare a hypothetical ads-on build while shipping ads-off.

## A. Create application

- [ ] Create app with application ID `com.calculatorplatform.shiftcalendar`
- [ ] Default language chosen (recommend RU or EN)
- [ ] App category: **Productivity** / tools-calendar style (owner confirm)
- [ ] Free app
- [ ] Privacy policy URL pasted (EN index above; RU: `.../ru.html` linked from page)

## B. Store listing

- [ ] Paste titles / short / full from `ASO_DRAFT.md` for each enabled locale
- [ ] High-res icon **512×512** (`assets/icon_gpt512.png` candidate)
- [ ] Feature graphic **1024×500** (produce per `STORE_ASSET_PLAN.md`)
- [ ] Phone screenshots (≥2 required; plan has 8)
- [ ] Optional: promo video skipped for first submit

## C. App content / policy

- [ ] Target audience: **18+** / not directed to children
- [ ] Content rating questionnaire (utility calendar; no UGC)
- [ ] News app: No
- [ ] COVID: No
- [ ] Data safety form — see section E
- [ ] Ads declaration — see section D
- [ ] Government apps: No
- [ ] Financial features: No broker features
- [ ] Health: No regulated medical device claims

## D. Ads declaration (must match binary)

**If uploading ads-off Play build (recommended first submit):**

- [ ] Console “Contains ads” = **No** *only if* the uploaded AAB cannot request ads (`optionalAdsEnabled=false` enforced). Re-read `PLAY_CONSOLE_OWNER_ANSWERS_RU.md` §1.
- [ ] When F4 enables the channel, flip Console to **Yes** on the ads-on release.

**Advertising ID:**

- [ ] Declare Advertising ID usage per vendor (Yandex / Play Services identifier present) even if ads channel off — confirm against current Play form + vendor docs for 8.7.0 / AppMetrica 8.5.1.

## E. Data Safety (ads-off first AAB)

- [ ] Collects/shares data: follow draft — optional SDK paths; local schedules stay on-device
- [ ] Encryption in transit: Yes (HTTPS SDK) per vendor
- [ ] Users can request deletion: Yes (email + in-app local clear)
- [ ] Approximate location: **VERIFY** before asserting (IP via vendors) — do not invent
- [ ] Do not claim “no data shared” if analytics can still be granted by user

## F. Release

- [ ] Countries/regions selected
- [ ] Testing track (internal/closed) optional before production
- [ ] Upload **signed** AAB `1.1.0` (4) — **not built in Phase 7**
- [ ] Release notes short (RU/EN)
- [ ] Review warnings; submit

## G. F4 monetization (parallel or first monetized upload)

- [x] Yandex cabinet creative types for units `-7…-12` — **PASS** (owner 2026-12-01)
- [ ] Owner approves `optionalAdsEnabled=true` (`F4_PRODUCTION_ADS_ACTIVATION.md`)
- [ ] Rebuild signed monetized AAB
- [ ] Ads Console = Yes + Data Safety monetized answers
