# Production signing setup — owner instructions (Phase 7)

**Purpose:** produce a Google Play **upload-key** signed AAB using the **existing** RuStore keystore.  
**Do not** generate a replacement keystore unless the owner explicitly orders it.  
**Do not** commit keystore files, passwords, or properties into git.

Related plugin: `plugins/withProductionSigning.js`  
Env var: `SHIFT_CALENDAR_SIGNING_PROPERTIES`

## 1. Properties file (outside the repo)

Create a file **outside** the git working tree, for example:

`D:\petProject\credentials\shift-calendar-signing.properties`

```properties
storeFile=D:\\petProject\\credentials\\shift-calendar-upload.jks
storePassword=***
keyAlias=***
keyPassword=***
```

Notes:

- `storeFile` may be absolute, or relative to the properties file’s directory.
- Use the **same upload keystore** already used for RuStore releases of `com.calculatorplatform.shiftcalendar`.
- Ensure `.gitignore` continues to exclude `*.jks`, `*.keystore`, `credentials/`, `*.keystore.properties`.

## 2. Environment for the build machine

PowerShell (session):

```powershell
$env:SHIFT_CALENDAR_SIGNING_PROPERTIES = 'D:\petProject\credentials\shift-calendar-signing.properties'
$env:APP_VARIANT = 'production'
$env:APP_STORE = 'googleplay'
```

Validate without building AAB:

```powershell
node scripts/validate-release-config.cjs --store=googleplay
```

Expect signing to be **detected** (not SKIPPED) when the properties file and keystore exist.  
Google Play `optionalAdsEnabled` is **true** after F4 final; runtime consent still gates UNKNOWN/EEA refuse.

## 3. Play App Signing

1. In Play Console, enroll **Play App Signing** if not already.
2. Use this keystore as the **upload key** (preferred: reuse RuStore upload key).
3. Record SHA-256 of the **upload** certificate in the release notes privately (do not paste secrets into the public repo).
4. Google holds the app signing key after enrollment — do not invent a second app identity.

## 4. What Phase 7 does **not** do

- No production AAB build in this phase.
- No Play upload.
- No password printing in logs or docs.
- No new key generation.

## 5. VersionCode reminder

Proposed first Play binary: **`1.1.0` / versionCode `4`**.  
Same `applicationId` ⇒ **one** monotonic versionCode across RuStore and Play.  
After Play ships `4`, the next RuStore binary must be **≥ 5**.
