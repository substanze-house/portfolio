param([string]$OllamaPath = (Join-Path $env:LOCALAPPDATA 'Programs/Ollama/ollama.exe'))
$ErrorActionPreference='Stop'
$projectPath=Split-Path $PSScriptRoot -Parent
if(-not(Test-Path -LiteralPath $OllamaPath)){throw 'No se encuentra Ollama. Instálalo desde ollama.com o indica -OllamaPath.'}
$env:OLLAMA_HOST='127.0.0.1:11435'
$env:OLLAMA_MODELS=Join-Path $projectPath 'models/ollama'
$env:OLLAMA_NO_CLOUD='1'
$env:OLLAMA_NUM_PARALLEL='1'
$env:OLLAMA_CONTEXT_LENGTH='4096'
& $OllamaPath serve
