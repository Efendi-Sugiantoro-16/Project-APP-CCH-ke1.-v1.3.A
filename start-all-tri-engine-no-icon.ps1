# ==============================================================================
# CCH v2.0 TRI-ENGINE 1-CLICK LAUNCHER (start-all-tri-engine.ps1)
# PT Pos Indonesia (Persero) - Central Complaint Handling v2.0 Enterprise
# Menyalakan: CCH-BE (:8081), CCH-AI-ENGINE 3-Tier (:8000), & CCH-FE (:5173)
# ==============================================================================

$ErrorActionPreference = "Continue"
$RootDir = "c:\laragon\www\cch\Project-APP-CCH-ke1"
$BeDir   = Join-Path $RootDir "CCH-BE"
$AiDir   = Join-Path $RootDir "CCH-AI-ENGINE"
$FeDir   = Join-Path $RootDir "CCH-FE"

Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "  [CCH v2.0] MENYALAKAN MESIN TRI-ENGINE + 3-TIER AGENTIC AI          " -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan

function Test-PortListening([int]$Port) {
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    if ($conn) { return $conn[0].OwningProcess }
    return $null
}

# 1. Cek MariaDB (:3306)
$dbPid = Test-PortListening 3306
if ($dbPid) {
    Write-Host "[1/4] [DB] MariaDB (:3306)          : ONLINE (PID $dbPid)" -ForegroundColor Green
} else {
    Write-Host "[1/4] [WARN] MariaDB (:3306)        : BELUM MENYALA (Nyalakan MySQL/MariaDB di Laragon)" -ForegroundColor Yellow
}

# 2. Nyalakan CCH-BE Go Fiber v3 (:8081)
$bePid = Test-PortListening 8081
if ($bePid) {
    Write-Host "[2/4] [BE] CCH-BE Go Fiber (:8081)  : SUDAH ONLINE (PID $bePid)" -ForegroundColor Green
} else {
    Write-Host "[2/4] [BE] Menyalakan CCH-BE Go Fiber (:8081)..." -ForegroundColor Cyan
    $apiExe = Join-Path $BeDir "api.exe"
    if (-not (Test-Path $apiExe)) {
        Push-Location $BeDir
        go build -o api.exe ./cmd/api
        Pop-Location
    }
    Start-Process -FilePath $apiExe -WorkingDirectory $BeDir -WindowStyle Minimized
}

# 3. Nyalakan CCH-AI-ENGINE FastAPI 3-Tier (:8000)
$aiPid = Test-PortListening 8000
if ($aiPid) {
    Write-Host "[3/4] [AI] CCH-AI-ENGINE (:8000)    : SUDAH ONLINE (PID $aiPid)" -ForegroundColor Green
} else {
    Write-Host "[3/4] [AI] Menyalakan CCH-AI-ENGINE 3-Tier (:8000)..." -ForegroundColor Cyan
    $venvPy = Join-Path $AiDir ".venv\Scripts\python.exe"
    $pyExe = if (Test-Path $venvPy) { $venvPy } else { "python" }
    Start-Process -FilePath $pyExe -ArgumentList "-m uvicorn app.main:app --host 0.0.0.0 --port 8000" -WorkingDirectory $AiDir -WindowStyle Minimized
}

# 4. Nyalakan CCH-FE React 18 Vite (:5173)
$fePid = Test-PortListening 5173
if ($fePid) {
    Write-Host "[4/4] [FE] CCH-FE React Vite (:5173): SUDAH ONLINE (PID $fePid)" -ForegroundColor Green
} else {
    Write-Host "[4/4] [FE] Menyalakan CCH-FE React Vite (:5173)..." -ForegroundColor Cyan
    Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev -- --host 0.0.0.0 --port 5173" -WorkingDirectory $FeDir -WindowStyle Minimized
}

Start-Sleep -Seconds 3

Write-Host ""
Write-Host "----------------------------------------------------------------------" -ForegroundColor DarkGray
Write-Host "  VERIFIKASI KESEHATAN LAYANAN (HEALTH CHECK):" -ForegroundColor White
Write-Host "----------------------------------------------------------------------" -ForegroundColor DarkGray

try {
    $beHealth = Invoke-RestMethod -Uri "http://127.0.0.1:8081/healthz" -TimeoutSec 5
    Write-Host "  [OK] CCH-BE (:8081/healthz)       : $($beHealth | ConvertTo-Json -Compress)" -ForegroundColor Green
} catch {
    Write-Host "  [..] CCH-BE (:8081)               : Sedang inisialisasi..." -ForegroundColor Yellow
}

try {
    $aiHealth = Invoke-RestMethod -Uri "http://127.0.0.1:8000/healthz" -TimeoutSec 5
    $aiStatus = Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/v1/social/agent/status" -TimeoutSec 5
    Write-Host "  [OK] CCH-AI-ENGINE (:8000/healthz): $($aiHealth | ConvertTo-Json -Compress) | Model: $($aiStatus.llm_model) (Backup: $($aiStatus.backup_llm_model))" -ForegroundColor Green
} catch {
    Write-Host "  [..] CCH-AI-ENGINE (:8000)        : Sedang inisialisasi..." -ForegroundColor Yellow
}

try {
    $feHealth = Invoke-WebRequest -Uri "http://127.0.0.1:5173/" -UseBasicParsing -TimeoutSec 5
    Write-Host "  [OK] CCH-FE (:5173/)              : HTTP $($feHealth.StatusCode) OK" -ForegroundColor Green
} catch {
    Write-Host "  [..] CCH-FE (:5173)               : Sedang inisialisasi..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "  URL APLIKASI LIVE : http://localhost:5173                           " -ForegroundColor Green
Write-Host "  Portal Intake     : http://localhost:5173/intake                    " -ForegroundColor White
Write-Host "  Login Staf        : http://localhost:5173/login                     " -ForegroundColor White
Write-Host "  Register Staf     : http://localhost:5173/register                  " -ForegroundColor White
Write-Host "======================================================================" -ForegroundColor Cyan
