# Google Play release gate matrix (F4 final monetized)

**Phase 7 tip:** `6e3ea8836b2637346f24ee890d243ab9df1b5f59`  
**F4 prep:** `82385bc305623dcfe143d7d310100fc36a7aadf6`  
**Updated:** 2026-12-01 (F4 **final** production configuration)

Legend: **Dev blocker** · **Prod blocker** · **Nonblocking**

## Implementation status matrix

| Item | Status | Verified | Notes |
|------|--------|----------|-------|
| Yandex 8.7.0 + manual init | Yes | Prior QA | — |
| Sticky banners + share/launch interstitial | Yes | 5.13 + code | 10–15 launches; 120s cooldown |
| RuStore ads `-1…-6` | Yes | Live | Preserved |
| GP units `-7…-12` | Yes | Cabinet **PASS** | Max CPM |
| **`optionalAdsEnabled` Google Play** | **`true`** | store + validators | F4 final |
| UNKNOWN consent-before-SDK | Yes | Jest | Refuse → no init |
| EEA grant → ads; refuse → no init | Yes | Jest | No NPA-while-serving |
| STANDARD RuStore / explicit RU | Yes | Jest | Notice + consent true |
| Analytics independent | Yes | Code | — |
| F3 | Not integrated | — | Deferred |
| Privacy URL / app-ads.txt | Live | Phase 6.2+ | — |
| Data Safety monetized drafts | Updated | Docs | Owner Console paste |
| Packet capture | NOT PASS | — | Nonblocking if vendor-honest |
| Signing / AAB | Not built | — | **Prod blocker** |
| Feature graphic / framed screenshots | Plan only | Phase 7 | **Prod blocker** for listing |
| B-05 formal Codex | Pending | — | Nonblocking governance |

## Carry-forward (genuine remaining)

| Gate | Class |
|------|-------|
| Signing props + monetized AAB | **Prod blocker** |
| Console create + Ads=Yes + Data Safety/AAID | **Prod blocker** |
| Feature graphic + store screenshots | **Prod blocker** (listing) |
| versionCode 4 owner confirm | **Prod blocker** if collision |
| Packet capture | Nonblocking |
| F3 / paid CMP / NPA commercial proof | Nonblocking / deferred |

## Privacy limitations (not bypassed)

UNKNOWN without F3 requires **explicit ads opt-in**. EEA refuse blocks SDK. `setUserConsent(false)` / demo fill are **not** treated as lawful consent-free processing.
