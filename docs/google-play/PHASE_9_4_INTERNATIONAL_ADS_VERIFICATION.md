# Phase 9.4 — Yandex international ads verification (owner VPN)

**Status:** Procedure ready — owner switches VPN manually on OPPO CPH2687RU.  
**Provider:** Yandex Mobile Ads only. **No AdMob. No Yango onboarding.**  
**UMP:** Inactive in release/QA configuration (code preserved, opt-in only).

## Commercial vs demo

| Build | Flag | Units | Purpose |
|-------|------|-------|---------|
| Ordinary QA | `EXPO_PUBLIC_QA_DEMO_ADS=1` (default script) | `demo-*-yandex` | Integration / UI — **not** commercial demand |
| Commercial verification QA | `-CommercialAds` → `EXPO_PUBLIC_QA_COMMERCIAL_ADS=1` | Play `R-M-20020358-7…12` | Bounded inventory probe |
| Production | `APP_VARIANT=production` | Real units | Store builds (not this phase) |

Package for both QA modes: `com.calculatorplatform.shiftcalendar.qa`  
Production RuStore `com.calculatorplatform.shiftcalendar` is **never** replaced.

## Publisher-rules compliance (bounded)

Allowed:

- Natural cold start and short navigation on calendar / today / stats.
- One natural share-path interstitial **only if** the app’s existing eligibility already fires (do not force spam).
- Record no-fill / errors without retry storms.
- Compare Partner Statistics **after** the session (requests / served / country if available).

Forbidden (Yandex participation rules):

- Artificial impression or click inflation.
- Clicking ads “to test”.
- Rapid refresh / reload loops.
- Automated VPN hopping scripts.
- Editing ad creatives or redirecting clicks.

Official integration-only path remains **demo units**. Commercial probe uses **Active** app + real `R-M-…` with **minimal natural** traffic.

## Build / install

```powershell
cd D:\petProject\shiftCalendarRuStore
.\scripts\build-qa-apk.ps1 -Store googleplay -CommercialAds -DeviceSerial 6af40c5
```

Ordinary demo QA (unchanged):

```powershell
.\scripts\build-qa-apk.ps1 -Store googleplay -DeviceSerial 6af40c5
```

## Owner VPN instructions (exact)

Device: **OPPO CPH2687RU** (`adb` serial typically `6af40c5`).  
App label: **Мой график смен QA**.

### Before each country

1. Open your VPN app; connect to the target exit country (or disconnect for Russia).  
2. Confirm the VPN status shows the intended country.  
3. Force-stop QA app: Settings → Apps → Мой график смен QA → Force stop (or `adb shell am force-stop com.calculatorplatform.shiftcalendar.qa`).  
4. Launch QA app cold.  
5. Complete **first-party consent** honestly (do not bypass):
   - For Play UNKNOWN / EEA-style gates: grant **ads** to allow SDK init when required; set analytics as you prefer (independent).  
   - Passes `setUserConsent` accordingly — do not invent consent.

### During session (≤5–10 minutes)

1. Open **Calendar** and **Today** — observe sticky **banner** (wait ≥2 seconds in view).  
2. Do **not** tap the ad.  
3. If an interstitial becomes eligible through normal share/export or launch policy, note load vs no-fill — do **not** repeatedly trigger.  
4. Note any on-screen empty slot or logcat Yandex error (optional: owner or agent captures one bounded log).  

### After session

1. Force-stop the app.  
2. Switch VPN to the next country (or disconnect).  
3. In Yandex Advertising Network → Statistics, check the time window for country / served / eCPM if the UI offers geo filter.  
4. Fill the result table (below / report).

### Country order

1. Russia — **VPN off**  
2. USA  
3. Turkey  
4. Brazil (when practical)  
5. Indonesia  
6. UK  
7. Germany  

## Result row template

| Country | VPN | Observed network country | Consent ads/analytics | SDK init | Banner | Interstitial | Errors / no-fill | Demo or commercial unit? | Partner Statistics note |
|---------|-----|--------------------------|------------------------|----------|--------|--------------|------------------|--------------------------|-------------------------|
| RU | off | | | | | | | commercial `R-M-…` | |
| US | on | | | | | | | | |
| TR | on | | | | | | | | |

## UMP isolation (expected)

- `usesGoogleUmp === false` unless `EXPO_PUBLIC_ENABLE_GOOGLE_UMP=1`  
- No `withGoogleUmpPlayOnly` in `app.json` plugins  
- `google-ump-consent` excluded from Expo autolinking  
- No AdMob APPLICATION_ID in extra  
- RuStore STANDARD path unchanged  
