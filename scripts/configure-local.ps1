$ErrorActionPreference = 'Stop'
$projectPath = Split-Path $PSScriptRoot -Parent
$webEnvironment = Join-Path $projectPath '.env.local'
$backendEnvironment = Join-Path $projectPath 'backend/.env'
if ((Test-Path -LiteralPath $webEnvironment) -or (Test-Path -LiteralPath $backendEnvironment)) {
    throw 'Ya existe configuración local. Revísala; no se ha sobrescrito.'
}
$randomBytes = New-Object byte[] 32
$generator = [Security.Cryptography.RandomNumberGenerator]::Create()
try { $generator.GetBytes($randomBytes) } finally { $generator.Dispose() }
$sharedSecret = [Convert]::ToBase64String($randomBytes)
@("LOCAL_AI_URL=http://127.0.0.1:8100", "LOCAL_AI_TOKEN=$sharedSecret", 'NEXT_PUBLIC_SITE_URL=https://substanze.ai') | Set-Content -LiteralPath $webEnvironment -Encoding utf8
@("LOCAL_AI_TOKEN=$sharedSecret", 'OLLAMA_URL=http://127.0.0.1:11435', 'OLLAMA_MODEL=qwen3:4b-instruct', "WHISPER_MODEL_PATH=$(Join-Path $projectPath 'models/whisper-small')", 'WHISPER_DEVICE=cpu', 'WHISPER_COMPUTE_TYPE=int8', "PIPER_VOICE_ES_ES=$(Join-Path $projectPath 'models/piper/es/es_ES/sharvard/medium/es_ES-sharvard-medium.onnx')", 'PIPER_VOICE_ES_MX=', 'PIPER_VOICE_ES_CO=', 'PIPER_VOICE_ES_AR=', "HF_HOME=$(Join-Path $projectPath 'models/.cache')", 'HF_HUB_OFFLINE=1', 'HF_HUB_DISABLE_TELEMETRY=1') | Set-Content -LiteralPath $backendEnvironment -Encoding utf8
Write-Host 'Configuración local creada. Reinicia la web e inicia el puente local.'

