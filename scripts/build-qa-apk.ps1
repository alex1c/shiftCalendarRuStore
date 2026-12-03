#Requires -Version 5.1
<#
.SYNOPSIS
  Build a standalone internal QA APK (embedded JS, separate package).

.DESCRIPTION
  Produces a release-signed-with-debug-keystore APK that:
  - Uses applicationId com.calculatorplatform.shiftcalendar.qa
  - Embeds the JS bundle (no Metro / no Expo Dev Client runtime dependency)
  - Default: Yandex demo ad units (ordinary QA)
  - Optional -CommercialAds: production R-M-… units for bounded international
    inventory verification (Phase 9.4). Never touches production RuStore package.
  - Google UMP inactive (no AdMob APPLICATION_ID, module excluded from linking)
  - Never touches production signing credentials

.EXAMPLE
  .\scripts\build-qa-apk.ps1
  .\scripts\build-qa-apk.ps1 -Store googleplay
  .\scripts\build-qa-apk.ps1 -Store googleplay -CommercialAds
  .\scripts\build-qa-apk.ps1 -SkipPrebuild
#>
[CmdletBinding()]
param(
	[ValidateSet('rustore', 'googleplay')]
	[string]$Store = 'rustore',
	[switch]$SkipPrebuild,
	[switch]$SkipInstall,
	[string]$DeviceSerial = '',
	# 0 = omit QA override (production 6–10 / 90s Phase 9.6 policy remains in bundle)
	[int]$LaunchThreshold = 0,
	[int]$InterstitialCooldownMs = -1,
	[string]$PrivacyRegion = '',
	# F2 QA only: serve ads after personalization refuse with setUserConsent(false)
	[switch]$NpaAfterRefuse,
	# Phase 9.4: real partner units on QA package (commercial inventory probe)
	[switch]$CommercialAds
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$Root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $Root

$sdkPath = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$adb = Join-Path $sdkPath 'platform-tools\adb.exe'
if (-not (Test-Path $adb)) {
	throw "adb.exe not found at $adb"
}
$env:Path = "$(Join-Path $sdkPath 'platform-tools');$env:Path"
$env:ANDROID_HOME = $sdkPath
$env:ANDROID_SDK_ROOT = $sdkPath

# Compile-time QA flags (inlined into the JS bundle). Impossible in production.
$env:APP_VARIANT = 'qa'
$env:APP_STORE = $Store
$env:EXPO_PUBLIC_APP_VARIANT = 'qa'
# Phase 9.4: UMP must stay off for release/QA configuration.
Remove-Item Env:EXPO_PUBLIC_ENABLE_GOOGLE_UMP -ErrorAction SilentlyContinue
Remove-Item Env:EXPO_PUBLIC_ADMOB_APPLICATION_ID -ErrorAction SilentlyContinue
Remove-Item Env:EXPO_PUBLIC_UMP_DEBUG_GEOGRAPHY -ErrorAction SilentlyContinue

if ($CommercialAds) {
	$env:EXPO_PUBLIC_QA_COMMERCIAL_ADS = '1'
	Remove-Item Env:EXPO_PUBLIC_QA_DEMO_ADS -ErrorAction SilentlyContinue
} else {
	$env:EXPO_PUBLIC_QA_DEMO_ADS = '1'
	Remove-Item Env:EXPO_PUBLIC_QA_COMMERCIAL_ADS -ErrorAction SilentlyContinue
}

if ($LaunchThreshold -gt 0) {
	$env:EXPO_PUBLIC_QA_LAUNCH_THRESHOLD = [string]$LaunchThreshold
} else {
	Remove-Item Env:EXPO_PUBLIC_QA_LAUNCH_THRESHOLD -ErrorAction SilentlyContinue
}
if ($InterstitialCooldownMs -ge 0) {
	$env:EXPO_PUBLIC_QA_INTERSTITIAL_COOLDOWN_MS = [string]$InterstitialCooldownMs
} else {
	Remove-Item Env:EXPO_PUBLIC_QA_INTERSTITIAL_COOLDOWN_MS -ErrorAction SilentlyContinue
}
if ($PrivacyRegion) {
	$env:EXPO_PUBLIC_PRIVACY_REGION = $PrivacyRegion
} else {
	Remove-Item Env:EXPO_PUBLIC_PRIVACY_REGION -ErrorAction SilentlyContinue
}
if ($NpaAfterRefuse) {
	$env:EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE = '1'
} else {
	Remove-Item Env:EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE -ErrorAction SilentlyContinue
}
# Keep production AppMetrica key out of noisy QA — empty disables custom events path.
$env:EXPO_PUBLIC_APPMETRICA_API_KEY = ''
# QA-only: log MobileAds.setUserConsent boolean (never enabled for production identity).
$env:EXPO_PUBLIC_QA_CONSENT_DIAG = '1'

$QaPackage = 'com.calculatorplatform.shiftcalendar.qa'
$OutDir = Join-Path $Root 'release-artifacts\qa'
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$npaLabel = if ($NpaAfterRefuse) { '1' } else { '0' }
$adsMode = if ($CommercialAds) { 'commercial' } else { 'demo' }
Write-Host "=== Phase 9.5 QA APK build ==="
Write-Host "Store=$Store  package=$QaPackage  adsMode=$adsMode  SDK=yandex-mobile-ads@8.7.0  PrivacyRegion=$PrivacyRegion  NpaAfterRefuse=$npaLabel  UMP=off  PlayBillingCountry=$(if ($Store -eq 'googleplay') { 'on' } else { 'off' })"

try {
# Play Billing country module: Google Play only (tracked default excludes it).
# Inside try so finally always restores even when prepare itself fails mid-way.
node (Join-Path $Root 'scripts\prepare-store-native.cjs') "--store=$Store"
if ($LASTEXITCODE -ne 0) { throw 'prepare-store-native failed' }

if (-not $SkipPrebuild) {
	Write-Host 'Running expo prebuild --clean (android)...'
	npx expo prebuild --platform android --clean --no-install
	if ($LASTEXITCODE -ne 0) { throw 'expo prebuild failed' }
}

$localProps = Join-Path $Root 'android\local.properties'
$escapedSdk = $sdkPath.Replace('\', '\\')
Set-Content -Path $localProps -Value "sdk.dir=$escapedSdk" -Encoding ASCII

Write-Host 'Assembling release APK (debug keystore for QA)...'
Push-Location (Join-Path $Root 'android')
try {
	& .\gradlew.bat app:assembleRelease --console=plain
	if ($LASTEXITCODE -ne 0) { throw 'assembleRelease failed' }
} finally {
	Pop-Location
}

$apkSrc = Join-Path $Root 'android\app\build\outputs\apk\release\app-release.apk'
if (-not (Test-Path $apkSrc)) {
	throw "APK missing: $apkSrc"
}

$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$regionTag = if ($PrivacyRegion) { $PrivacyRegion.ToLowerInvariant() } else { 'default' }
$npaTag = if ($NpaAfterRefuse) { 'npa1' } else { 'npa0' }
$adsTag = if ($CommercialAds) { 'commercial' } else { 'demo' }
$apkDest = Join-Path $OutDir "shiftcalendar-qa-$Store-$adsTag-$regionTag-$npaTag-$stamp.apk"
Copy-Item -Force $apkSrc $apkDest
$latest = Join-Path $OutDir "shiftcalendar-qa-$Store-latest.apk"
Copy-Item -Force $apkSrc $latest
$variantLatest = Join-Path $OutDir "shiftcalendar-qa-$Store-$adsTag-$regionTag-$npaTag-latest.apk"
Copy-Item -Force $apkSrc $variantLatest

Write-Host "APK: $apkDest"
Write-Host ("Size: {0:N0} bytes" -f (Get-Item $apkDest).Length)

# Capture dependency evidence (non-sensitive).
$depOut = Join-Path $OutDir "gradle-deps-$Store-$adsTag-$stamp.txt"
Push-Location (Join-Path $Root 'android')
try {
	& .\gradlew.bat app:dependencies --configuration releaseRuntimeClasspath --console=plain |
		Out-File -FilePath $depOut -Encoding utf8
} finally {
	Pop-Location
}

# Prove UMP / AdMob ad-serving SDK are absent. GAID
# (play-services-ads-identifier) is expected via Yandex and is not AdMob serving.
# Play Billing Library is expected on googleplay QA only.
$depText = Get-Content -LiteralPath $depOut -Raw -ErrorAction SilentlyContinue
$hasUmp = $depText -match 'user-messaging-platform'
$hasAdmobServing = $depText -match 'play-services-ads[^-]' -or $depText -match 'play-services-ads:'
$hasBilling = $depText -match 'com\.android\.billingclient:billing'
if ($hasUmp -or $hasAdmobServing) {
	Write-Warning 'Unexpected Google UMP / AdMob ad-serving dependency in release classpath — review gradle-deps output.'
} else {
	Write-Host 'Classpath check: no user-messaging-platform / AdMob ad-serving SDK (GAID identifier-only OK).'
}
if ($Store -eq 'googleplay') {
	if ($hasBilling) {
		Write-Host 'Classpath check: Play Billing Library present (Play Country gating).'
	} else {
		Write-Warning 'Expected Play Billing Library on googleplay QA — review gradle-deps output.'
	}
} elseif ($hasBilling) {
	Write-Warning 'Play Billing Library unexpectedly present on RuStore QA — should be excluded.'
}

if (-not $SkipInstall) {
	$devices = & $adb devices | Select-String -Pattern "`tdevice$"
	if (-not $devices) {
		Write-Warning 'No adb device — APK built but not installed.'
		Write-Host "Install later: adb install -r `"$apkDest`""
		exit 0
	}
	$serialArgs = @()
	if ($DeviceSerial) { $serialArgs = @('-s', $DeviceSerial) }
	Write-Host "Installing on device..."
	& $adb @serialArgs install -r $apkDest
	if ($LASTEXITCODE -ne 0) { throw 'adb install failed' }
	& $adb @serialArgs shell am start -n "$QaPackage/com.calculatorplatform.shiftcalendar.MainActivity"
	Write-Host "Launched $QaPackage"
}

Write-Host '=== QA APK READY ==='
Write-Host "Package: $QaPackage"
Write-Host "APK:     $latest"
Write-Host "Store:   $Store"
Write-Host "Ads:     $adsMode (UMP off; production RuStore package untouched)"
}
finally {
	# Restore exact pre-prepare package.json (or RuStore-safe default).
	node (Join-Path $Root 'scripts\prepare-store-native.cjs') --restore-default
	if ($LASTEXITCODE -ne 0) {
		Write-Error 'prepare-store-native --restore-default FAILED — package.json may be dirty; refuse release until restored'
		throw 'prepare-store-native restore-default failed'
	}
}
