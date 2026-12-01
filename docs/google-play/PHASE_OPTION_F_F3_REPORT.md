# Option F — F3 report (country signal investigation)

**Verdict:** Proposal ready · **no integration** · Play ads remain **off**  
**Date:** 2026-12-01  
**F2:** Accepted with documented limitations (RU + DE; US/TR skipped)  
**Detail:** `OPTION_F_F3_COUNTRY_SIGNAL.md`

## Concise recommendation

1. **Ship / publish without F3** using Option F UNKNOWN (already F1+F2 verified).
2. **If** regional UX refinement is desired later: owner-approve a **ForestMusic Cloudflare Workers Free** endpoint that returns **ISO country only** (`request.cf.country`), with client timeout + TTL cache + fail-soft to UNKNOWN.
3. **Do not** use raw `https://www.cloudflare.com/cdn-cgi/trace` in production (unsupported third-party dependency). `forest-music.ru` is Apache today — no zone `cdn-cgi` / `CF-IPCountry`.
4. **Yandex** has **no** official client region/GDPR-applies API and **no** official commercial NPA fill verifier beyond **demo units**.

## Estimate

**~2–3 engineering days** after owner approval (Worker + shared client + tests + privacy note). Not started.

## Commercial NPA

Official path = demo blocks only. No supported zero-invalid-traffic commercial fill test under `setUserConsent(false)`.

## Activation gates & shortest path to Google Play publication

F3 is **not** on the critical path.

| Remaining gate | Blocks | Shortest action |
|----------------|--------|-----------------|
| Play Console privacy URL paste | Listing | Paste `https://forest-music.ru/privacy/shiftcalendar/` |
| Data Safety / Ads / AAID Console answers | Listing | Use `PLAY_CONSOLE_OWNER_ANSWERS_RU.md` + vendor pages |
| Production signing properties | Release AAB | Owner supplies signing props |
| Production AAB build + install check | Store binary | Build once signing available (not this F3 task) |
| Store listing / content rating / target audience | Listing | Owner Console |
| `optionalAdsEnabled` flip | **Monetization only** | Separate owner approval after cabinet check; **can publish with ads off** |
| Packet capture “no undeclared tx” | Claim strength | Optional if Data Safety stays vendor-honest |
| F3 Worker | Regional UX only | Owner approval first — **skip for first Play publish** |
| Commercial NPA proof | Revenue confidence | Accept demo limitation or later observe real units without fake clicks |
| Counsel on EEA/NPA | Legal comfort | Optional; do not block engineering publish-with-ads-off |

### Shortest practical path

**Publish Google Play build with ads channel still disabled** → complete Console privacy + Data Safety → signed AAB → submit.  
Enable monetization in a **follow-up** release after owner accepts F2 demo limitations (and optionally F3). No US/TR VPN. No Codex. No F3 wiring without approval.
