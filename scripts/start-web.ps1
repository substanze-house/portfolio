$ErrorActionPreference='Stop'
$projectPath=Split-Path $PSScriptRoot -Parent
Push-Location $projectPath
try {
    if(-not(Test-Path -LiteralPath '.next/BUILD_ID')){
        & (Get-Command node.exe).Source 'node_modules/next/dist/bin/next' build
        if($LASTEXITCODE -ne 0){throw 'La compilación no ha terminado correctamente.'}
    }
    & (Get-Command node.exe).Source 'node_modules/next/dist/bin/next' start --hostname 127.0.0.1 --port 3100
}
finally { Pop-Location }
