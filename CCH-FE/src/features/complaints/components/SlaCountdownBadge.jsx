import { useState, useEffect } from 'react'
import {
  Hourglass,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'

/**
 * Komponen Jam Pasir Countdown SLA & Urgensi CCH Pos Indonesia
 * Menghitung sisa batas waktu resolusi penanganan tiket (Standar 48 Jam / Kritis 24 Jam)
 * secara interaktif dengan indikator visual progress bar multi-status.
 */
export function SlaCountdownBadge({ detail }) {
  const [now, setNow] = useState(Date.now())

  // Timer interval update tiap 30 detik agar hemat baterai dan reaktif
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
    }, 30000)
    return () => clearInterval(timer)
  }, [])

  if (!detail) return null

  const isClosed = String(detail.status_code) === '109'

  // Deteksi urgensi / prioritas
  const isPriority =
    detail.summary?.includes('P1_KRITIS') ||
    detail.description?.includes('P1_KRITIS') ||
    detail.summary?.includes('[CEKAL X-RAY') ||
    detail.description?.includes('[CEKAL X-RAY')

  // Target SLA: Kritis 24 Jam, Standar POSIND 48 Jam
  const targetHours = isPriority ? 24 : 48
  const targetMs = targetHours * 3600 * 1000

  // Tanggal mulai tiket (prioritaskan status_date atau created_at)
  const rawDateStr = detail.status_date || detail.created_at || detail.complaint_date
  let startTime = Date.now()
  if (rawDateStr) {
    const parsed = new Date(rawDateStr)
    if (!isNaN(parsed.getTime())) {
      startTime = parsed.getTime()
    }
  }

  const deadline = startTime + targetMs
  const diffMs = deadline - now
  const elapsedMs = Math.max(0, now - startTime)
  const elapsedPercent = Math.min(100, Math.max(0, (elapsedMs / targetMs) * 100))

  // Format durasi jam & menit
  const isOverdue = diffMs <= 0
  const absDiff = Math.abs(diffMs)
  const hours = Math.floor(absDiff / (1000 * 60 * 60))
  const minutes = Math.floor((absDiff % (1000 * 60 * 60)) / (1000 * 60))

  // ==========================================
  // JIKA TIKET SUDAH SELESAI (STATUS 109)
  // ==========================================
  if (isClosed) {
    return (
      <div className="mb-5 p-3.5 rounded-xl border border-emerald-200/90 bg-gradient-to-r from-emerald-50/90 via-teal-50/70 to-emerald-50/90 dark:border-emerald-800/60 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-200 shadow-xs">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs ring-2 ring-emerald-100 dark:ring-emerald-900/40">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-900 dark:text-emerald-100 flex items-center gap-1.5">
                <span>Resolusi SLA Terpenuhi</span>
                <span className="px-1.5 py-0.2 rounded text-[10px] bg-emerald-100 text-emerald-800 font-medium">
                  {targetHours} Jam Target
                </span>
              </p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5">
                Tiket resmi ditutup berstatus 109 (SELESAI). Investigasi tuntas tanpa pelanggaran SLA.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100/80 text-emerald-800 text-[11px] font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Tuntas Sesuai Standar</span>
          </div>
        </div>
      </div>
    )
  }

  // ==========================================
  // TIKET MASIH BERJALAN (COUNTDOWN REAL-TIME)
  // ==========================================
  let theme = {
    bg: 'from-emerald-50/90 via-green-50/60 to-emerald-50/90 border-emerald-200/90 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30',
    bar: 'bg-emerald-500',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    iconBg: 'bg-emerald-600 text-white ring-emerald-100',
    Icon: Hourglass,
    statusText: 'SLA Aman • Dalam Batas Penanganan',
  }

  if (isOverdue) {
    // Merah Berkedip / Overdue
    theme = {
      bg: 'from-rose-50/95 via-red-50/80 to-rose-50/95 border-rose-300 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40',
      bar: 'bg-rose-600',
      badge: 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse',
      iconBg: 'bg-rose-600 text-white ring-rose-200 animate-bounce',
      Icon: ShieldAlert,
      statusText: 'PERINGATAN: Batas Waktu SLA Terlampaui!',
    }
  } else if (hours < 12) {
    // Kuning Amber / Warning mendekati batas waktu
    theme = {
      bg: 'from-amber-50/95 via-yellow-50/70 to-amber-50/95 border-amber-300 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30',
      bar: 'bg-amber-500',
      badge: 'bg-amber-100 text-amber-800 border-amber-300',
      iconBg: 'bg-amber-600 text-white ring-amber-100',
      Icon: AlertTriangle,
      statusText: 'Perhatian: Sisa Waktu SLA Menipis (< 12 Jam)',
    }
  } else if (hours < 24) {
    // Biru / Sedang dalam investigasi aktif
    theme = {
      bg: 'from-blue-50/90 via-sky-50/70 to-blue-50/90 border-blue-200/90 text-blue-950 dark:border-blue-800/60 dark:bg-blue-950/30',
      bar: 'bg-blue-500',
      badge: 'bg-blue-100 text-blue-800 border-blue-200',
      iconBg: 'bg-blue-600 text-white ring-blue-100',
      Icon: Clock,
      statusText: 'Investigasi Lapangan Berlangsung',
    }
  }

  const { bg, bar, badge, iconBg, Icon, statusText } = theme

  return (
    <div
      className={`mb-5 p-3.5 rounded-xl border bg-gradient-to-r shadow-xs transition-colors duration-300 ${bg}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Info & Countdown */}
        <div className="flex items-start sm:items-center gap-3">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-xs ring-2 ${iconBg}`}
          >
            <Icon className="w-4 h-4" />
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold tracking-tight">{statusText}</span>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${badge}`}
              >
                {isPriority ? 'Prioritas P1 (24 Jam)' : 'Standar POSIND (48 Jam)'}
              </span>
            </div>

            <p className="text-xs font-medium mt-0.5 opacity-90 flex items-center gap-1.5">
              <span>
                {isOverdue ? (
                  <strong className="text-rose-600 dark:text-rose-400 font-mono">
                    Terlambat +{hours} Jam {minutes} Menit
                  </strong>
                ) : (
                  <>
                    Sisa waktu:{' '}
                    <strong className="font-mono font-bold">
                      {hours} Jam {minutes} Menit
                    </strong>
                  </>
                )}
              </span>
              <span className="text-[10px] opacity-70">
                (Target Maks: {targetHours} Jam sejak tiket terbit)
              </span>
            </p>
          </div>
        </div>

        {/* Persentase Waktu */}
        <div className="text-left sm:text-right shrink-0">
          <span className="text-xs font-mono font-bold block">
            {elapsedPercent.toFixed(0)}% Durasi Terpakai
          </span>
          <span className="text-[10px] opacity-75">
            {isOverdue ? 'Wajib Eskalasi Segera' : 'Target SLA Berjalan'}
          </span>
        </div>
      </div>

      {/* Progress Bar Visual SLA */}
      <div className="mt-3 w-full bg-black/10 dark:bg-white/10 rounded-full h-1.5 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 rounded-full ${bar}`}
          style={{ width: `${elapsedPercent}%` }}
        />
      </div>
    </div>
  )
}

