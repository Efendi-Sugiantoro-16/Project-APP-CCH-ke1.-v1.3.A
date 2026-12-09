import { useState, useEffect } from 'react'
import {
  Sparkles,
  Bot,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  MessageCircle,
  RefreshCw,
  Building2,
  ArrowRight,
  Lightbulb,
  Send,
  Zap,
} from 'lucide-react'
import { Card } from '../../../shared/ui/Card.jsx'
import { virtualCsApi } from '../../ai/api/virtualCsApi.js'

export function AiIntelligenceCard({ detail, onUseDraft }) {
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [copilotSuggestion, setCopilotSuggestion] = useState(null)
  const [copiedResponse, setCopiedResponse] = useState(false)
  const [copiedAction, setCopiedAction] = useState(false)
  const [error, setError] = useState('')

  const rawText = `${detail?.summary || ''} ${detail?.description || ''}`.trim()

  async function fetchAiIntelligence() {
    if (!rawText && !detail?.shipment_number) return
    setLoading(true)
    setError('')
    try {
      // 1. Ekstrak sentimen & entitas via NLU Engine
      const res = await virtualCsApi.analyzeText(rawText || `Pengaduan kiriman resi ${detail?.shipment_number || ''}`)
      setAnalysis(res)

      // 2. Minta rekomendasi draf respons diplomatis & investigasi lapangan
      const suggestion = await virtualCsApi.copilotSuggestResponse({
        complaint_id: detail?.id,
        shipment_number: detail?.shipment_number,
        customer_name: detail?.customer_name,
        summary: detail?.summary,
        description: detail?.description,
        current_status: detail?.status_code || '101',
        target_status: detail?.status_code === '101' ? '102' : '103',
        office_name: detail?.origin_office_code || 'Kantor Pos Cabang',
      })
      setCopilotSuggestion(suggestion)
    } catch (err) {
      console.error('Gagal memuat AI Intelligence:', err)
      setError(err.message || 'Gagal terhubung ke AI Intelligence Hub.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAiIntelligence()
  }, [detail?.id, detail?.summary, detail?.description])

  const sentiment = analysis?.sentiment
  const extracted = analysis?.extracted

  // Formatting WhatsApp Link
  const isTelegram = detail?.customer_phone && detail.customer_phone.includes('TG:')
  const cleanPhone = detail?.customer_phone && !isTelegram ? detail.customer_phone.replace(/\D/g, '') : ''
  const waNumber = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone
  const suggestedText = copilotSuggestion?.suggested_response || ''
  const waUrl = (!isTelegram && waNumber && suggestedText) 
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(suggestedText)}` 
    : null

  const handleCopyResponse = () => {
    if (suggestedText) {
      navigator.clipboard.writeText(suggestedText)
      setCopiedResponse(true)
      setTimeout(() => setCopiedResponse(false), 2000)
    }
  }

  const handleCopyAction = () => {
    const actionText = copilotSuggestion?.internal_notes || ''
    if (actionText) {
      navigator.clipboard.writeText(actionText)
      setCopiedAction(true)
      setTimeout(() => setCopiedAction(false), 2000)
    }
  }

  if (!rawText && !detail?.shipment_number) return null

  // Emotion Badges
  const urgencyLevel = sentiment?.urgency_level || 'P3_NORMAL'
  const isEmergency = sentiment?.is_emergency || urgencyLevel === 'P1_KRITIS'

  return (
    <Card className="p-5 sm:p-6 shadow-sm border border-purple-200/80 dark:border-purple-900/60 rounded-2xl bg-gradient-to-br from-white via-purple-50/20 to-indigo-50/30 dark:from-slate-900 dark:via-purple-950/20 dark:to-indigo-950/20 overflow-hidden relative">
      {/* Background Accent Pill */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-purple-200/20 dark:bg-purple-800/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

      {/* Top Header Card: Pos Copilot AI Intelligence */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-purple-100 dark:border-purple-900/40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-xs">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Pos Copilot • AI Intelligence Hub
              </h4>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                <Sparkles size={10} />
                <span>Agentic NLU</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Analisis sentimen, deteksi krisis SLA, dan generator respons de-eskalasi otomatis.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchAiIntelligence}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/60 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          title="Analisis Ulang AI"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-purple-600' : ''}`} />
          <span>{loading ? 'Menganalisis…' : 'Analisis Ulang'}</span>
        </button>
      </div>

      {error ? (
        <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
        </div>
      ) : null}

      {/* Content Section */}
      <div className="mt-4 space-y-4">
        {/* Banner P1 Kritis / Emergency */}
        {isEmergency ? (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 flex items-start gap-3 animate-pulse">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-rose-950 flex items-center gap-2">
                <span>🔴 TINGKAT URGENSI P1_KRITIS: DARURAT / ANCAMAN VIRAL</span>
                <span className="px-1.5 py-0.2 rounded text-[10px] bg-rose-200 text-rose-800 font-mono">SLA 24 Jam</span>
              </p>
              <p className="mt-1 text-rose-800 leading-relaxed text-[11px]">
                {sentiment?.rationale || 'Terdeteksi indikasi krisis darurat (obat, ijazah, dokumen penting, atau ancaman jalur hukum/viral). Wajib segera ditindaklanjuti!'}
              </p>
            </div>
          </div>
        ) : urgencyLevel === 'P2_TINGGI' ? (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
            <Zap className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-amber-950">
                🟡 Tingkat Urgensi P2_TINGGI (Investigasi Prioritas)
              </p>
              <p className="text-amber-800 text-[11px] mt-0.5">
                {sentiment?.rationale || 'Aduan membutuhkan perhatian kurir atau kantor pengolahan sebelum batas SLA terlampaui.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-emerald-950">
                🟢 Tingkat Urgensi P3_NORMAL (Alur Standar)
              </p>
              <p className="text-emerald-800 text-[11px] mt-0.5">
                Aduan berjalan sesuai Standar Waktu Penyerahan (SWP) kiriman Pos Indonesia.
              </p>
            </div>
          </div>
        )}

        {/* Sentiment & Routing Metric Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Box Sentimen & Emosi */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Sentimen Pelanggan
              </span>
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold uppercase ${
                sentiment?.sentiment === 'kecewa' || sentiment?.sentiment === 'sangat_marah'
                  ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300'
                  : sentiment?.sentiment === 'positif'
                  ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}>
                {sentiment?.sentiment || 'Netral'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Skor Emosi:</span>
              <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    (sentiment?.score || 0) < 0 ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(10, Math.abs((sentiment?.score || 0.5) * 100)))}%`
                  }}
                />
              </div>
              <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                {sentiment?.score !== undefined ? sentiment.score.toFixed(2) : '0.00'}
              </span>
            </div>

            {/* Emotional Tags */}
            {sentiment?.detected_emotions?.length ? (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {sentiment.detected_emotions.map((emo, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-100 dark:border-purple-800 text-[10px] font-semibold"
                  >
                    #{emo.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {/* Box Rekomendasi Disposisi Kantor NLU */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Building2 size={13} className="text-purple-600 dark:text-purple-400" />
                Rekomendasi Rute Disposisi
              </span>
              <span className="text-[10px] text-purple-700 dark:text-purple-300 font-semibold bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.5 rounded border border-purple-200 dark:border-purple-800">
                NLU Prediction
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 font-mono font-bold text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700">
                {extracted?.source_office_hint || detail?.origin_office_code || '40000'}
              </span>
              <ArrowRight size={13} className="text-purple-500 shrink-0" />
              <span className="px-2 py-1 rounded-md bg-purple-600 font-mono font-bold text-white shadow-2xs">
                {extracted?.destination_office_hint || detail?.destination_office_code || '60000'}
              </span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Kategori Terdeteksi: <strong className="text-slate-700 dark:text-slate-200">{extracted?.complaint_type_name || 'Keterlambatan Kiriman'}</strong>
            </p>
          </div>
        </div>

        {/* Draf Tanggapan Resmi CS Virtual */}
        {suggestedText && (
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900/90 border border-purple-200/90 dark:border-purple-900/60 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-purple-900 dark:text-purple-300 flex items-center gap-1.5">
                <Sparkles size={14} className="text-purple-600 dark:text-purple-400" />
                Draf Tanggapan De-Eskalasi Diplomatis (Siap Kirim)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {onUseDraft && (
                  <button
                    type="button"
                    onClick={() => onUseDraft(suggestedText)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                    title="Masukkan langsung ke kolom catatan form Perbarui Status di sebelah kanan"
                  >
                    <Send size={12} />
                    <span>Pakai di Form Status</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopyResponse}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-100 text-xs font-semibold transition cursor-pointer"
                  title="Salin Kalimat Tanggapan"
                >
                  {copiedResponse ? (
                    <>
                      <Check size={12} className="text-emerald-600" />
                      <span className="text-emerald-700 dark:text-emerald-400">Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>Salin Draf</span>
                    </>
                  )}
                </button>

                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 text-xs font-semibold transition"
                    title="Kirim Langsung ke WhatsApp Pelanggan"
                  >
                    <MessageCircle size={12} className="text-emerald-600 dark:text-emerald-400" />
                    <span>Kirim WA</span>
                  </a>
                )}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-purple-50/50 dark:bg-slate-950/70 border border-purple-100 dark:border-purple-900/50 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-sans whitespace-pre-wrap">
              {suggestedText}
            </div>

            {/* Rekomendasi Investigasi Internal */}
            {copilotSuggestion?.internal_notes && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1">
                    <Lightbulb size={13} className="text-amber-500" />
                    Langkah Investigasi Petugas Lapangan:
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyAction}
                    className="text-[11px] text-purple-600 hover:text-purple-800 font-semibold cursor-pointer"
                  >
                    {copiedAction ? 'Tersalin!' : 'Salin Catatan'}
                  </button>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-wrap font-mono">
                  {copilotSuggestion.internal_notes}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}

