# Bounded OPPO VPN matrix — owner actions (Phase 6.2 addendum)

**Goal:** Confirm device egress country under the owner’s existing VPN for RU / DE / US / TR.  
**Not a goal:** Prove Yandex fill under production GP units (channel still off).  
**Not a goal:** Change app jurisdiction logic (app does **not** read IP today).

## Device

| Field | Value |
|-------|--------|
| Device | OPPO CPH2687RU `6af40c5` |
| QA package | `com.calculatorplatform.shiftcalendar.qa` |
| VPN apps seen installed | Outline, WireGuard, Browsec, TurboVPN |

## Procedure (≤15 minutes total)

For each row:

1. Connect VPN exit for that country (owner chooses which installed client).
2. Wait until the VPN shows connected.
3. From a PC with ADB:

```powershell
adb -s 6af40c5 shell "curl -s --max-time 10 https://ipinfo.io/json"
```

4. Paste JSON into `docs/google-play/evidence/phase-6.2-vpn/<code>-ipinfo.json`.
5. Optional: cold-start QA app once; screenshot consent/notice UI. Expect **no UI change from VPN alone** (region comes from store / `EXPO_PUBLIC_PRIVACY_REGION`, not IP).

| Code | Target egress | Status | Evidence file |
|------|---------------|--------|---------------|
| RU | Russia | **CAPTURED** 2026-12-01 (no VPN; home ISP) | `ru-baseline-ip.txt` |
| DE | Germany | **OWNER** — connect DE exit, capture | `de-ipinfo.json` (pending) |
| US | United States | **OWNER** — connect US exit, capture | `us-ipinfo.json` (pending) |
| TR | Turkey | **OWNER** — connect TR exit, capture | `tr-ipinfo.json` (pending) |

## What this matrix can / cannot prove

| Can prove | Cannot prove |
|-----------|--------------|
| VPN exits actually change device public IP country | That Yandex SDK exposes GDPR applicability to the app |
| App consent UI is independent of VPN (unless env override) | Legal jurisdiction of a human user |
| Readiness for a future privacy-minimizing IP country check | NPA fill with `setUserConsent(false)` without a dedicated QA experiment |

## Stop conditions

- Do not install MITM CAs or disable TLS.
- Do not enable Play `optionalAdsEnabled`.
- Do not buy a GeoIP product during this matrix.
- If a country exit is unavailable on the current VPN plan, mark the row **SKIPPED** with reason and continue.
