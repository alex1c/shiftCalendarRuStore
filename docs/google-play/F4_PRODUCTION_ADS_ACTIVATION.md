# F4 — Production Google Play ads activation (owner decision pack)

**Status:** Prepared · **channel still disabled in code**  
**Baseline tip before this work:** `6e3ea88`  
**Not legal advice.**

## Proposed production configuration (to approve)

| Knob | Proposed value | Notes |
|------|----------------|-------|
| Demand | Yandex-only 8.7.0 | No AdMob / no extra networks |
| Play units | `-7…-12` as mapped | Cabinet **PASS** (owner) · Max Revenue CPM |
| RuStore units | `-1…-6` unchanged | Preserve |
| Banners | Sticky bottom on eligible screens | Protected surfaces excluded |
| Share interstitial | After safe share-return | Cooldown shared |
| Launch interstitial | Every **10–15** meaningful cold launches | Random threshold in range |
| Global interstitial cooldown | **120s** | Max **3** / JS session |
| Play `optionalAdsEnabled` | **false → true only on owner flip** | This doc does not flip |
| UNKNOWN (default Play) | Notice → ads on; `setUserConsent(false)` default | Option F |
| CONSENT_REQUIRED refuse | Keep serving; `setUserConsent(false)` | F4 product default after F2 |
| STANDARD (RuStore / explicit RU) | Notice → ads; `setUserConsent(true)` | No voluntary global ads off |
| Analytics | Independent purpose | Unchanged |
| F3 / paid CMP | Not used | Deferred / not required |

## Owner flip checklist (when approved)

1. Set `STORE_CONFIGS.googleplay.optionalAdsEnabled = true` in `src/config/store.ts`.  
2. Update Jest / `validate-release-config.cjs` expectations that currently require GP ads **disabled**.  
3. Rebuild **production** Play AAB (signed) — not done in F4 prep.  
4. Play Console: **Contains ads = Yes**; refresh Data Safety for monetized binary (`PLAY_CONSOLE_OWNER_ANSWERS_RU.md` § monetized).  
5. Do **not** generate artificial clicks on production units.

## Minimum pre-flip verification (remaining)

| Gate | State |
|------|-------|
| Cabinet formats | **PASS** |
| Privacy URL / app-ads.txt | Live |
| Packet capture | Optional (NOT PASS) |
| Commercial NPA fill | Not required as eng hard-stop |

## GO / NO-GO

See `PHASE_OPTION_F_F4_REPORT.md` — **CONDITIONAL GO** pending owner flip + Console + signed AAB.
