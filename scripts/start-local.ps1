# Starts only missing web services. Never stops or reconfigures Studio.
$ErrorActionPreference='Stop'
$projectPath=Split-Path $PSScriptRoot -Parent
$logPath=Join-Path $projectPath '.local/logs'
New-Item -ItemType Directory -Path $logPath -Force | Out-Null
$shellPath=(Get-Process -Id $PID).Path
function Test-Listener([int]$port){
    $client=[Net.Sockets.TcpClient]::new()
    try { $pending=$client.ConnectAsync('127.0.0.1',$port); return $pending.Wait(400) -and $client.Connected }
    catch { return $false }
    finally { $client.Dispose() }
}
foreach($service in @(@{name='ollama';port=11435;script='start-ollama.ps1'},@{name='backend';port=8100;script='start-backend.ps1'},@{name='web';port=3100;script='start-web.ps1'})){
    if(Test-Listener $service.port){ Write-Host "$($service.name): puerto ocupado, se conserva el proceso existente."; continue }
    $scriptPath=Join-Path $PSScriptRoot $service.script
    $process=Start-Process -FilePath $shellPath -ArgumentList @('-NoProfile','-File',('"{0}"' -f $scriptPath)) -WorkingDirectory $projectPath -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $logPath "$($service.name).log") -RedirectStandardError (Join-Path $logPath "$($service.name).err.log")
    $deadline=[DateTime]::UtcNow.AddSeconds(40)
    while(-not(Test-Listener $service.port)){
        if($process.HasExited -or [DateTime]::UtcNow -gt $deadline){throw "No ha arrancado $($service.name). Revisa .local/logs."}
        Start-Sleep -Milliseconds 300
    }
    Write-Host "$($service.name): iniciado en 127.0.0.1:$($service.port)."
}
$state=Invoke-RestMethod 'http://127.0.0.1:3100/api/assistant/status' -TimeoutSec 10
if(-not $state.chat -or -not $state.voice){throw 'La web está abierta, pero uno de los motores no está preparado. Revisa la configuración local.'}
Write-Host 'Listo: http://127.0.0.1:3100/demo (chat y voz disponibles).'
