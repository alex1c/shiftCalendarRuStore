# Google Play Data Safety — DRAFT (not Console-final)

**Package:** `com.calculatorplatform.shiftcalendar`  
**Status:** Draft for owner review — verify against AppMetrica + Yandex Ads guides for **exact shipped versions** before Console submission.  
**References:** [AppMetrica Data Safety](https://yandex.com/support/appmetrica-io/en/data-security/google-data-safety), [Yandex Ads App Privacy](https://ads.yandex.com/helpcenter/en/dev/android/app-privacy-android)

## Proposed high-level answers

| Question | Draft answer | Notes |
|----------|--------------|-------|
| Collects/shares required data types? | **Yes** when optional SDKs run after consent | Local-only schedules are not “collected” solely for being on device |
| Encrypted in transit? | **Yes** for HTTPS SDK traffic — VERIFY vendors | |
| User data deletion request? | **Yes** via email `rustore-alex1c@yandex.ru` | Local wipe ≠ vendor wipe |
| Account deletion URL | N/A (no accounts) | |
| Independent security review? | No | Unless obtained later |

## Categories (external transfers only)

| Category | Collected/Shared | Condition |
|----------|------------------|-----------|
| App activity (allowlisted events) | Yes → AppMetrica | Analytics purpose granted |
| Device or other IDs | Likely Yes → SDKs | Purpose granted — VERIFY |
| Advertising ID | Likely Yes → Yandex Ads | Ads purpose granted — VERIFY |
| Approximate location | **Do not assert Yes/No yet** | No app location APIs; IP residual VERIFY with vendors |
| Personal info (names, salary, notes, schedules) | **No off-device via app telemetry** | Allowlist + denylist |
| Photos / contacts / financial | No | |

## Ads declaration

App contains ads (Yandex). Google Play ads declaration: Yes when shipping ads. Google Play production ads channel currently **disabled** until CMP/legal approval.

## Consent

Independent purposes: Advertising (Yandex), Application analytics (AppMetrica). First-party durable gate; **not** a Google-certified CMP. Google demand / AdMob blocked until certified CMP.
