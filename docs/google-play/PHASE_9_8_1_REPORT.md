# Phase 9.8.1 — Two local regression fixes

**Branch:** `feature/google-play-adaptation`
**Implementation SHA:** `47d0da1376dcea63be2f5c794daa88c2ea353d66`

**Baseline HEAD:** `292491c5c419ce046914dc05f7c42b6449edad35`
**Scope:** Only stale AdsProvider init generation + transactional prepare-store-native. No reopen of 9.8 P1 consent / Billing / banner impression closures.

## P1 — Stale AdsProvider initialization

**Fail-before (292491c ~line 237):** after `await initialize()`, the `else` branch of `stillAllowed` called `setSdkAvailable(false)` whenever the generation was stale (stillAllowed false due to generation mismatch). Codex reproduction: grant→init A, withdraw→init B (ads still allowed), B sets true, stale A later sets false.

**Pass-after:** only current non-cancelled generation may mutate `sdkAvailable` / re-apply consent after await. Tests: `tests/privacy/adsprovider-init-generation.integration.test.ts`.

## P2 — Native preparation rollback

**Fail-before:** `package.json` written before marker; marker failure left dirty excludes; PowerShell prepare outside try/finally.

**Pass-after:** exact `package.json` backup before mutation; in-memory rollback on any prepare failure; restore prefers exact backup; prepare moved inside try; restore failure throws truthfully. Tests: `tests/ads/prepare-store-native-transaction.test.ts`.

## Verification

| Check | Result |
|-------|--------|
| Jest | 97 suites / 673 tests PASS |
| tsc | PASS |
| ESLint (touched) | PASS |
| validate rustore / googleplay / play-listing | PASS |

## DevTools

v1.5.8 — `57bc46a97bb54eb18af996474e4d6998e3512636` (stale async generation + transactional prepare lessons).

## Remaining gates

Signed AAB / Console Data Safety / Billing-without-IAP EXTERNAL RISK unchanged. Billing response timeout remains NOT VERIFIED (not a new confirmed blocker). No AAB / main merge / publication.
