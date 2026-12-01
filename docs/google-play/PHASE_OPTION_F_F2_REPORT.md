# Option F — F2 OPPO QA report

**Verdict:** No-VPN + **DE VPN** matrices **PASS** for integration / gate behavior · production Play ads **still disabled** · US/TR **not required** for this gate  
**Baseline:** `a2be889` (`feat(privacy): implement Option F UNKNOWN availability vs personalization`)  
**Device:** OPPO CPH2687RU `6af40c5`  
**Production package:** `com.calculatorplatform.shiftcalendar` **preserved** `versionName=1.0.1` / `lastUpdateTime=2026-10-20 14:04:35`  
**QA package:** `com.calculatorplatform.shiftcalendar.qa` (uninstall/reinstall wipe; ColorOS blocks `pm clear`)  
**Codex / emulator / TLS bypass / F3 / rebuilds:** not used for DE tranche  

Evidence root: `docs/google-play/evidence/option-f-f2/`

## Build batch (one batch, reused)

| APK alias | Artifact | Purpose |
|-----------|----------|---------|
| A | `shiftcalendar-qa-googleplay-default-npa0-latest.apk` | UNKNOWN Option F |
| B | `shiftcalendar-qa-googleplay-eea-npa0-latest.apk` | EEA refuse, NPA flag off |
| C | `shiftcalendar-qa-googleplay-eea-npa1-latest.apk` | EEA ± grant/refuse, NPA flag on |
| RuStore | `shiftcalendar-qa-rustore-default-npa0-latest.apk` | STANDARD regression |

## Scenario results — no VPN (egress RU `188.134.88.66`)

| ID | Build / action | Consent UI | SDK init (YandexAds 8.7.0) | Ad request / load | Visible creative | Expected `setUserConsent` (policy) | Result |
|----|----------------|------------|----------------------------|-------------------|------------------|--------------------------------------|--------|
| **U1** | A / Continue | UNKNOWN notice → Продолжить | YES | banner + `onAdLoaded` | **[DEMO AD]** yes | `false` after ack | **PASS** |
| **E1** | B / Decline optional | EEA → Отклонить | **NO** (QA 8.7.0 absent) | none | none on calendar | n/a — no init | **PASS** |
| **E2** | C / Decline optional | EEA → Отклонить | YES | banner + `onAdLoaded` | **[DEMO AD]** yes | `false` after refuse + NPA flag | **PASS** |
| **E3** | C / Allow both | EEA → Разрешить оба | YES | banner + `onAdLoaded` | **[DEMO AD]** yes | `true` after ads grant | **PASS** |
| **R1** | RuStore / Continue | STANDARD notice → Продолжить | YES | banner + `onAdLoaded` | **[DEMO AD]** yes | `true` after STANDARD ack | **PASS** |

## Scenario results — DE VPN (egress DE Berlin `31.70.109.221` / AS8560 IONOS)

Verified before U2: `baseline-de-vpn-ipinfo.json` → `"country":"DE"`. Same existing QA APKs; **no rebuild**.

| ID | Build / action | Consent UI | SDK init (8.7.0) | Ad request / load | Visible creative | Expected `setUserConsent` (policy) | Result |
|----|----------------|------------|------------------|-------------------|------------------|--------------------------------------|--------|
| **U2** | A / Continue | UNKNOWN notice (not EEA) → Продолжить | YES | banner + `onAdLoaded` + `onImpression` | **[Demo Ad]** yes | `false` after ack | **PASS** |
| **E1** | B / Decline | EEA → Отклонить | **NO** QA 8.7.0 (unrelated 8.5.0 elsewhere only) | none | **no banner** on calendar | n/a — gated | **PASS** |
| **E2** | C / Decline | EEA → Отклонить | YES | banner + `onAdLoaded` + `onImpression` | **[Demo Ad]** yes | `false` after refuse + NPA | **PASS** |
| **E3** | C / Allow both | EEA → Разрешить оба | YES | banner + `onAdLoaded` | **[DEMO AD]** yes | `true` after grant | **PASS** |

### Contrast that matters

- **E1 vs E2 (RU and DE):** same EEA refuse UX; **only** `EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE=1` changes outcome from **no SDK init** → **init + demo fill**.
- **U1 / U2 / E2:** demo creatives load on the conservative personalization path (policy `setUserConsent(false)`).
- **U2:** DE egress does **not** flip the app into EEA UI — region remains bake-time UNKNOWN (expected; no GeoIP).

## Evidence quality notes

### What was recorded

- Screenshots: notice/consent before, calendar after with `[DEMO AD]` where applicable.
- Logcat: `Yandex Mobile Ads 8.7.0 initialized successfully`, `Ad type banner was integrated successfully`, `YandexBannerView…onAdLoaded`.
- ipinfo JSON per scenario (all RU).
- Production before/after dumps per scenario.

### Consent API values (important limitation)

Release QA APKs do **not** emit JS `console` lines for `MobileAds.setUserConsent(...)`. Native Logcat on this device also did **not** print the boolean argument.

Therefore consent booleans are recorded as:

1. **Policy / code path** (`regional-ads-policy.ts` + `sdk-consent-bridge.ts` + F2 flag wiring) — expected values in the table above.
2. **Behavioral proof** — E1 no-init vs E2 init-after-refuse demonstrates the NPA-after-refuse gate works.

This is **not** the same as a native log line `setUserConsent(false)`. A future debug/QA logging build could close that gap without enabling production ads; not done here (bounded testing / no rebuild churn).

### BridgelessReactContext noise

`onAdLoaded` still throws a known RN bridge stack line (`unknown:BridgelessReactContext`) while the creative renders. Treated as pre-existing integration noise; fill still observed.

## Distinctions (mandatory)

| Claim | Status |
|-------|--------|
| **Demo fill** | Proven on U1, E2, E3, R1 via `[DEMO AD]` + `onAdLoaded` |
| **Commercial / NPA fill** | **Not proven** — demo units only; no production unit traffic generated |
| **Network evidence** | RU egress + SDK init/load logs; no MITM / TLS bypass |
| **Legal compliance (EEA)** | **Not established** by this QA — fill ≠ lawful basis; counsel/policy ownership remains |

## Official Yandex path for “real fill under `setUserConsent(false)`”

Checked official docs (GDPR + demo blocks + SDK FAQ / Easy Monetization privacy):

- Official **test** path: **demo ad units** (`demo-banner-yandex`, etc.) for integration verification — [Demo blocks](https://ads.yandex.com/helpcenter/ru/dev/android/demo-blocks).
- `setUserConsent` must be passed every launch; GDPR narrative: personal data of GDPR-country users processed only with consent — [GDPR Android](https://ads.yandex.com/helpcenter/en/dev/android/gdpr).
- Official samples still initialize / can request after Decline with consent `false`.
- **No** documented, officially supported procedure to verify **commercial** fill specifically under `setUserConsent(false)` without using real units (and thus real traffic). Doing so with production units risks invalid traffic / premature activation.

**Conclusion:** Yandex’s supported verification for integration is **demo creatives**. Commercial NPA fill remains an empirical production/cabinet observation, not an official test harness.

## VPN / optional geos

- **DE:** completed (U2 + E1/E2/E3).
- **US / TR:** skipped — would not change bake-time region gates; DE already proves egress independence for UNKNOWN UI.

## Recommendation — production activation

| Question | Answer |
|----------|--------|
| Can Option F **engineering** proceed (F1 behavior + F2 NPA-after-refuse flag proven on device under RU and DE)? | **Yes** |
| Should Google Play `optionalAdsEnabled` be flipped **now**? | **No** |
| Why hold activation? | (1) Demo ≠ commercial NPA fill; (2) EEA legal compliance not proven by fill; (3) release builds lack on-device consent boolean log lines |

**Recommended next gates before Play ads on:**

1. Owner explicitly accepts **demo-only** fill proof **or** schedules a later controlled commercial-unit observation (no artificial clicks; production flag still gated).
2. Keep F3 as investigation-only; no GeoIP product dependency for launch.
3. Optional: one QA logging build later if native/JS consent boolean proof is required for audit — not blocking F2 behavioral pass.

## Artifacts / tooling

- Driver: `scripts/option-f-f2-device-run.ps1` (uninstall wipe, Y clamp for ColorOS nav, evidence dump)
- Batch builder: `scripts/build-option-f-f2-qa-apks.ps1` (already executed earlier this session)
- Procedure: `docs/google-play/OPTION_F_F2_OPPO_QA.md`
