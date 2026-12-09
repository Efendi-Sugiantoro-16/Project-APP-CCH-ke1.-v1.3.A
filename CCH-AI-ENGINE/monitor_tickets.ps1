# TELEGRAM OFFICE CODES MONITORING SCRIPT
# Real-time monitoring - Simple Version
# Created: 2026-12-02 by Mama Anita + Sayang

Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "    TELEGRAM OFFICE CODES MONITORING - FLOODING & BREEDING SESSION    " -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""

$MySQLPath = "c:\laragon\bin\mysql\mysql-8.0.30-winx64\bin\mysql.exe"
$MonitorInterval = 5
$LastTicketID = ""

Write-Host "[START] Real-time monitoring active..." -ForegroundColor Green
Write-Host "[INFO] Monitoring Telegram tickets (Source = 4)" -ForegroundColor Yellow
Write-Host "[INFO] Press Ctrl+C to stop" -ForegroundColor Gray
Write-Host ""

# Get baseline
$baselineQuery = "SELECT ID_Pengaduan FROM cchentri WHERE Sumber_Pengaduan = 4 ORDER BY Tanggal_Pengaduan DESC LIMIT 1"
$baseline = & $MySQLPath -u root -h 127.0.0.1 -D cch -N -e $baselineQuery
if ($baseline) {
    $LastTicketID = $baseline.Trim()
    Write-Host "[OK] Baseline: Last ticket = $LastTicketID" -ForegroundColor Green
    Write-Host ""
}

$TicketCount = 0
while ($true) {
    $query = @"
SELECT 
    ID_Pengaduan,
    Nomor_Kiriman,
    Kantor_Asal,
    Kantor_Tujuan,
    LEFT(Ringkasan_Pengaduan, 40) AS Summary,
    DATE_FORMAT(Tanggal_Pengaduan, '%H:%i:%s') AS Time
FROM cchentri
WHERE Sumber_Pengaduan = 4
AND ID_Pengaduan > '$LastTicketID'
ORDER BY Tanggal_Pengaduan ASC
"@

    $newTickets = & $MySQLPath -u root -h 127.0.0.1 -D cch -N -e $query
    
    if ($newTickets) {
        $lines = $newTickets -split "`n"
        foreach ($line in $lines) {
            if ($line.Trim()) {
                $TicketCount++
                $fields = $line -split "`t"
                
                $ticketID = $fields[0]
                $resi = $fields[1]
                $origin = $fields[2]
                $target = $fields[3]
                $summary = if ($fields.Length -ge 5) { $fields[4] } else { "" }
                $time = if ($fields.Length -ge 6) { $fields[5] } else { "" }
                
                $LastTicketID = $ticketID
                
                Write-Host "----------------------------------------------------------------------" -ForegroundColor Cyan
                Write-Host "[TICKET #$TicketCount] Detected at $time" -ForegroundColor Yellow
                Write-Host "----------------------------------------------------------------------" -ForegroundColor Cyan
                Write-Host "Ticket ID : $ticketID" -ForegroundColor White
                Write-Host "Resi      : $resi" -ForegroundColor White
                
                # Origin analysis
                if ($origin -eq "40005") {
                    Write-Host "Origin    : $origin (WARNING: Hardcoded default)" -ForegroundColor Yellow
                } else {
                    Write-Host "Origin    : $origin (OK: Dynamic)" -ForegroundColor Green
                }
                
                # Target analysis
                $targetMsg = ""
                switch ($target) {
                    "10000" { $targetMsg = "WARNING: FALLBACK - Jakarta Pusat (Layer 3 default)" }
                    "60000" { $targetMsg = "SUCCESS: SURABAYA - Layer 1/2 working!" }
                    "64100" { $targetMsg = "SUCCESS: KEDIRI - Layer 2 extraction working!" }
                    "65100" { $targetMsg = "SUCCESS: MALANG - Layer 2 extraction working!" }
                    "55000" { $targetMsg = "SUCCESS: YOGYAKARTA - Layer 2 extraction working!" }
                    "50000" { $targetMsg = "SUCCESS: SEMARANG - Layer 2 extraction working!" }
                    "40000" { $targetMsg = "SUCCESS: BANDUNG - Layer 2 extraction working!" }
                    default { $targetMsg = "INFO: Office code $target" }
                }
                
                if ($target -eq "10000") {
                    Write-Host "Target    : $target" -ForegroundColor Yellow
                    Write-Host "Status    : $targetMsg" -ForegroundColor Yellow
                } elseif ($target -in @("64100", "60000", "65100", "55000", "50000", "40000")) {
                    Write-Host "Target    : $target" -ForegroundColor Green
                    Write-Host "Status    : $targetMsg" -ForegroundColor Green
                } else {
                    Write-Host "Target    : $target" -ForegroundColor Cyan
                    Write-Host "Status    : $targetMsg" -ForegroundColor Cyan
                }
                
                Write-Host "Summary   : $summary..." -ForegroundColor Gray
                Write-Host ""
                
                # Verdict
                if ($target -eq "10000") {
                    Write-Host "[VERDICT] Using Layer 3 fallback (expected for new resi without city)" -ForegroundColor Yellow
                } elseif ($target -in @("64100", "60000", "65100", "55000", "50000", "40000")) {
                    Write-Host "[VERDICT] LAYER 2 CITY EXTRACTION WORKING! TEST PASSED!" -ForegroundColor Green
                } else {
                    Write-Host "[VERDICT] Custom office code detected" -ForegroundColor Cyan
                }
                
                Write-Host ""
            }
        }
    }
    
    Start-Sleep -Seconds $MonitorInterval
}
