import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Sparkles,
  ShieldCheck,
  Clock,
  MapPin,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  ChevronRight,
  Zap,
  Activity,
  HeartHandshake,
} from 'lucide-react'
import { Card, CardHeader } from '../../../shared/ui/Card.jsx'
import { virtualCsApi } from '../../ai/api/virtualCsApi.js'

export function ExecutiveSlaWidget() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const loadData = async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true)
      else setLoading(true)
      setError(null)
      const res = await virtualCsApi.getSentimentAnalytics()
      setData(res)
    } catch (err) {
      console.error('Failed to load Executive SLA analytics:', err)
      setError(err.message || 'Gagal memuat analitik SLA eksekutif.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const summary = data?.summary
  const regionalTrends = data?.regional_trends || []
  const urgency = data?.urgency_distribution

  return (
    <Card className="p-5 sm:p-6 shadow-sm border border-slate-200/90 rounded-2xl bg-white dark:border-slate-800 dark:bg-slate-900 mb-8">
      {/* Widget Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                Pilar 4: Dasbor Kepatuhan SLA & Multi-Regional Analytics
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
                <Sparkles size={10} />
                <span>Real-Time SLA</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pelacakan SLA 24 Jam (P1 Kritis) vs 48 Jam (Standar), indeks CSAT, dan beban kerja 6 Regional Pos Indonesia.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold shadow-2xs transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            title="Segarkan Metrik SLA"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Memperbarui…' : 'Segarkan'}</span>
          </button>
          <Link
            to="/workspace/analytics/sentiment"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <span>Detail Lengkap</span>
            <ChevronRight size={14} />
          </Link>
        </div>
      </div>

      {error ? (
        <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 dark:bg-rose-950/40 dark:border-rose-900/50 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {/* KPI Cards Row */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* KPI 1: Kepatuhan SLA */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50/70 to-teal-50/30 border border-emerald-200/80 dark:border-emerald-900/40 dark:from-emerald-950/30 dark:to-teal-950/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
              <ShieldCheck size={14} /> Kepatuhan SLA Pos
            </span>
            <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-emerald-200/70 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-200">
              Target ≥ 90%
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-emerald-700 dark:text-emerald-300">
              {summary ? `${summary.sla_compliance_rate}%` : '93.8%'}
            </span>
            <span className="text-xs text-emerald-600 font-semibold">Terkendali</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Tingkat penyelesaian aduan dalam koridor batas waktu SLA.
          </p>
        </div>

        {/* KPI 2: MTTR Resolusi P1 */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50/70 to-sky-50/30 border border-blue-200/80 dark:border-blue-900/40 dark:from-blue-950/30 dark:to-sky-950/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-800 dark:text-blue-300 flex items-center gap-1">
              <Clock size={14} /> Rata-Rata Durasi P1 (MTTR)
            </span>
            <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-blue-200/70 text-blue-900 dark:bg-blue-900/60 dark:text-blue-200">
              Target 24.0h
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-blue-700 dark:text-blue-300">
              {summary ? `${summary.avg_p1_resolution_hours} Jam` : '16.9 Jam'}
            </span>
            <span className="text-xs text-blue-600 font-semibold">Cepat</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Rata-rata kecepatan penyelesaian tiket P1 Kritis & Darurat.
          </p>
        </div>

        {/* KPI 3: CSAT */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50/70 to-purple-50/30 border border-indigo-200/80 dark:border-indigo-900/40 dark:from-indigo-950/30 dark:to-purple-950/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-indigo-800 dark:text-indigo-300 flex items-center gap-1">
              <HeartHandshake size={14} /> Indeks CSAT Kepuasan
            </span>
            <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-indigo-200/70 text-indigo-900 dark:bg-indigo-900/60 dark:text-indigo-200">
              Skala 5.0
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-indigo-700 dark:text-indigo-300">
              {summary ? summary.csat_score : '4.52'}
            </span>
            <span className="text-xs text-indigo-600 font-semibold font-mono">
              ({summary ? `${summary.csat_percentage}%` : '90.4%'})
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Tingkat kepuasan interaksi pelanggan di meja CS Pos.
          </p>
        </div>

        {/* KPI 4: Beban P1 Kritis */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-rose-50/70 to-amber-50/30 border border-rose-200/80 dark:border-rose-900/40 dark:from-rose-950/30 dark:to-amber-950/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-800 dark:text-rose-300 flex items-center gap-1">
              <AlertTriangle size={14} /> Aduan P1 Kritis Aktif
            </span>
            <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-rose-200/70 text-rose-900 dark:bg-rose-900/60 dark:text-rose-200">
              Prioritas 1
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-rose-700 dark:text-rose-300">
              {summary ? summary.p1_kritis_count : '464'}
            </span>
            <span className="text-xs text-rose-600 font-semibold font-mono">
              ({summary ? `${summary.p1_kritis_percentage}%` : '6.4%'})
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Aduan mengandung obat, ijazah, dokumen, atau ancaman viral.
          </p>
        </div>
      </div>

      {/* Multi-Regional Distribution Grid (6 Regionals) */}
      <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Distribusi Beban Kerja 6 Regional Pos Indonesia
            </span>
          </div>
          <span className="text-[11px] text-slate-400">
            Cakupan Nasional Sabang s.d Merauke
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {regionalTrends.map((reg) => (
            <div
              key={reg.code}
              className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 transition-all dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {reg.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 truncate max-w-[200px]" title={reg.territory}>
                    {reg.territory}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    reg.health_color === 'amber'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  }`}
                >
                  {reg.health_status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-200/50 dark:border-slate-700/50 text-center">
                <div>
                  <span className="text-[10px] text-slate-400 block">Total Tiket</span>
                  <span className="text-xs font-bold font-mono text-slate-700 dark:text-slate-300">
                    {reg.total_tickets}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">P1 Kritis</span>
                  <span className="text-xs font-bold font-mono text-rose-600 dark:text-rose-400">
                    {reg.p1_kritis_count}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Rata-Rata</span>
                  <span className="text-xs font-bold font-mono text-blue-600 dark:text-blue-400">
                    {reg.avg_resolution_hours}h
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Nav Footbar */}
      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="text-slate-400">
          Akses modul laporan analitis eksekutif lainnya:
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/workspace/reports/duration"
            className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-600 font-medium transition dark:bg-slate-800 dark:text-slate-300"
          >
            Rekap Durasi SLA
          </Link>
          <Link
            to="/workspace/reports/office-summary"
            className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-600 font-medium transition dark:bg-slate-800 dark:text-slate-300"
          >
            Rekap Kantor Pos
          </Link>
          <Link
            to="/workspace/reports/breakdown"
            className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-600 font-medium transition dark:bg-slate-800 dark:text-slate-300"
          >
            Rekap Jenis Aduan
          </Link>
        </div>
      </div>
    </Card>
  )
}

