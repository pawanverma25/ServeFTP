# Compatibility entry point for PowerShell users.
$ErrorActionPreference = 'Stop'
& node (Join-Path $PSScriptRoot 'engine.mjs')
if ($LASTEXITCODE -ne 0) { throw "Engine build failed ($LASTEXITCODE)" }
