# ==============================================================================
# CCH v2.0 TRI-ENGINE 1-CLICK STOPPER (stop-all-tri-engine.ps1)
# PT Pos Indonesia (Persero) - Central Complaint Handling v2.0 Enterprise
# Menghentikan: CCH-BE (:8081), CCH-AI-ENGINE (:8000), & CCH-FE (:5173)
# (MariaDB :3306 tetap dibiarkan menyala agar database aman)
# ==============================================================================

$ErrorActionPreference = "Continue"

Write-Host "======================================================================" -ForegroundColor Yellow
Write-Host "  [CCH v2.0] MENGHENTIKAN LAYANAN TRI-ENGINE (:8081, :8000, :5173)    " -ForegroundColor Yellow
Write-Host "======================================================================" -ForegroundColor Yellow

$targets = @(
    @{ Port = 8081; Name = "CCH-BE (Go Fiber v3)" },
    @{ Port = 8000; Name = "CCH-AI-ENGINE (FastAPI 3-Tier)" },
    @{ Port = 5173; Name = "CCH-FE (React 18 Vite)" }
)

foreach ($t in $targets) {
    $conns = Get-NetTCPConnection -LocalPort $t.Port -State Listen -ErrorAction SilentlyContinue
    if ($conns) {
        $pids = $conns | Select-Object -ExpandProperty OwningProcess -Unique
        foreach ($p in $pids) {
            try {
                Stop-Process -Id $p -Force -ErrorAction Stop
                Write-Host "  [OK] Berhasil menghentikan $($t.Name) pada Port :$($t.Port) (PID $p)" -ForegroundColor Green
            } catch {
                Write-Host "  [WARN] Gagal menghentikan PID $p pada Port :$($t.Port): $($_.Exception.Message)" -ForegroundColor Red
            }
        }
    } else {
        Write-Host "  [INFO] $($t.Name) pada Port :$($t.Port) sudah dalam keadaan berhenti." -ForegroundColor DarkGray
    }
}

Write-Host "======================================================================" -ForegroundColor Yellow
Write-Host "  Catatan: MariaDB (:3306) tetap dibiarkan aktif dan aman.            " -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Yellow
