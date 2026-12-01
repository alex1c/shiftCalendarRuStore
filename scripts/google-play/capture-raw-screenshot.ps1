<#
.SYNOPSIS
	Binary-safe ADB screencap into release-artifacts/google-play/raw/<locale>/.

.DESCRIPTION
	Wraps the ForestMusic DevTools android-screenshot pattern: write to device
	storage, then adb pull. Does not launch or navigate the app — prepare the
	desired screen manually (or via a separate automation script) first.

	Always use the QA package for listing captures so production data stays intact.
#>
[CmdletBinding()]
param(
	[Parameter(Mandatory = $true)]
	[ValidateSet('ru', 'en', 'de', 'es', 'fr', 'pt-BR', 'it', 'pl', 'tr', 'id')]
	[string]$Locale,

	[Parameter(Mandatory = $true)]
	[ValidateSet(
		'01-calendar',
		'02-patterns',
		'03-compare',
		'04-widgets',
		'05-salary',
		'06-reminders',
		'07-statistics',
		'08-export'
	)]
	[string]$Slot,

	[string]$Serial,
	[string]$Package = 'com.calculatorplatform.shiftcalendar.qa',
	[string]$ProjectRoot
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if (-not $ProjectRoot) {
	$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
}

$outDir = Join-Path $ProjectRoot "release-artifacts\google-play\raw\$Locale"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$destination = Join-Path $outDir "$Slot.png"
$remote = '/sdcard/forestmusic-gp-screen.png'

$adbArgs = @()
if ($Serial) { $adbArgs += @('-s', $Serial) }

Write-Host "Capturing $Locale/$Slot (foreground package expected: $Package)"
& adb @adbArgs shell screencap -p $remote
if ($LASTEXITCODE -ne 0) { throw "screencap failed ($LASTEXITCODE)" }
& adb @adbArgs pull $remote $destination
if ($LASTEXITCODE -ne 0) { throw "adb pull failed ($LASTEXITCODE)" }
& adb @adbArgs shell rm $remote | Out-Null

$img = python -c "from PIL import Image; im=Image.open(r'$($destination.Replace('\','\\'))'); print(f'{im.size[0]}x{im.size[1]} {im.mode}')"
Write-Host "Wrote $destination ($img)"
