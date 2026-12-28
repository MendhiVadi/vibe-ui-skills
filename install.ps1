# Usage: .\install.ps1 <tool|C:\path\to\skills> [-Force]
# Tools: claude, codex, antigravity, gemini, cursor, copilot, windsurf, opencode, cline, amp, goose, kiro, zed, agents
# VIBE_UI_HOME, if set, is used in place of the home folder.
param([Parameter(Mandatory = $true)][string]$Target, [switch]$Force)
$ErrorActionPreference = 'Stop'
$base = if ($env:VIBE_UI_HOME) { $env:VIBE_UI_HOME } else { $HOME }
$folders = @{
    claude = '.claude\skills'
    antigravity = '.gemini\config\skills'; kiro = '.kiro\skills'
}
foreach ($name in 'agents', 'codex', 'gemini', 'copilot', 'cursor', 'windsurf', 'opencode', 'cline', 'amp', 'goose', 'zed') {
    $folders[$name] = '.agents\skills'
}
$dest = if ($folders.ContainsKey($Target)) { Join-Path $base $folders[$Target] } else { $Target }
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
Write-Host "Skills copied. The full app (local site and voice search) needs Node.js 18 or newer: https://nodejs.org"
