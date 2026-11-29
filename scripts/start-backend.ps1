$ErrorActionPreference = 'Stop'
$projectPath = Split-Path $PSScriptRoot -Parent
$backendPath = Join-Path $projectPath 'backend'
$environmentPath = Join-Path $backendPath '.env'
if (-not (Test-Path -LiteralPath $environmentPath)) { throw 'Ejecuta antes scripts/configure-local.ps1.' }
foreach ($line in (Get-Content -LiteralPath $environmentPath)) {
    if ($line -match '^([A-Z_]+)=(.*)$') { [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2], 'Process') }
}
Push-Location $backendPath
try { & '.\.venv\Scripts\python.exe' -m uvicorn main:app --host 127.0.0.1 --port 8100 --no-access-log }
finally { Pop-Location }
