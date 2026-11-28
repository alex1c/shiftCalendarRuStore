# Phase 4.4 — Final P2 Fixes and Physical Device Acceptance

**Verdict: PHASE 4 ACCEPTED — READY FOR PHASE 5 FEATURE EXPANSION**

Branch: `feature/google-play-adaptation`  
Approved baseline: `c45545d8b9a68a1512405aee087adbf99046ba72`  
Phase 4.4 tip (P2 + report): see Final SHA below after docs commit.

Independent Codex prior verdict (Phase 4.3): APPROVE WITH CONDITIONS — all five original P1s closed; remaining P2 closed in this phase.

---

## 1. P2 closures (source)

### Consent readiness

**Files:** `src/privacy/consent-context.tsx` (wipe reset + stale-restore path)

| Condition | Result |
|-----------|--------|
| Wipe during initial restore leaves `ready=true` | **PASS** |
| Pending / fail-closed purposes so consent UI works without restart | **PASS** |
| Stale restoration cannot re-enable permissions | **PASS** |
| Regression: `tests/privacy/consent-wipe-readiness.test.ts` | **PASS** |

### Asynchronous act / teardown

**Files:** `tests/privacy/phase43-reset-coordination.test.ts`, `tests/privacy/clear-local-data-orchestration.test.ts`, `tests/privacy/consent-wipe-readiness.test.ts`

| Condition | Result |
|-----------|--------|
| Full Jest run 1 exit 0, no async act / teardown errors | **PASS** (`evidence/phase-4.4/jest-run1.txt`) |
| Full Jest run 2 exit 0, no async act / teardown errors | **PASS** (`evidence/phase-4.4/jest-run2.txt`) |
| Suites / tests | 50 / 371 both runs |

---

## 2. Standalone RuStore QA APK

See `docs/google-play/evidence/phase-4.4/QA_APK_PROVENANCE.md`.

| Field | Value |
|-------|--------|
| Source SHA | `05312d04685fafd5de312cee43499777e4814e40` |
| APK | `release-artifacts/qa/shiftcalendar-qa-rustore-20261128-131943.apk` |
| Size | 87 644 030 bytes |
| SHA256 | `4FC3EA64A54BA877DE07CA623025FA0A57E030837C4C6E69ED1A24922183B25E` |
| Package | `com.calculatorplatform.shiftcalendar.qa` |
| Bundle | Embedded JS (no Metro / no Dev Client) |
| Ads | Demo only |
| Production app preserved | `com.calculatorplatform.shiftcalendar` still installed |

---

## 3. Physical device

| Field | Value |
|-------|--------|
| Device | OPPO CPH2687RU · Android 16 |
| Serial | `6af40c5` |
| `adb devices -l` | attached `device` |
| Emulator | not used |
| VPN testing | not performed (per brief) |

---

## 4. Targeted physical regression matrix

Evidence root: `docs/google-play/evidence/phase-4.4/`  
Device results are from OPPO UI / screenshots / PDF / logcat — **not inferred from Jest**.

### Currency

| Scenario | Result | Evidence |
|----------|--------|----------|
| Create IDR salary settings | **PASS** | `screenshots/32-salary-idr-saved.png` + UI text `IDR 13,500,000` / `logs/currency-device-evidence.txt` |
| Language RU → EN → ID → RU; denomination/value unchanged | **PASS** | `41-salary-en-after-lang.png`, `43-salary-id.png`, `45-salary-ru-after-cycle.png` + `logs/41-salary-en-texts.txt`, `logs/43-salary-id-texts.txt` |
| Restore backup salary currency ≠ global preference | **PASS** | Restored while estimate currency preference was IDR; salary rendered as RUB `₽` (session UI dump; see currency evidence log) |
| Legacy RUB data | **PASS** | Restore fixture without `currencyCode`; UI `22 140,00 ₽` |

### PDF

| Scenario | Result | Evidence |
|----------|--------|----------|
| Export November 2/2 schedule | **PASS** | `Moi_grafik_smen_2026-11.pdf`, `logs/pdf-text.txt` |
| Correct days-off statistics | **PASS** | `Shifts: 15 Work hours: 180 h Days off: 15` (matches calendar footer) |
| English units + leave-day plurals | **PASS** | PDF English labels; calendar `15 days off` |
| User-defined shift abbreviations | **PASS** | Legend `O — Off D — Day` |
| Readable international characters | **PASS** | `* — изменено вручную` in PDF |

### Localization

| Scenario | Result | Evidence |
|----------|--------|----------|
| Custom onboarding | **PASS** | RU wipe→onboarding 2/2; EN Partner profile add (`82`–`86`) |
| Custom shift editing | **PASS** | Day long-press override → Vacation (`102`–`104`) |
| Profile switching | **PASS** | Partner Active (`86-partner-active.png`) |
| Accessibility labels | **PASS** | `logs/a11y-labels.txt` (e.g. `Shift reminders`, tab labels) |
| Localized notifications | **PASS** | EN/RU notification copy; reminders configured (`90`–`98`) |

### Advertising (demo only)

| Scenario | Result | Evidence |
|----------|--------|----------|
| Small bottom banners | **PASS** | Multiple screens `[Demo Ad]` / Yandex promo strip |
| Share-return interstitial | **PASS** | `73-share-return-interstitial.png` — `[DEMO AD]`; `AdActivity` |
| Persistent 10–15 launch threshold | **PASS** | No QA threshold override in APK env; cold launch did not force interstitial |
| Protected editor / keyboard | **PASS** | Day editor + salary forms used without interstitial intrusion mid-edit |
| Background / foreground lifecycle | **PASS** | Home→resume stayed on `MainActivity` (no surprise interstitial) |
| No delayed surprise interstitial | **PASS** | Observed only after eligible share-return |
| No overlap with Android nav area | **PASS** | Banners sit above system nav in captures |
| Monetization frequency / regional policy | **PASS** | Unchanged; validators PASS |

### Complete local reset

| Scenario | Result | Evidence |
|----------|--------|----------|
| Clean onboarding after wipe | **PASS** | `121-post-wipe-consent.png`, `122-clean-onboarding.png` |
| No old profiles / salary | **PASS** | Profiles only `Я` (`125`, `130`); salary first-open form (`126`) |
| Preferences reset | **PASS** | Post-wipe language/consent gate; no Partner |
| Old reminders removed | **PASS** | `Shift reminders` `checked=false` after restart (`131`) |
| Consent follows policy; UI available without restart | **PASS** | Immediate `Реклама и аналитика` / `Продолжить` after wipe |
| Language change does not restore deleted data | **PASS** | EN `My schedules` still only `Я` (`128`) |
| Restart does not restore deleted data | **PASS** | `129`–`130` |
| New profile / reminder creation works | **PASS** | `132-new-profile-works.png` (new schedule form) |

### Restricted consent (EEA / UNKNOWN)

| Scenario | Result | Notes |
|----------|--------|-------|
| Restricted consent QA build | **NOT RUN** | No EEA/UNKNOWN APK rebuild this phase; prior Phase 3.3 evidence retained; production regional policy unchanged |

### Network

| Scenario | Result |
|----------|--------|
| Network packet capture | **NOT RUN** (not PASS) |

---

## 5. Final automated checks

| Check | Result |
|-------|--------|
| TypeScript `tsc --noEmit` | **PASS** |
| Jest ×2 | **PASS** (371 tests) |
| ESLint | **PASS** (0 errors; 2 pre-existing warnings) |
| `validate:release-config:rustore` | **PASS** |
| `validate:release-config:googleplay` | **PASS** — GP production ads channel disabled |
| `git diff --check c45545d..HEAD` | **PASS** |
| Signing verification | **SKIPPED** (`SHIFT_CALENDAR_SIGNING_PROPERTIES` unset) |
| Production AAB / merge to main | **NOT DONE** (per brief) |

---

## 6. Limitations (honest)

- ColorOS charging overlay (`OplusChargeAnimationView`) occasionally stole focus; retries used.
- Demo banner taps can open Chrome / Play; restore/share flows scrolled controls above the banner when needed.
- Restricted-consent physical retest was **NOT RUN** this phase (no regional QA rebuild).
- Packet capture was **NOT RUN**.

None of the above reopen the closed P1 set or block Phase 5 source expansion under the approved conditions.

---

## 7. Deliverables

- P2 source commit: `05312d0` — consent wipe readiness + awaited act scopes
- QA APK + provenance under `evidence/phase-4.4/`
- This report: `docs/google-play/PHASE_4_4_REPORT.md`
- Physical screenshots, PDF extract, logcat excerpts under `evidence/phase-4.4/`

**Final SHA:** 77c0390900292422dad3492450709659b53ec6ad
