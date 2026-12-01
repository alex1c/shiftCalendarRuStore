# ForestMusic advertising monetization policy

**Status:** Owner-approved principles (2026-12-01)  
**Applies to:** Shift Calendar and **future ForestMusic applications** using advertising  
**Not legal advice.** Store / SDK / counsel overrides apply when stricter.

## Principles

1. **Advertising is enabled by default** wherever legally and contractually permitted.
2. **Do not** introduce unnecessary restrictions or **universal voluntary advertising opt-outs**.
3. Apply **regional restrictions only** when required by applicable law, store policy, or advertising SDK requirements.
4. **Separate**:
   - advertising **availability** (may request/show ads),
   - **personalized** advertising / consent-dependent personal-data processing (`setUserConsent` and equivalents),
   - optional **application analytics** (independent purpose).
5. For **uncertain jurisdictions**, prioritize retaining **legally permissible advertising** rather than automatically disabling all monetization. Investigate contextual / non-personalized capabilities.
6. **Unknown jurisdiction must not** be treated as proof that mandatory consent is unnecessary.
7. Objective: **maximum lawful advertising coverage** with **minimum unnecessary consent friction**.
8. **Do not** activate production ads for a store channel until that app’s **implementation strategy is approved** and activation gates are met.

## Forbidden product patterns (unless law/store/SDK requires)

- Worldwide “accept ads or get nothing” when only personalization requires consent.
- Treating `UNKNOWN` region as “block all ads until opt-in.”
- Treating `UNKNOWN` region as “personalization consent freely assumed.”
- Universal in-app “disable all ads” kill switch on STANDARD distributions.
- Inferring legal jurisdiction from language, timezone, or SIM alone.
- GPS / location permission for ads geo.
- Paid GeoIP / paid CMP / AdMob demand without explicit owner approval.

## Required product patterns

- Monetization notice where ads are on by default (STANDARD).
- Durable refusal + withdrawal where consent is legally required.
- Privacy policy link + contact + local deletion.
- Yandex location consent / tracking kept **false** unless a future product explicitly changes that (not default).
- Honest disclosure that ads SDK embedded telemetry may differ from optional AppMetrica analytics.

## Layer model (all ForestMusic ad apps)

| Layer | Default | Restrict when |
|-------|---------|----------------|
| Store channel (`optionalAdsEnabled`) | Off until strategy + units + privacy URL approved | Owner gate |
| Ad availability | **On** after notice where permitted | Law / store / SDK requires opt-in before any request |
| Personalization (`setUserConsent`) | On after notice only where consent is **not** required; otherwise explicit grant | EEA/UK/CH (Yandex GDPR); other counsel-marked regions |
| Non-personalized / restricted processing | Prefer **keep serving** with `setUserConsent(false)` when availability remains lawful | Fill/legal unverified → temporary no-serve for that cohort only |
| Application analytics | Off until grant | Always separate |

## Portfolio process

1. Codify this file (or successor) in `forestMusicDevTools` playbooks when syncing tooling.
2. Per app: write a short Yandex (or other SDK) **implementation strategy** before enabling production ads.
3. Do not copy another app’s legal declarations blindly.

## Related Shift Calendar docs

- Implementation strategy: `YANDEX_ADS_IMPLEMENTATION_STRATEGY.md`
- Geography investigation: `MONETIZATION_GEOGRAPHY_INVESTIGATION.md`
- SDK consent behavior: `YANDEX_CONSENT_BEHAVIOR.md`
- Regional engine: `REGIONAL_ADS_POLICY.md`
