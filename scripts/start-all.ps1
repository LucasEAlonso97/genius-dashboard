$workspaceRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$mvnCmd = "C:\maven\apache-maven-3.9.16\bin\mvn.cmd"
$jobs = @(
  Start-Job -Name "Landings"  -ScriptBlock { Set-Location "$using:workspaceRoot\genius-landings"; php -S localhost:8000 }
  Start-Job -Name "CRM"       -ScriptBlock { Set-Location "$using:workspaceRoot\genius-crm"; npm run dev }
  Start-Job -Name "Budget"    -ScriptBlock { Set-Location "$using:workspaceRoot\genius-budget-manager"
  & $using:mvnCmd spring-boot:run}
  Start-Job -Name "Dashboard" -ScriptBlock { Set-Location "$using:workspaceRoot\genius-dashboard"; npm run dev }
)

Write-Host "Iniciando los 4 servidores, aguardá unos segundos..." -ForegroundColor DarkGray

try {
  $limite = (Get-Date).AddSeconds(15)
  while ((Get-Date) -lt $limite) {
    $out = $jobs | Receive-Job
    if ($out) {
      $out
      if (($out -join "`n") -match "Started .* in .* seconds") { break }
    }
    Start-Sleep -Milliseconds 500
  }

  Write-Host "`n==========================================================" -ForegroundColor Cyan
  Write-Host " SERVIDORES LISTOS (Ctrl + Clic para abrir)" -ForegroundColor Green
  Write-Host "==========================================================" -ForegroundColor Cyan
  Write-Host " ▶ LANDINGS:  http://localhost:8000/suenosimple/dia-de-la-madre.html" -ForegroundColor Yellow
  Write-Host " ▶ CRM API:   http://localhost:3000  |  http://localhost:3000/api-docs" -ForegroundColor Yellow
  Write-Host " ▶ BUDGET:    http://localhost:8080" -ForegroundColor Yellow
  Write-Host " ▶ DASHBOARD: http://localhost:5173" -ForegroundColor Yellow
  Write-Host "==========================================================" -ForegroundColor Cyan
  Write-Host " Presiona Ctrl+C para detener todo.`n" -ForegroundColor Green

  while ($true) {
    $jobs | Receive-Job
    Start-Sleep -Milliseconds 500
  }
} finally {
  $jobs | Stop-Job
  $jobs | Remove-Job
}