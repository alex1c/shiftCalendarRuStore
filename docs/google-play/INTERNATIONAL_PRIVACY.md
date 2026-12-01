# International privacy — requirements matrix (draft)

**Not legal advice.** Templates and competitor structure reviews do not equal worldwide compliance.

## Planned public URL

`https://forest-music.ru/privacy/shiftcalendar/` (ForestMusicLanding privacy center) — **planned, not published in this phase**.

## Target locales (pre-public)

RU, EN, DE, ES, FR, PT-BR, IT, PL, TR, ID — UI scaffolding starts RU+EN.

## Regulatory themes to review with counsel / owner

| Region | Themes | App posture |
|--------|--------|-------------|
| EEA / GDPR + ePrivacy | Lawful basis, consent for ads/analytics cookies-like IDs, transparency | Durable first-party purposes + Yandex `setUserConsent`; Google-certified CMP **not** required while demand is Yandex-only (Phase 6.1 decision) |
| UK GDPR / PECR | Similar to EU; UK transfers | Same architecture; UK copy later |
| Switzerland | FADP / GDPR-adjacent expectations | Do not assume EU dialog suffices without review |
| US state laws (e.g. CPRA) | Sensitive data, sale/share, opt-out | No GPP string yet; first-party module lacks US “Do Not Sell” UI |
| Brazil LGPD | Consent / rights | PT-BR locale planned; legal text TBD |
| Russia / RuStore | Local listing + existing Pages policy | Keep RuStore channel; migrate Landing when ready |

## Cross-border transfers

Optional SDKs (Yandex) may process data outside the user’s country. Disclose in privacy policy; do not invent SCCs/ adequacy claims without counsel.

## Competitor structural review (wording NOT copied)

Reviewed for **structure only**: Work Shift Calendar (LRHSoft), Supershift, My Shift Planner — typical sections: local data, notifications, ads/analytics vendors, no payroll guarantee, contact. Shift Calendar drafts must reflect **our** inventory.

## Salary disclaimer (product)

Estimated earnings calculator is **not** employer payroll, tax advice, or a payslip. Vacation/sick/taxes/regional coefficients are out of scope (`src/domain/salary.ts`).

## Professional review triggers

- First Google Play public release outside RU  
- Enabling Google AdMob / mediation  
- Claiming deletion of vendor-server data  
- Children / under-13 targeting (not intended)
