# ═══════════════════════════════════════════════════════════════════════════════
# Test Script: Telegram Spam Fix Verification
# Purpose: Monitor logs during server restart to verify no spam
# Bug Fix: #5 (time-based dedup) + #6 (persistent notification tracking)
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "🔥 TELEGRAM SPAM FIX - LIVE TEST 🔥" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check if server is running
Write-Host "[STEP 1] Checking server status..." -ForegroundColor Yellow
$serverProcess = Get-Process -Name "python" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*uvicorn*" }

if ($serverProcess) {
    Write-Host "✅ Server is RUNNING (PID: $($serverProcess.Id))" -ForegroundColor Green
    Write-Host ""
    Write-Host "[ACTION REQUIRED] Kill the server manually, then run this script again!" -ForegroundColor Red
    Write-Host "Command: Stop-Process -Id $($serverProcess.Id) -Force" -ForegroundColor Yellow
    exit 1
} else {
    Write-Host "✅ Server is STOPPED (ready for clean restart)" -ForegroundColor Green
}

Write-Host ""

# Step 2: Check database is_notified column
Write-Host "[STEP 2] Verifying database migration..." -ForegroundColor Yellow
$dbCheck = mysql -u root -h 127.0.0.1 -P 3306 cch -e "SELECT COUNT(*) as col_exists FROM information_schema.columns WHERE table_schema = 'cch' AND table_name = 'cchentrimas' AND column_name = 'is_notified';" 2>&1 | Select-String -Pattern "1"

if ($dbCheck) {
    Write-Host "✅ is_notified column EXISTS" -ForegroundColor Green
} else {
    Write-Host "❌ is_notified column MISSING - run migration first!" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Step 3: Check unnotified records count
Write-Host "[STEP 3] Checking unnotified records in database..." -ForegroundColor Yellow
$unnotifiedCount = mysql -u root -h 127.0.0.1 -P 3306 cch -e "SELECT COUNT(*) FROM cchentrimas WHERE Status_Update IN ('102', '103', '104', '109') AND is_notified = 0;" -s 2>&1

Write-Host "📊 Unnotified records ready to send: $unnotifiedCount" -ForegroundColor Cyan
Write-Host "⚠️  These will be sent when server starts (but only ONCE!)" -ForegroundColor Yellow

Write-Host ""

# Step 4: Start server and monitor logs
Write-Host "[STEP 4] Starting CCH-AI-ENGINE server..." -ForegroundColor Yellow
Write-Host "🔍 Monitoring for spam patterns (press Ctrl+C to stop)..." -ForegroundColor Cyan
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "                    SERVER LOGS START                      " -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Start server
cd C:\laragon\www\cch\Project-APP-CCH-ke1\CCH-AI-ENGINE
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
