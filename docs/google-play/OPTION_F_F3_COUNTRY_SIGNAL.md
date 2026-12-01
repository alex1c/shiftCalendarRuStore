# Option F — F3 free country signal (investigation + proposal)

**Status:** Investigation complete · **proposal only** · **not integrated** · **owner approval required before any endpoint or client wiring**  
**Baseline context:** F1 `a2be889` · F2 OPPO QA accepted (RU + DE) with documented limitations  
**Checked:** 2026-12-01  

## Purpose

Optional refinement so **likely** RU / TR / most markets can use STANDARD personalization-after-notice, and **likely** EEA/UK/CH can use CONSENT_REQUIRED — without treating IP as legal proof of jurisdiction.

F1/F2 **do not** require this signal. Google Play publication **must not** wait on F3.

## Hard requirements (owner)

| Requirement | Design rule |
|-------------|-------------|
| No GPS / location permissions | Network country guess only |
| No paid services | Cloudflare Free / Workers Free only |
| No persistent IP storage | Persist **ISO country code** only (optional short TTL); never store IP |
| No unnecessary third-party tracking | Prefer first-party ForestMusic Worker; no analytics SDKs for geo |
| Country code only | Response body: ISO-3166-1 alpha-2 (or `XX`) |
| Bounded timeout | Client ≤ ~2s; fail soft |
| No startup blocking | Fetch after first paint / idle; consent UI may use last known or UNKNOWN |
| No repeat every screen / launch | At most once per cold period; disk TTL e.g. 24–72h |
| No definitive jurisdiction from IP alone | Signal → **hint** for mode selection; privacy copy stays honest |
| Preserve consent + withdrawal | CONSENT_REQUIRED UX unchanged when hinted EEA/UK/CH |
| Maximize lawful ad availability | Fail → Option F UNKNOWN (ads after notice, `setUserConsent(false)`), never fail-open to personalized |

---

## Comparison

### 1. Cloudflare country signal (direct `cdn-cgi/trace`)

| Aspect | Finding |
|--------|---------|
| Mechanism | `GET https://www.cloudflare.com/cdn-cgi/trace` → parse `loc=XX` |
| Probe (PC, 2026-12-01) | Returned `loc=NL` (egress-dependent). Works without owning a zone |
| Cost | Free |
| Reliability | Empirically works; **not** a documented product API for publishers. `/cdn-cgi/` is CF-managed; behavior can change |
| Privacy | App contacts **Cloudflare Inc.**; IP processed under [CF Privacy Policy](https://www.cloudflare.com/privacypolicy/) / [GDPR FAQs](https://www.cloudflare.com/trust-hub/gdpr/). Extra third party vs first-party Worker |
| Terms / ops risk | Using corporate/marketing host as a silent geo API is fragile and may conflict with acceptable-use expectations; unsupported SLA |
| Accuracy | CF documents IP geolocation as **estimate**, **no SLA**, unsuitable as sole compliance-critical signal ([IP geolocation](https://developers.cloudflare.com/network/ip-geolocation/)) |
| Fit | **Reject as production dependency.** OK for manual QA only (alongside ipinfo) |

**Note:** `forest-music.ru` is currently **Apache**, not Cloudflare-proxied (`Server: Apache/2.4.58`). `https://forest-music.ru/cdn-cgi/trace` → **404**. Zone-proxy `CF-IPCountry` is unavailable on that origin today.

### 2. Country-only endpoint on existing ForestMusic infrastructure (recommended path if F3 approved)

| Aspect | Finding |
|--------|---------|
| Mechanism | Tiny **Cloudflare Worker** (Free) on `*.workers.dev` **or** a new subdomain (e.g. `geo.forest-music.ru`) after owner DNS/CF setup. Handler reads `request.cf.country` (same value as `CF-IPCountry`, Free plan) and returns **only** that code |
| Example response | `{"country":"DE"}` or plain `DE` — no IP, city, ASN, or logs in app-controlled code |
| Cost | Workers Free: 100k req/day — enough for ForestMusic portfolio if client caches aggressively |
| Reliability | Official `request.cf.country` on Workers; still an IP estimate (same CF caveats / no accuracy SLA) |
| Privacy | Prefer first-party hostname when DNS allows. Disable Workers Logs for this route if possible; **do not** `console.log` IP. Disclose “approximate country via CDN” in privacy policy |
| Reuse | One endpoint for **all** ForestMusic apps |
| Ops | Does **not** require moving `forest-music.ru` Apache landing; `workers.dev` avoids touching existing host |
| Fit | **Preferred integration candidate — pending owner approval.** Minimal surface |

**Non-preferred variant:** Proxy entire `forest-music.ru` through Cloudflare solely for `CF-IPCountry` at origin — larger blast radius; avoid unless already planned for other reasons.

**Do not** build a custom GeoIP DB or call ipinfo from production apps (rate limits, JSON richer than country, third-party).

### 3. Supported Yandex SDK regional signal

| Aspect | Finding |
|--------|---------|
| Client “GDPR applies here?” API | **None** in Mobile Ads SDK 8.7.0 public docs |
| Publisher duty | Determine consent UX yourself; call `setUserConsent` every launch ([GDPR](https://ads.yandex.com/helpcenter/en/dev/android/gdpr), [FAQ](https://ads.yandex.com/helpcenter/en/support/faq/sdk-integration)) |
| TCF keys | SDK may read `IABTCF_*` if a **CMP** wrote them — not a free Yandex geo API; paid/certified CMP out of scope |
| Open Bidding | Publisher may send `X-Country-Code` / ORTB geo — **input**, not SDK detection |
| Fit | **Not available** as F3 signal source |

### 4. Existing UNKNOWN fallback (no external country detection)

| Aspect | Finding |
|--------|---------|
| Behavior | Play / unspecified → Option F UNKNOWN: monetization notice → ads on; `setUserConsent(false)` default |
| F2 evidence | RU + DE: demo fill after notice; EEA refuse±NPA flag contrast verified |
| Privacy | No geo network call |
| Availability | Maximizes serve under conservative personalization |
| Gap | Likely-EEA users may see UNKNOWN notice instead of full CONSENT_REQUIRED toggles; likely-RU Play users stay conservative personalization until F3/explicit region |
| Fit | **Default ship path.** Production-ready without F3 |

---

## Commercial NPA fill verification (Yandex)

**Question:** Official way to verify **real commercial** fill under `setUserConsent(false)` without invalid traffic?

**Answer:** **No.** Official supported test path remains **demo ad units** only ([demo blocks](https://ads.yandex.com/helpcenter/en/dev/android/demo-blocks)). Docs do **not** provide a sandbox commercial-fill harness for consent=false. Observing production-unit fill implies real inventory traffic; artificial clicks/impressions remain forbidden. F2 demo proof ≠ commercial NPA SLA.

---

## Recommendation

| Decision | Choice |
|----------|--------|
| For Google Play publication now | **Keep option 4 (UNKNOWN).** Do **not** block release on F3 |
| If owner later wants better regional UX | **Approve option 2:** ForestMusic Cloudflare Worker (Free) country-only endpoint + shared client helper |
| Reject | Production use of raw `cloudflare.com/cdn-cgi/trace`; paid GeoIP; GPS; Yandex (nonexistent) region API |
| Integration now | **Forbidden** until explicit owner approval (this doc is proposal only) |

### Mapping rules (if approved later)

```
country ∈ EEA∪{GB,CH}     → hint CONSENT_REQUIRED
country ∈ {RU, TR, …}     → hint STANDARD (owner list)
country XX / timeout / err → UNKNOWN Option F (fail soft)
never                     → personalized true without durable grant
```

IP hint must **not** override an explicit `EXPO_PUBLIC_PRIVACY_REGION` / owner override. Withdrawal and EEA refuse paths remain mandatory when mode is CONSENT_REQUIRED. NPA-after-refuse stays QA-flagged until owner promotes.

### Implementation estimate (after approval only)

| Work | Effort |
|------|--------|
| Worker stub + deploy (`workers.dev` or subdomain) | **0.5 day** |
| Shared TS client (timeout, single-flight, TTL cache of country code only, fail → UNKNOWN) | **0.5–1 day** |
| Wire into `regional-ads-policy` + Jest | **0.5 day** |
| Privacy policy one-liner + ForestMusicDevTools playbook note | **0.5 day** |
| **Total** | **~2–3 engineering days** (no GPS, no paid tier, no architecture sprawl) |

No new APK required to **stand up** the Worker. App integration implies a later normal release build — not part of this investigation.

---

## Non-goals

- No GPS / location permission  
- No background tracking / per-screen polling  
- No treating country code as citizenship or lawful-basis proof  
- No automatic `optionalAdsEnabled` flip  
- No UMP / paid CMP / paid GeoIP  
- No Codex / emulator / TLS bypass for this investigation  

## Owner approval checklist (before any code)

- [ ] Approve Cloudflare Workers Free country-only endpoint for ForestMusic  
- [ ] Choose hostname: `workers.dev` (fastest) vs `geo.forest-music.ru`  
- [ ] Accept IP→country as non-authoritative hint + privacy disclosure  
- [ ] Confirm fail-soft = Option F UNKNOWN  
- [ ] Confirm Play ads remain off until separate monetization gate  
