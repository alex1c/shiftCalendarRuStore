#Requires -Version 5.1
<#
.SYNOPSIS
  Bounded Option F2 OPPO scenario driver (install QA APK, wipe via uninstall,
  UI tap, logcat, screenshot). Never touches the production package.

.EXAMPLE
  .\scripts\option-f-f2-device-run.ps1 -Scenario U1 -ApkPath release-artifacts\qa\shiftcalendar-qa-googleplay-default-npa0-latest.apk
#>
[CmdletBinding()]
param(
	[Parameter(Mandatory = $true)]
	[ValidateSet('U1', 'U2', 'E1', 'E2', 'E3', 'R1')]
	[string]$Scenario,
	[Parameter(Mandatory = $true)]
	[string]$ApkPath,
	[string]$DeviceSerial = '6af40c5',
	[ValidateSet('continue', 'decline', 'acceptAll')]
	[string]$Action = 'continue'
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$sdkPath = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$adb = Join-Path $sdkPath 'platform-tools\adb.exe'
if (-not (Test-Path $adb)) { throw "adb missing: $adb" }
if (-not (Test-Path $ApkPath)) { throw "APK missing: $ApkPath" }

$QaPackage = 'com.calculatorplatform.shiftcalendar.qa'
$ProdPackage = 'com.calculatorplatform.shiftcalendar'
$Activity = "$QaPackage/com.calculatorplatform.shiftcalendar.MainActivity"
$Evidence = Join-Path (Resolve-Path (Join-Path $PSScriptRoot '..')).Path "docs\google-play\evidence\option-f-f2"
New-Item -ItemType Directory -Force -Path $Evidence | Out-Null

# Expected consent API values from Option F policy (code path; release builds
# may not emit JS console lines for setUserConsent).
$ExpectedConsent = @{
	U1 = 'setUserConsent(false) after UNKNOWN monetization notice ack'
	U2 = 'setUserConsent(false) after UNKNOWN monetization notice ack (DE egress; app region still UNKNOWN)'
	E1 = 'EEA refuse + NPA flag off → no MobileAds initialize / no ad requests'
	E2 = 'EEA refuse + NPA flag on → ads allowed with setUserConsent(false)'
	E3 = 'EEA grant ads → setUserConsent(true) path'
	R1 = 'RuStore STANDARD → setUserConsent(true) after notice ack'
}

function Adb {
	# adb often writes progress to stderr; do not treat as terminating errors.
	$prev = $ErrorActionPreference
	$ErrorActionPreference = 'Continue'
	try {
		& $adb -s $DeviceSerial @args 2>&1 | ForEach-Object {
			if ($_ -is [System.Management.Automation.ErrorRecord]) {
				$_.ToString()
			} else {
				$_
			}
		}
	} finally {
		$ErrorActionPreference = $prev
	}
}

function Save-IpInfo ([string]$Id) {
	$json = Adb shell "curl -s --max-time 10 https://ipinfo.io/json"
	$json | Set-Content -Encoding utf8 (Join-Path $Evidence "$Id-ipinfo.json")
	return $json
}

function Dump-Ui ([string]$Id) {
	Adb shell uiautomator dump /sdcard/uidump.xml | Out-Null
	Adb pull /sdcard/uidump.xml (Join-Path $Evidence "$Id-ui.xml") | Out-Null
	$path = Join-Path $Evidence "$Id-ui.xml"
	if (Test-Path $path) {
		return Get-Content -Raw $path
	}
	return ''
}

function Find-TapCenter ([string]$UiXml, [string[]]$Texts) {
	foreach ($t in $Texts) {
		# bounds="[x1,y1][x2,y2]" near text=
		$pattern = 'text="' + [regex]::Escape($t) + '"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"'
		$m = [regex]::Match($UiXml, $pattern)
		if (-not $m.Success) {
			$pattern2 = 'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*text="' + [regex]::Escape($t) + '"'
			$m = [regex]::Match($UiXml, $pattern2)
		}
		if ($m.Success) {
			$x = [int](([int]$m.Groups[1].Value + [int]$m.Groups[3].Value) / 2)
			$y = [int](([int]$m.Groups[2].Value + [int]$m.Groups[4].Value) / 2)
			# ColorOS nav bar / gesture zone can steal taps near the bottom edge.
			if ($y -gt 2200) { $y = 2150 }
			return @{ X = $x; Y = $y; Text = $t }
		}
	}
	return $null
}

function Capture-Screen ([string]$Id) {
	Adb shell screencap -p /sdcard/f2.png | Out-Null
	Adb pull /sdcard/f2.png (Join-Path $Evidence "$Id-screen.png") | Out-Null
}

function Wait-ForUiText ([string[]]$Texts, [int]$TimeoutSec = 25) {
	$deadline = (Get-Date).AddSeconds($TimeoutSec)
	while ((Get-Date) -lt $deadline) {
		$xml = Dump-Ui "$Scenario-poll"
		$hit = Find-TapCenter $xml $Texts
		if ($null -ne $hit) {
			return @{ Xml = $xml; Tap = $hit }
		}
		Start-Sleep -Seconds 2
	}
	$final = Dump-Ui "$Scenario-before"
	return @{ Xml = $final; Tap = $null }
}

Write-Host "=== F2 $Scenario ==="
$ExpectedConsent[$Scenario] | Set-Content -Encoding utf8 (Join-Path $Evidence "$Scenario-expected-consent.txt")

$prodBefore = Adb shell "dumpsys package $ProdPackage | grep -E 'versionName|lastUpdateTime'"
$prodBefore | Set-Content (Join-Path $Evidence "$Scenario-production-before.txt")

Save-IpInfo $Scenario | Out-Null

# ColorOS blocks pm clear for shell UID — uninstall QA package for a clean wipe.
# Never uninstall or touch the production package.
Write-Host "Uninstalling QA package for clean data (production preserved)..."
Adb uninstall $QaPackage | Out-Null
Start-Sleep -Seconds 1

Write-Host "Installing $ApkPath ..."
Adb install $ApkPath
if ($LASTEXITCODE -ne 0) { throw 'install failed' }

Adb logcat -c | Out-Null
Adb shell am start -n $Activity | Out-Null
# Cold start + consent modal can take several seconds on OPPO.
Start-Sleep -Seconds 8

$actionTexts = @{
	continue = @('Continue', 'Продолжить', 'Weiter', 'Continuar', 'Continua', 'Devam et', 'Kontynuuj', 'Lanjutkan')
	decline = @('Decline optional', 'Отклонить необязательное', 'Ablehnen', 'Rechazar opcional')
	acceptAll = @('Allow both', 'Разрешить оба', 'Beide erlauben', 'Permitir ambos')
}

$wait = Wait-ForUiText $actionTexts[$Action] 30
$ui = $wait.Xml
Capture-Screen "$Scenario-before"

$tap = $wait.Tap
if ($null -eq $tap) {
	Write-Warning "UI text not found for $Action — dumping texts and trying scroll+retry"
	# Scroll the consent card so primary actions become visible on tall ColorOS.
	Adb shell input swipe 540 1600 540 900 300 | Out-Null
	Start-Sleep -Seconds 1
	$retry = Wait-ForUiText $actionTexts[$Action] 10
	$ui = $retry.Xml
	$tap = $retry.Tap
	Capture-Screen "$Scenario-before-scrolled"
}

if ($null -eq $tap) {
	Write-Warning "UI text still not found for $Action — aborting tap to avoid wrong hit"
	"tap-missed action=$Action" | Set-Content (Join-Path $Evidence "$Scenario-tap.txt")
} else {
	Adb shell input tap $tap.X $tap.Y | Out-Null
	"tapped=$($tap.Text) x=$($tap.X) y=$($tap.Y)" | Set-Content (Join-Path $Evidence "$Scenario-tap.txt")
}

# Allow SDK init + first banner request after consent ack.
Start-Sleep -Seconds 10

# Dismiss first-run share tip if it covers the banner ("Понятно" / "Got it").
$afterUi = Dump-Ui "$Scenario-mid"
$gotIt = Find-TapCenter $afterUi @('Понятно', 'Got it', 'OK', 'ОК')
if ($null -ne $gotIt) {
	Adb shell input tap $gotIt.X $gotIt.Y | Out-Null
	Start-Sleep -Seconds 2
}

Capture-Screen "$Scenario-after"
Dump-Ui "$Scenario-after" | Out-Null

# Collect logcat: full dump + YandexAds / RN / consent-oriented filters.
$log = Adb logcat -d
$log | Set-Content -Encoding utf8 (Join-Path $Evidence "$Scenario-logcat.txt")
$filtered = $log | Select-String -Pattern 'YandexAds|YandexMobileAds|setUserConsent|setLocationConsent|MobileAds|ReactNativeJS|BridgelessReact|onAdLoaded|onAdFailed|demo-banner|demo-interstitial|Integration|GDPR|consent|AdsBanner|AdsProvider'
$filtered | Set-Content -Encoding utf8 (Join-Path $Evidence "$Scenario-logcat-filtered.txt")

# Also pull package-scoped log if available via pid.
$pidLine = Adb shell "pidof $QaPackage"
$appPid = ($pidLine | Out-String).Trim()
if ($appPid -match '^\d+') {
	$appLog = Adb logcat -d --pid=$appPid
	$appLog | Set-Content -Encoding utf8 (Join-Path $Evidence "$Scenario-logcat-app.txt")
}

$prodAfter = Adb shell "dumpsys package $ProdPackage | grep -E 'versionName|lastUpdateTime'"
$prodAfter | Set-Content (Join-Path $Evidence "$Scenario-production-after.txt")

# Quick demo-creative heuristic from after-ui dump (text may include Demo Ad).
$afterText = Get-Content -Raw (Join-Path $Evidence "$Scenario-after-ui.xml") -ErrorAction SilentlyContinue
$demoVisible = $false
if ($afterText -and ($afterText -match 'Demo Ad|demo-banner|РЕКЛАМА')) {
	$demoVisible = $true
}
"demoCreativeHeuristic=$demoVisible expectedConsent=$($ExpectedConsent[$Scenario])" |
	Set-Content -Encoding utf8 (Join-Path $Evidence "$Scenario-summary.txt")

Write-Host "Evidence written under $Evidence for $Scenario"
Write-Host "Expected: $($ExpectedConsent[$Scenario])"
Write-Host "Production package check:"
Write-Host $prodAfter
