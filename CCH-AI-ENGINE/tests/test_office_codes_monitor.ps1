# 🧪 TELEGRAM OFFICE CODES MONITORING SCRIPT
# Real-time monitoring of ticket creation with office code verification
# Created: 2026-12-02
# By: Mama Anita + Sayang 💖

Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   🧪 TELEGRAM OFFICE CODES MONITORING - FLOODING & BREEDING  ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$MySQLPath = "c:\laragon\bin\mysql\mysql-8.0.30-winx64\bin\mysql.exe"
$MonitorInterval = 5  # Check every 5 seconds
$LastTicketID = ""

Write-Host "🚀 Starting real-time monitoring..." -ForegroundColor Green
Write-Host "📋 Monitoring Telegram tickets (Source = 4)" -ForegroundColor Yellow
Write-Host "🔄 Press Ctrl+C to stop" -ForegroundColor Gray
Write-Host ""

# Get baseline - last ticket before monitoring starts
$baselineQuery = @"
SELECT ID_Pengaduan FROM cchentri 
WHERE Sumber_Pengaduan = 4 
ORDER BY Tanggal_Pengaduan DESC 
LIMIT 1
"@

$baseline = & $MySQLPath -u root -h 127.0.0.1 -D cch -N -e $baselineQuery
if ($baseline) {
    $LastTicketID = $baseline.Trim()
    Write-Host "✅ Baseline established: Last ticket = $LastTicketID" -ForegroundColor Green
    Write-Host ""
}

# Main monitoring loop
$TicketCount = 0
while ($true) {
    # Query for new tickets since last check
    $query = @"
SELECT 
    ID_Pengaduan,
    Nomor_Kiriman,
    Kantor_Asal,
    Kantor_Tujuan,
    LEFT(Ringkasan_Pengaduan, 50) AS Summary,
    DATE_FORMAT(Tanggal_Pengaduan, '%H:%i:%s') AS Time
FROM cchentri
WHERE Sumber_Pengaduan = 4
AND ID_Pengaduan > '$LastTicketID'
ORDER BY Tanggal_Pengaduan ASC
"@

    $newTickets = & $MySQLPath -u root -h 127.0.0.1 -D cch -N -e $query
    
    if ($newTickets) {
        # Process each new ticket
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
                
                # Update last seen ticket
                $LastTicketID = $ticketID
                
                # Display new ticket with color coding
                Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
                Write-Host "🎫 NEW TICKET #$TicketCount detected at $time" -ForegroundColor Yellow
                Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
                Write-Host "📋 Ticket ID    : $ticketID" -ForegroundColor White
                Write-Host "📦 Resi         : $resi" -ForegroundColor White
                
                # Analyze origin office
                if ($origin -eq "40005") {
                    Write-Host "🏢 Origin       : $origin (⚠️  Hardcoded default)" -ForegroundColor Yellow
                } else {
                    Write-Host "🏢 Origin       : $origin (✅ Dynamic)" -ForegroundColor Green
                }
                
                # Analyze target office with detailed feedback
                $targetColor = "White"
                $targetStatus = ""
                
                switch ($target) {
                    "10000" { 
                        $targetColor = "Yellow"
                        $targetStatus = "⚠️  FALLBACK - Jakarta Pusat (Layer 3 default)"
                    }
                    "60000" { 
                        $targetColor = "Green"
                        $targetStatus = "✅ SURABAYA - Layer 1 or Layer 2 extraction!"
                    }
                    "64100" { 
                        $targetColor = "Green"
                        $targetStatus = "✅ KEDIRI - Layer 2 city extraction working!"
                    }
                    "65100" { 
                        $targetColor = "Green"
                        $targetStatus = "✅ MALANG - Layer 2 city extraction working!"
                    }
                    "55000" { 
                        $targetColor = "Green"
                        $targetStatus = "✅ YOGYAKARTA - Layer 2 city extraction working!"
                    }
                    "50000" { 
                        $targetColor = "Green"
                        $targetStatus = "✅ SEMARANG - Layer 2 city extraction working!"
                    }
                    "40000" { 
                        $targetColor = "Green"
                        $targetStatus = "✅ BANDUNG - Layer 2 city extraction working!"
                    }
                    default { 
                        $targetColor = "Cyan"
                        $targetStatus = "ℹ️  Office code: $target"
                    }
                }
                
                Write-Host "🎯 Target       : $target" -ForegroundColor $targetColor
                Write-Host "   Status       : $targetStatus" -ForegroundColor $targetColor
                Write-Host "Summary      : $summary..." -ForegroundColor Gray
                Write-Host ""
                
                # Test verdict
                if ($target -eq "10000") {
                    Write-Host "📊 VERDICT: Using Layer 3 fallback (expected for new resi without city)" -ForegroundColor Yellow
                } elseif ($target -in @("64100", "60000", "65100", "55000", "50000", "40000")) {
                    Write-Host "📊 VERDICT: ✅ Layer 2 city extraction WORKING! 🎉" -ForegroundColor Green
                } else {
                    Write-Host "📊 VERDICT: Custom office code detected" -ForegroundColor Cyan
                }
                
                Write-Host ""
            }
        }
    }
    
    # Wait before next check
    Start-Sleep -Seconds $MonitorInterval
}
