# Dependency / security classification (Phase 9.1)

**No `npm audit fix --force`. No major Expo SDK upgrade.**
Observed: `npm audit` → **28** advisories (6 low, 11 moderate, 9 high, **2 critical**).

## A. Expo package patch mismatches

Phase 9.1 applied a minimal `npx expo install` alignment:

| Package | Phase 9.1 pin |
|---------|----------------|
| expo | ~57.0.31 |
| expo-dev-client | ~57.0.20 |
| expo-document-picker | ~57.0.3 |
| expo-notifications | ~57.0.23 |
| expo-sharing | ~57.0.24 |
| expo-splash-screen | ~57.0.10 |
| jest-expo | ~57.0.6 (devDependency only; duplicate dependency entry removed) |

`expo-doctor` may still report newer patch expectations when the Expo API is reachable; remaining patch drift is **toolchain alignment**, not a confirmed production exploit. Further bumps stay on a dedicated dependency train with full QA.

## B. Critical advisories (runtime vs build-tool)

| Package | Severity | Path | Production Android APK/AAB? | Mitigation |
|---------|----------|------|------------------------------|------------|
| `cross-spawn` | critical | eslint / CLI / `@expo/spawn-async` graphs | **No** — Node tooling, not packaged into the release APK | Keep current Expo 57 pin; do not force-audit |
| `shell-quote` | critical | `react-native` → `react-devtools-core`; RN CLI → `launch-editor` | **No evidence** in store binary path | Tracked as tooling debt; wait for RN/Expo-aligned bump |

## C. High — notable

Most highs remain transitive through Jest, Metro/Expo CLI, navigation helpers (`query-string`, `decode-uri-component`), and `ws`. Direct production SDKs (`yandex-mobile-ads@8.7.0`, `@appmetrica/react-native-analytics`) were **not** forcibly downgraded.

## C.1 Phase 9.6 — `query-string@7.1.3` / `decode-uri-component`

| Item | Detail |
|------|--------|
| Installed | `query-string@7.1.3` via `@react-navigation/native` → `@react-navigation/core` |
| Nested vuln | `decode-uri-component@0.2.2` (pre-remediation) |
| Advisories | [GHSA-vcc3-ghjq-m6fr](https://github.com/advisories/GHSA-vcc3-ghjq-m6fr) (moderate, `<=0.4.2`); [GHSA-qr28-fpjm-wq7f](https://github.com/advisories/GHSA-qr28-fpjm-wq7f) (high, `<=0.5.0`) — DoS via malformed percent-encoding |
| Fixed floor | `decode-uri-component@0.5.1` (latest as of Phase 9.6) |
| Remediation | npm `overrides.decode-uri-component=0.5.1` — **not** `npm audit fix --force`, **not** React Navigation major bump |
| Runtime reachability | Navigation deep-link / state parse path only; not a network-facing server parser. Residual risk: pathological deep-link URLs could still stress the parser before override; after override both advisories are out of range. |
| Production APK | Transitive JS still ships inside the RN bundle via React Navigation — override is the minimal compatible fix |

## D. Decision

No confirmed **production-exploitable critical** finding in the Google Play / RuStore release APK path from the two critical advisories. Unresolved advisories stay documented; Phase 9.1 does not destabilize the release candidate with force upgrades. Phase 9.6 applies a surgical `decode-uri-component` override only.
