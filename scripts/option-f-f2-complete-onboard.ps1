#Requires -Version 5.1
<#
.SYNOPSIS
  Finish first-run schedule onboarding so the calendar banner can load.
#>
[CmdletBinding()]
param(
	[Parameter(Mandatory = $true)]
	[string]$Scenario,
	[string]$DeviceSerial = '6af40c5'
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Continue'

$adb = Join-Path $env:LOCALAPPDATA 'Android\Sdk\platform-tools\adb.exe'
$Evidence = Join-Path (Resolve-Path (Join-Path $PSScriptRoot '..')).Path "docs\google-play\evidence\option-f-f2"

function Adb {
	$prev = $ErrorActionPreference
	$ErrorActionPreference = 'Continue'
	try {
		& $adb -s $DeviceSerial @args 2>&1 | ForEach-Object {
			if ($_ -is [System.Management.Automation.ErrorRecord]) { $_.ToString() } else { $_ }
		}
	} finally {
		$ErrorActionPreference = $prev
	}
}

function Dump-Ui ([string]$Id) {
	Adb shell uiautomator dump /sdcard/uidump.xml | Out-Null
	Adb pull /sdcard/uidump.xml (Join-Path $Evidence "$Id-ui.xml") | Out-Null
	return Get-Content -Raw (Join-Path $Evidence "$Id-ui.xml")
}

function Find-Tap ([string]$Xml, [string]$Text) {
	$m = [regex]::Match($Xml, 'text="' + [regex]::Escape($Text) + '"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"')
	if (-not $m.Success) {
		$m = [regex]::Match($Xml, 'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*text="' + [regex]::Escape($Text) + '"')
	}
	if (-not $m.Success) { return $null }
	$y = [int](([int]$m.Groups[2].Value + [int]$m.Groups[4].Value) / 2)
	if ($y -gt 2200) { $y = 2150 }
	return @{
		X = [int](([int]$m.Groups[1].Value + [int]$m.Groups[3].Value) / 2)
		Y = $y
	}
}

Write-Host "=== Onboard $Scenario ==="
$xml = Dump-Ui "$Scenario-on1"
# Already on calendar?
if ($xml -match 'text="Календарь"') {
	Write-Host "Already on calendar"
} else {
	$t = Find-Tap $xml '2/2'
	if ($null -ne $t) { Adb shell input tap $t.X $t.Y | Out-Null; Start-Sleep -Seconds 2 }
	Adb shell input swipe 540 2000 540 800 350 | Out-Null
	Start-Sleep -Seconds 1
	$xml = Dump-Ui "$Scenario-on2"
	$days = [regex]::Matches($xml, 'text="Д"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"')
	if ($days.Count -ge 5) {
		$d = $days[4]
		$x = [int](([int]$d.Groups[1].Value + [int]$d.Groups[3].Value) / 2)
		$y = [int](([int]$d.Groups[2].Value + [int]$d.Groups[4].Value) / 2)
		Adb shell input tap $x $y | Out-Null
		Start-Sleep -Seconds 1
	}
	$next = Find-Tap $xml 'Далее'
	if ($null -ne $next) { Adb shell input tap $next.X $next.Y | Out-Null; Start-Sleep -Seconds 2 }
	$xml = Dump-Ui "$Scenario-on3"
	$create = Find-Tap $xml 'Создать календарь'
	if ($null -eq $create) {
		Adb shell input swipe 540 1800 540 900 300 | Out-Null
		Start-Sleep -Seconds 1
		$xml = Dump-Ui "$Scenario-on3b"
		$create = Find-Tap $xml 'Создать календарь'
	}
	if ($null -ne $create) {
		Adb shell input tap $create.X $create.Y | Out-Null
	} else {
		Write-Warning "Create calendar button missing"
	}
	Start-Sleep -Seconds 8
	$xml = Dump-Ui "$Scenario-on4"
	foreach ($label in @('Понятно', 'ПОНЯТНО', 'Got it')) {
		$g = Find-Tap $xml $label
		if ($null -ne $g) {
			Adb shell input tap $g.X $g.Y | Out-Null
			Start-Sleep -Seconds 2
			break
		}
	}
}

Start-Sleep -Seconds 6
Adb shell screencap -p /sdcard/f2.png | Out-Null
Adb pull /sdcard/f2.png (Join-Path $Evidence "$Scenario-calendar-screen.png") | Out-Null

$log = Adb logcat -d
$filtered = $log | Select-String -Pattern 'YandexAds|onAdLoaded|onAdFailed|Integration|MobileAds|8\.7\.0|setUserConsent|demo-banner'
$filtered | Set-Content -Encoding utf8 (Join-Path $Evidence "$Scenario-logcat-filtered.txt")
$ip = Adb shell "curl -s --max-time 12 https://ipinfo.io/json"
$ip | Set-Content -Encoding utf8 (Join-Path $Evidence "$Scenario-ipinfo-after.json")

$demo = 'NO'
$calUi = Dump-Ui "$Scenario-calendar"
if ($calUi -match 'Demo Ad|DEMO AD|РЕКЛАМА') { $demo = 'YES-heuristic' }
# Screenshot is authoritative for [DEMO AD]; heuristic may miss WebView text.

Write-Host "Onboard done for $Scenario; filtered log lines: $(($filtered | Measure-Object).Count)"
Write-Host $ip
