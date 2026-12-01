# Option F — F3 free country signal (investigation only)

**Status:** Investigation only — **not integrated**  
**Owner preference:** free, privacy-minimizing country signal; no GPS; no paid GeoIP; no UMP at this stage.

## Purpose

Optional future refinement so known RU / TR / most markets can use STANDARD personalization-after-notice, and known EEA/UK/CH can use CONSENT_REQUIRED, without relying on UNKNOWN forever.

F1/F2 do **not** require this signal.

## Candidate approaches (no code wiring yet)

| Candidate | What it returns | Privacy | Reliability | Cost | Notes |
|-----------|-----------------|---------|-------------|------|-------|
| Cloudflare `cdn-cgi/trace` | `loc=XX` country | Low (country code) | Good; CDN anycast | Free | Simple HTTPS GET; cache result |
| `ipinfo.io` / similar free HTTP | JSON country | Low–medium | Good | Free tier / rate limits | Used in QA VPN matrix only today |
| Device VPN egress (manual QA) | Country via ipinfo | N/A | Manual | Free | Not a runtime signal |
| Google UMP geography | GDPR-required boolean | Google sees request | Industry | Free SDK | **Out of scope** this stage |
| Paid GeoIP DB/SDK | Country | Higher | Higher | Paid | **Forbidden** without approval |

## Recommended investigation next step (not implementation)

1. From OPPO (and PC), `curl` Cloudflare trace under RU/DE/US/TR VPN; compare `loc=` to ipinfo.
2. Document false positives (VPN, CGNAT, carrier NAT).
3. If owner later approves integration: one HTTPS call, cache in memory/disk, disclose in privacy policy, fail soft to Option F UNKNOWN gates (never fail open to personalized consent).

## Non-goals

- No GPS / location permission
- No background tracking
- No treating country code as legal proof of citizenship
- No automatic production ads enablement
