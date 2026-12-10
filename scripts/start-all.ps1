$workspaceRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path

$jobs = @(
  Start-Job -ScriptBlock { Set-Location "$using:workspaceRoot\genius-landings"; php -S 127.0.0.1:5500 }
  Start-Job -ScriptBlock { Set-Location "$using:workspaceRoot\genius-crm"; npm run dev }
  Start-Job -ScriptBlock { Set-Location "$using:workspaceRoot\genius-budget-manager"; mvn spring-boot:run }
  Start-Job -ScriptBlock { Set-Location "$using:workspaceRoot\genius-dashboard"; npm run dev }
)

Write-Host "Levantando los 4 servicios desde $workspaceRoot... Presiona Ctrl+C para detener todo." -ForegroundColor Green

try {
  while ($true) {
    $jobs | Receive-Job
    Start-Sleep -Milliseconds 500
  }
} finally {
  $jobs | Stop-Job
  $jobs | Remove-Job
}