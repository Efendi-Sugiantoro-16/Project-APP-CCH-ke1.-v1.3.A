import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MailIcon,
  TrendingUpIcon,
  UsersIcon,
  CheckCircleIcon,
  ClockIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  HelpCircleIcon,
  SearchIcon,
  PackageSearchIcon,
  Building2Icon,
  AlertCircleIcon,
  Loader2Icon,
  XIcon,
  SparklesIcon,
} from 'lucide-react'
import { ThemeToggle } from '../../../shared/theme/ThemeToggle.jsx'
import { AboutModal } from '../../content/components/AboutModal.jsx'
import { TermsModal } from '../../content/components/TermsModal.jsx'
import { HelpModal } from '../../content/components/HelpModal.jsx'
import { VirtualCSWidget } from '../../ai/components/VirtualCSWidget.jsx'

const TRACK_STEPS = [
  { code: '101', label: 'Entri' },
  { code: '102', label: 'Respon' },
  { code: '103', label: 'Investigasi' },
  { code: '104', label: 'Terselesaikan' },
  { code: '109', label: 'Selesai' },
]

function getStepIndex(statusCode) {
  const code = String(statusCode || '101').trim()
  if (code === '109' || code === '108') return 4
  if (code === '104' || code === '106') return 3
  if (code === '103' || code === '105') return 2
  if (code === '102') return 1
  return 0
}

function formatTrackDate(isoStr) {
  if (!isoStr) return '—'
  try {
    return new Date(isoStr).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return isoStr
  }
}

export default function LandingPage() {
  const [showAbout, setShowAbout] = useState(false)
  const [showTerms, setShowTerms] = useState(false)
  const [showHelp, setShowHelp] = useState(false)

  // Public live KPI stats
  const [publicStats, setPublicStats] = useState(null)

  // Public Ticket / Shipment Tracker state
  const [trackQuery, setTrackQuery] = useState('')
  const [tracking, setTracking] = useState(false)
  const [trackError, setTrackError] = useState('')
  const [trackResult, setTrackResult] = useState(null)

  useEffect(() => {
    let active = true
    fetch('/api/v1/public/stats')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.data) setPublicStats(json.data)
      })
      .catch(() => {
        // Keep static display fallback
      })
    return () => {
      active = false
    }
  }, [])

  async function executeTrack(queryText) {
    const trimmed = String(queryText || '').trim()
    if (trimmed.length < 3) {
      setTrackError('Masukkan minimal 3 karakter nomor tiket atau nomor resi kiriman.')
      setTrackResult(null)
      return
    }
    setTracking(true)
    setTrackError('')
    setTrackResult(null)
    try {
      const res = await fetch(`/api/v1/public/track?q=${encodeURIComponent(trimmed)}`)
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(json.error || 'Tiket atau nomor resi tidak ditemukan.')
      }
      setTrackResult(json.data || null)
    } catch (err) {
      setTrackError(err.message || 'Gagal melacak status pengaduan.')
    } finally {
      setTracking(false)
    }
  }

  function handleTrackSubmit(e) {
    e.preventDefault()
    void executeTrack(trackQuery)
  }

  const activeStepIdx = trackResult ? getStepIndex(trackResult.status_code) : 0
  const resolvedCountDisplay =
    publicStats?.resolved_complaints > 0
      ? `${publicStats.resolved_complaints.toLocaleString('id-ID')}+`
      : '50K+'
  const resolutionRateDisplay =
    publicStats?.resolution_rate > 0 ? `${publicStats.resolution_rate}%` : '98%'
  const activeOfficesDisplay =
    publicStats?.active_offices > 0 ? `${publicStats.active_offices}` : '248+'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/70 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-800 dark:text-slate-100 transition-colors">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            <div className="flex items-center gap-3 shrink-0">
              <div className="p-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs flex items-center justify-center">
                <img
                  src="/posind_logo_navy.png"
                  alt="POS IND"
                  className="h-8 w-auto object-contain dark:hidden"
                />
                <img
                  src="/posind_logo_white.png"
                  alt="POS IND"
                  className="h-8 w-auto object-contain hidden dark:block"
                />
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-extrabold text-slate-900 dark:text-white leading-tight tracking-tight">
                    POS IND
                  </span>
                  <span className="rounded-md bg-orange-100 dark:bg-orange-950/60 px-1.5 py-0.5 text-[10px] font-bold text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-900/50">
                    CCH v2.0
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Customer Complaint Handling
                </div>
              </div>
            </div>

            <nav className="flex items-center gap-2 sm:gap-4">
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setShowHelp(true)}
                className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
                title="Bantuan Online CCH"
              >
                <HelpCircleIcon className="w-4 h-4 text-blue-500" />
                Bantuan
              </button>
              <Link
                to="/intake"
                className="hidden md:inline-block text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
              >
                Lapor Keluhan
              </Link>
              <Link
                to="/login"
                className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition"
              >
                Login Staf
              </Link>
              <Link
                to="/register"
                className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition"
              >
                Daftar Staf
              </Link>
              <Link to="/dev-login" className="btn btn-primary btn-sm">
                Dev Login
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section + Public Live Tracker */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border border-orange-200/80 dark:border-orange-900/60 text-xs sm:text-sm font-semibold mb-6">
              <ShieldCheckIcon className="w-4 h-4" />
              Portal Layanan Resmi PT Pos Indonesia (Persero)
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white mb-5 leading-tight tracking-tight">
              Sistem Penanganan{' '}
              <span className="bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent">
                Keluhan Pelanggan
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
              Platform terintegrasi untuk melaporkan kendala kiriman, memantau progres investigasi
              secara transparan, dan memastikan kepuasan pelanggan melalui jaringan {activeOfficesDisplay} kantor
              pos se-Indonesia.
            </p>
            <div className="flex flex-wrap gap-3.5">
              <Link
                to="/intake"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-lg shadow-blue-500/25 transition"
              >
                <MailIcon className="w-5 h-5" />
                Laporkan Keluhan
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold shadow-xs transition"
              >
                Login Staf
                <ArrowRightIcon className="w-5 h-5" />
              </Link>
            </div>

            {/* Compact Live KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-10">
              <div className="rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 p-4 text-white shadow-md shadow-blue-500/15">
                <div className="flex items-center gap-2 mb-1.5">
                  <TrendingUpIcon className="w-4 h-4 opacity-90" />
                  <span className="text-xl font-extrabold">{resolutionRateDisplay}</span>
                </div>
                <div className="text-[11px] font-medium opacity-90">Tingkat Selesai</div>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-4 text-white shadow-md shadow-emerald-500/15">
                <div className="flex items-center gap-2 mb-1.5">
                  <ClockIcon className="w-4 h-4 opacity-90" />
                  <span className="text-xl font-extrabold">24j</span>
                </div>
                <div className="text-[11px] font-medium opacity-90">Target SLA P1</div>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 p-4 text-white shadow-md shadow-purple-500/15">
                <div className="flex items-center gap-2 mb-1.5">
                  <UsersIcon className="w-4 h-4 opacity-90" />
                  <span className="text-xl font-extrabold">{resolvedCountDisplay}</span>
                </div>
                <div className="text-[11px] font-medium opacity-90">Tiket Tuntas</div>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 p-4 text-white shadow-md shadow-orange-500/15">
                <div className="flex items-center gap-2 mb-1.5">
                  <CheckCircleIcon className="w-4 h-4 opacity-90" />
                  <span className="text-xl font-extrabold">{activeOfficesDisplay}</span>
                </div>
                <div className="text-[11px] font-medium opacity-90">Kantor Pos Aktif</div>
              </div>
            </div>
          </div>

          {/* Right Interactive Public Ticket & Resi Tracker Card */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-6 sm:p-7 shadow-xl shadow-slate-900/5 dark:shadow-black/30 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <PackageSearchIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      Lacak Status Keluhan Publik
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Cek progres penanganan secara real-time tanpa login
                    </p>
                  </div>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live DB
                </span>
              </div>

              <form onSubmit={handleTrackSubmit} className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={trackQuery}
                      onChange={(e) => setTrackQuery(e.target.value)}
                      placeholder="Masukkan ID Tiket CCH atau Nomor Resi..."
                      maxLength={50}
                      className="w-full pl-10 pr-9 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 transition"
                    />
                    {trackQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setTrackQuery('')
                          setTrackResult(null)
                          setTrackError('')
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                        aria-label="Bersihkan pencarian"
                      >
                        <XIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={tracking}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold shadow-md shadow-orange-500/20 transition disabled:opacity-60 cursor-pointer shrink-0"
                  >
                    {tracking ? (
                      <Loader2Icon className="w-4 h-4 animate-spin" />
                    ) : (
                      <SearchIcon className="w-4 h-4" />
                    )}
                    <span>{tracking ? 'Melacak...' : 'Lacak Tiket'}</span>
                  </button>
                </div>

                {/* Quick sample hint */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Contoh resi/tiket aktif:</span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setTrackQuery('POS992381273ID')
                        void executeTrack('POS992381273ID')
                      }}
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-mono transition cursor-pointer"
                    >
                      POS992381273ID
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTrackQuery('40005CC2026113009354932')
                        void executeTrack('40005CC2026113009354932')
                      }}
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-mono transition cursor-pointer"
                    >
                      40005CC2026113009354932
                    </button>
                  </div>
                </div>
              </form>

              {/* Error feedback */}
              {trackError && (
                <div className="mt-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
                  <AlertCircleIcon className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                  <span>{trackError}</span>
                </div>
              )}

              {/* Tracking Result Card */}
              {trackResult ? (
                <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        ID Tiket Pengaduan
                      </span>
                      <p className="font-mono text-sm font-extrabold text-blue-700 dark:text-blue-400">
                        {trackResult.ticket_id}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Pelapor: <strong className="text-slate-700 dark:text-slate-200">{trackResult.masked_customer_name}</strong> · Resi:{' '}
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                          {trackResult.shipment_number || '—'}
                        </span>
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      {trackResult.status_code} · {trackResult.status_description}
                    </span>
                  </div>

                  {/* Route Pill */}
                  <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 px-3.5 py-2.5 text-xs">
                    <Building2Icon className="w-4 h-4 text-orange-500 shrink-0" />
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {trackResult.origin_office_code} {trackResult.origin_office_name ? `(${trackResult.origin_office_name})` : ''}
                    </span>
                    <ArrowRightIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-blue-700 dark:text-blue-300">
                      {trackResult.destination_office_code} {trackResult.destination_office_name ? `(${trackResult.destination_office_name})` : ''}
                    </span>
                  </div>

                  {/* Horizontal Progress Stepper */}
                  <div className="grid grid-cols-5 gap-1 pt-1">
                    {TRACK_STEPS.map((step, idx) => {
                      const done = idx <= activeStepIdx
                      return (
                        <div key={step.code} className="flex flex-col items-center text-center gap-1">
                          <div
                            className={`h-1.5 w-full rounded-full transition-colors ${
                              done
                                ? 'bg-gradient-to-r from-blue-600 to-emerald-500'
                                : 'bg-slate-200 dark:bg-slate-800'
                            }`}
                          />
                          <span
                            className={`text-[10px] font-bold ${
                              done
                                ? 'text-blue-700 dark:text-blue-400'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  {/* Latest Timeline Updates */}
                  {trackResult.timeline?.length > 0 && (
                    <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Riwayat Penanganan Terbaru
                      </span>
                      {trackResult.timeline.slice(0, 4).map((item, idx) => (
                        <div
                          key={`${item.status_code}-${idx}`}
                          className="rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-800 dark:text-slate-100">
                              {item.status_code} — {item.status_description}
                            </span>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {formatTrackDate(item.updated_at)}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <SparklesIcon className="w-4 h-4 text-purple-500 shrink-0" />
                  <p>
                    Butuh bantuan interaktif? Klik tombol <strong className="text-slate-700 dark:text-slate-200">CS Virtual Pos Indonesia</strong> di pojok kanan bawah kapan saja 24/7.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">
            Fitur Unggulan CCH v2.0
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400">
            Sistem lengkap dan modern untuk penanganan keluhan pelanggan yang transparan dan cepat
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="panel hover:shadow-lg transition-all border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-950/60 rounded-xl flex items-center justify-center mb-4">
              <MailIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Pelaporan Mandiri Cepat</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Laporkan kendala kiriman kapan saja melalui formulir online 3 tahap yang terhubung langsung ke meja verifikasi Call Center Pos Indonesia.
            </p>
          </div>

          <div className="panel hover:shadow-lg transition-all border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/60 rounded-xl flex items-center justify-center mb-4">
              <ClockIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Tracking Real-time & SSE</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Pantau status penanganan keluhan dari Entri, Investigasi, hingga Selesai secara real-time dengan perlindungan privasi data pelanggan.
            </p>
          </div>

          <div className="panel hover:shadow-lg transition-all border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-950/60 rounded-xl flex items-center justify-center mb-4">
              <ShieldCheckIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Pos Copilot AI Hub</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Dilengkapi analisis sentimen pelanggan, deteksi krisis SLA P1 otomatis, serta rekomendasi langkah investigasi lapangan bagi petugas CS.
            </p>
          </div>

          <div className="panel hover:shadow-lg transition-all border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-950/60 rounded-xl flex items-center justify-center mb-4">
              <UsersIcon className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Disposisi Multi-Kantor</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Koordinasi mulus antara HaloPosCare Pusat, KCU, KC/UPT, dan Regional se-Indonesia untuk penyelesaian tuntas di lapangan.
            </p>
          </div>

          <div className="panel hover:shadow-lg transition-all border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="w-12 h-12 bg-rose-100 dark:bg-rose-950/60 rounded-xl flex items-center justify-center mb-4">
              <TrendingUpIcon className="w-6 h-6 text-rose-600 dark:text-rose-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Analitik SLA & Medsos</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Monitoring omnichannel media sosial & Telegram beserta dasbor kepatuhan SLA nasional untuk menjaga mutu layanan PT Pos Indonesia.
            </p>
          </div>

          <div className="panel hover:shadow-lg transition-all border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-950/60 rounded-xl flex items-center justify-center mb-4">
              <CheckCircleIcon className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Follow-up Terjadwal</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Sistem pengingat tindak lanjut otomatis memastikan tidak ada satupun keluhan pelanggan yang terlewat dari tenggat waktu SLA.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 p-8 sm:p-12 text-white text-center shadow-xl shadow-blue-600/20">
          <h2 className="text-2xl sm:text-3xl font-extrabold mb-3">Siap Melaporkan Kendala Kiriman Anda?</h2>
          <p className="text-sm sm:text-base mb-8 opacity-90 max-w-2xl mx-auto">
            Tim Customer Service PT Pos Indonesia siap menindaklanjuti setiap pengaduan secara cepat, akurat, dan transparan.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/intake"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-blue-700 font-bold hover:bg-blue-50 shadow-md transition"
            >
              <MailIcon className="w-5 h-5" />
              Buat Laporan Sekarang
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border-2 border-white/80 text-white font-semibold hover:bg-white/10 transition"
            >
              Daftar Akun Staf Baru
              <ArrowRightIcon className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div className="text-sm text-slate-600 dark:text-slate-400">
              © 2026 PT Pos Indonesia (Persero). Customer Complaint Handling System v2.0.
            </div>
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <button
                type="button"
                onClick={() => setShowAbout(true)}
                className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
              >
                Tentang Kami
              </button>
              <button
                type="button"
                onClick={() => setShowHelp(true)}
                className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
              >
                Bantuan Online
              </button>
              <button
                type="button"
                onClick={() => setShowTerms(true)}
                className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
              >
                Syarat & Ketentuan
              </button>
              <a
                href="/loadtermsconditions"
                target="_blank"
                rel="noreferrer"
                className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition text-xs"
              >
                Legacy View
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Content & Help Modals */}
      <AboutModal isOpen={showAbout} onClose={() => setShowAbout(false)} />
      <TermsModal isOpen={showTerms} onClose={() => setShowTerms(false)} />
      <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} targetPage="dashboard2" />

      {/* 24/7 Agentic Virtual CS Widget */}
      <VirtualCSWidget />
    </div>
  )
}
