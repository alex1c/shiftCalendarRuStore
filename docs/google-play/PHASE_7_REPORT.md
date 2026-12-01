# Phase 7 — Release freeze, ASO and store assets

**Verdict: PHASE 7 — STORE LISTING AND RELEASE PREPARATION READY.**

| Field | Value |
|-------|--------|
| Branch | `feature/google-play-adaptation` |
| Expected baseline | `a2be889dbc1ec0ef97c9ad0b8eeb5642f7dfb3fa` |
| Final SHA | `913c38b74e5016787c4a0b3d82ae61d1e2e8442d` |
| Codex | **Not invoked** |
| F3 implementation | **Deferred** |
| F4 ads activation | **Parallel / separate** — not enabled here |
| Production AAB / Play upload / main merge | **Not performed** |

## 1. Repository stabilization

Committed legitimate F2/F3 documentation, curated F2 evidence (excluding raw megabyte logcats / batch logs), QA scripts, and QA-only NPA runtime wiring.

**Not committed:** APKs, `release-artifacts` binaries, module `android/build` outputs, `tmp*`, credentials, unrelated bulky historical build logs.

**Production safety:** `adsNpaAfterRefuse` embeds into `expo.extra` **only** when `APP_VARIANT=qa` **and** `EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE=1`. Google Play `optionalAdsEnabled` remains **false**. RuStore STANDARD ads path unchanged.

## 2. Release version

| Item | Value |
|------|-------|
| Package | `com.calculatorplatform.shiftcalendar` (unchanged) |
| versionName | **`1.1.0`** |
| versionCode | **`4`** (owner must confirm unused on both stores) |
| Multi-store | Preserved (`APP_STORE=rustore\|googleplay`) |
| Signing keys | Unchanged — existing upload keystore via `SHIFT_CALENDAR_SIGNING_PROPERTIES` |

**RuStore implication:** after Play (or any channel) ships versionCode **4**, the next RuStore binary must use **≥ 5**. Do not maintain separate VC counters for the same applicationId.

## 3. ASO

Finalized copy-ready listings for **10** locales in `ASO_DRAFT.md` (titles, short, full, keywords, benefits).  
Competitor terminology sampled from public Play pages (EN/RU); **no invented search volumes**.  
Does not claim ad-free; does not promise unimplemented features.

## 4. Store visual assets

Plan: `STORE_ASSET_PLAN.md`.

| Asset | Status |
|-------|--------|
| 512×512 listing icon candidate | `assets/icon_gpt512.png` present (512×512) — owner confirm |
| Feature graphic 1024×500 | **Missing** — design brief provided |
| 8 screenshot slots + shared caption system | Plan + 10-locale captions ready |
| Framed store screenshots | **Not produced** this phase (sources inventoried) |

Icon redesign: **not** performed.

## 5. Release preparation

| Deliverable | Path |
|-------------|------|
| Signing owner guide | `SIGNING_SETUP_OWNER.md` |
| Console checklist | `GOOGLE_PLAY_CONSOLE_CHECKLIST.md` |
| Gate matrix | `GOOGLE_PLAY_RELEASE_GATE_MATRIX.md` (Phase 7) |
| Data Safety answers | Existing `PLAY_CONSOLE_OWNER_ANSWERS_RU.md` — align to **ads-off** AAB |

### Live URL recheck (Phase 7)

| URL | Result |
|-----|--------|
| `https://forest-music.ru/privacy/shiftcalendar/` | HTTP content OK (policy live) |
| `https://forest-music.ru/app-ads.txt` | Live; includes `yandex.com, 330008077, DIRECT` |

## 6. Verification

| Gate | Result |
|------|--------|
| Jest full | **79** suites / **584** tests — exit **0** (`evidence/phase-7-jest.txt`) |
| `tsc --noEmit` | PASS (exit 0) after consent-policy narrowing fix |
| `validate-release-config --store=googleplay` | PASS (signing SKIPPED; ads channel disabled) |
| `validate-release-config --store=rustore` | PASS (signing SKIPPED) |

No full physical feature QA repeat. No production AAB.

## 7. Remaining owner actions (exact)

1. Confirm versionCode **4** is free; else pick next free monotonic code and re-bump.
2. Place `SHIFT_CALENDAR_SIGNING_PROPERTIES` + existing keystore (`SIGNING_SETUP_OWNER.md`).
3. Create Play app; paste privacy URL; fill Console checklist for **ads-off** binary.
4. Approve/produce feature graphic 1024×500; framed screenshots (min RU+EN).
5. Confirm 512 icon upload.
6. After signing: authorize production AAB build (later phase) — not done here.
7. F4 parallel: cabinet `-7…-12`, then ads enable approval.

## Restrictions honored

No Codex · no new product features · no F3 wiring · no new VPN tests · no production ads · no production AAB · no Play upload · no main merge.
