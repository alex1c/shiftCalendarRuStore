#Requires -Version 5.1
<#
.SYNOPSIS
  Batch-build Option F2 standalone QA APKs (one prebuild per store).

.DESCRIPTION
  Builds four variants without Metro:
  - googleplay / default region / npa0  → UNKNOWN Option F
  - googleplay / EEA / npa0             → CONSENT_REQUIRED refuse stops ads
  - googleplay / EEA / npa1             → F2 NPA-after-refuse
  - rustore / default / npa0            → STANDARD regression

  Does not install. Does not touch production package.
#>
[CmdletBinding()]
param(
	[string]$DeviceSerial = '6af40c5'
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $Root

$build = Join-Path $PSScriptRoot 'build-qa-apk.ps1'
$logDir = Join-Path $Root 'docs\google-play\evidence\option-f-f2'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

function Invoke-QaBuild {
	param(
		[string]$Store,
		[string]$PrivacyRegion = '',
		[switch]$NpaAfterRefuse,
		[switch]$SkipPrebuild,
		[string]$Label
	)
	Write-Host "`n===== BUILD $Label ====="
	$args = @{
		Store = $Store
		SkipInstall = $true
		DeviceSerial = $DeviceSerial
	}
	if ($PrivacyRegion) { $args.PrivacyRegion = $PrivacyRegion }
	if ($NpaAfterRefuse) { $args.NpaAfterRefuse = $true }
	if ($SkipPrebuild) { $args.SkipPrebuild = $true }
	& $build @args
	if ($LASTEXITCODE -ne 0) { throw "Build failed: $Label" }
}

# Google Play family: one prebuild, then SkipPrebuild for region/NPA variants.
Invoke-QaBuild -Store 'googleplay' -Label 'A-googleplay-UNKNOWN'
Invoke-QaBuild -Store 'googleplay' -PrivacyRegion 'EEA' -SkipPrebuild -Label 'B-googleplay-EEA'
Invoke-QaBuild -Store 'googleplay' -PrivacyRegion 'EEA' -NpaAfterRefuse -SkipPrebuild -Label 'C-googleplay-EEA-NPA'

# RuStore STANDARD: separate prebuild (backup / store config differ).
Invoke-QaBuild -Store 'rustore' -Label 'R-rustore-STANDARD'

Write-Host "`n===== OPTION F2 QA APK BATCH COMPLETE ====="
Get-ChildItem (Join-Path $Root 'release-artifacts\qa') -Filter 'shiftcalendar-qa-*-latest.apk' |
	Select-Object Name, Length, LastWriteTime |
	Format-Table -AutoSize
