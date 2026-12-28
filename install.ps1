# Usage: .\install.ps1 <claude|agents|gemini|copilot|C:\path\to\skills> [-Force]
param([Parameter(Mandatory = $true)][string]$Target, [switch]$Force)
$ErrorActionPreference = 'Stop'
$dest = if ($Target -in 'claude', 'agents', 'gemini', 'copilot') { Join-Path $HOME ".$Target\skills" } else { $Target }
New-Item -ItemType Directory -Force -Path $dest | Out-Null
foreach ($dir in Get-ChildItem -Directory (Join-Path $PSScriptRoot 'skills')) {
    $to = Join-Path $dest $dir.Name
    if (Test-Path $to) {
        if (-not $Force) { Write-Host "skip     $($dir.Name) (exists)"; continue }
        Remove-Item -Recurse -Force $to
    }
    Copy-Item -Recurse $dir.FullName $to
    Write-Host "install  $($dir.Name)"
}
Write-Host "Done: $dest"
