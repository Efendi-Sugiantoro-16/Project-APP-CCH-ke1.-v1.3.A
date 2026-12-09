import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  HelpCircle,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import { createIntakeSession, submitIntakeSubmission } from '../api/submissionApi.js'
import { CustomerDetailsStep } from '../components/CustomerDetailsStep.jsx'
import { IntakeStepper } from '../components/IntakeStepper.jsx'
import { ShipmentDetailsStep } from '../components/ShipmentDetailsStep.jsx'
import { SubmissionReviewStep } from '../components/SubmissionReviewStep.jsx'
import { buildIntakeSubmission, validateIntakeStep } from '../validation.js'
import { useFeatureFlags } from '../../../../shared/settings/featureFlags.jsx'

const EMPTY_PAYLOAD = {
  Nama_Pelanggan: '',
  Email_Pelanggan: '',
  Nomor_HP_Pelanggan: '',
  Alamat_Pelanggan: '',
  Kantor_Tujuan: '',
  Jenis_Pengaduan: '10', // Default Keterlambatan Kiriman
  Jenis_Kiriman: '2Q9', // Default Pos Sameday
  Nomor_Kiriman: '',
  Kantor_Asal_Kiriman: '40005CC', // Kantor Pusat Bandung
  Kantor_Tujuan_Kiriman: '50000', // Surabaya
  Uraian_Pengaduan: '',
}

const PRESET_SIMULASI = {
  Nama_Pelanggan: 'Benny Ardiansyah',
  Email_Pelanggan: 'benny.ardiansyah@gmail.com',
  Nomor_HP_Pelanggan: '081234567890',
  Alamat_Pelanggan: 'Jl. Merdeka No. 45, Wonokromo, Surabaya',
  Kantor_Tujuan: '50000',
  Jenis_Pengaduan: '10',
  Jenis_Kiriman: '2Q9',
  Nomor_Kiriman: 'POS992381273ID',
  Kantor_Asal_Kiriman: '40005CC',
  Kantor_Tujuan_Kiriman: '50000',
  Uraian_Pengaduan:
    'Kiriman paket penting berisi dokumen tender belum diterima hingga hari ini, padahal estimasi kemarin sore. Mohon segera dicek status fisik di SPP Surabaya.',
}

function useIntakeSession() {
  const [session, setSession] = useState(null)
  const [sessionError, setSessionError] = useState('')
  const [loading, setLoading] = useState(true)

  const retry = useCallback(() => {
    setLoading(true)
    setSessionError('')
    createIntakeSession()
      .then((issued) => {
        setSession(issued)
        setLoading(false)
      })
      .catch((error) => {
        setSessionError(error.message || 'Gagal memulai sesi intake.')
        setSession(null)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    createIntakeSession()
      .then((issued) => {
        if (!cancelled) {
          setSession(issued)
          setLoading(false)
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setSessionError(error.message || 'Gagal memulai sesi intake.')
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { session, sessionError, loading, retry }
}

export default function GuestIntakePage() {
  const navigate = useNavigate()
  const { flags } = useFeatureFlags()
  const { session, sessionError, loading: sessionLoading, retry } = useIntakeSession()
  const [step, setStep] = useState(1)
  const [consent, setConsent] = useState(false)
  const [summary, setSummary] = useState('')
  const [payload, setPayload] = useState(EMPTY_PAYLOAD)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [validation, setValidation] = useState([])
  const token = session?.token

  const setField = useCallback(
    (key) => (event) => setPayload((current) => ({ ...current, [key]: event.target.value })),
    [],
  )

  function applyPreset() {
    setPayload(PRESET_SIMULASI)
    setSummary('Paket Pos Sameday terlambat sampai, status tertahan di Surabaya')
    setConsent(true)
  }

  function validateStep() {
    const errors = validateIntakeStep(step, payload)
    setValidation(errors)
    if (errors.length) window.scrollTo({ top: 0, behavior: 'smooth' })
    return errors.length === 0
  }

  function moveTo(nextStep) {
    if (nextStep > step && !validateStep()) return
    setValidation([])
    setStep(nextStep)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!token || !validateStep()) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const result = await submitIntakeSubmission(
        buildIntakeSubmission(consent, summary, payload),
        token,
      )
      void navigate('/intake/result', {
        state: {
          result,
          conversationId: session?.conversation_id,
          payload,
        },
      })
    } catch (error) {
      setSubmitError(error.message || 'Pengajuan gagal dikirim ke backend CCH.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 text-xs font-bold border border-blue-200 dark:border-blue-800/80">
            <ShieldCheck size={14} className="text-orange-500" />
            Layanan Pengaduan Mandiri Pos Indonesia
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Laporkan Keluhan Kiriman
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
            Sampaikan kendala kiriman pos Anda secara transparan. Laporan Anda langsung diteruskan ke unit operasional terkait dan dipantau oleh tim Customer Service Pos Indonesia 24/7.
          </p>
          {flags.showPublicPdpNotice && (
            <div className="mt-2 inline-flex items-center gap-2 rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 px-3 py-1.5 text-[11px] text-blue-900 dark:text-blue-200">
              <ShieldCheck size={14} className="text-blue-600 dark:text-blue-400 shrink-0" />
              <span>
                <strong>Pelindungan Data Pribadi (UU No. 27/2022 — UU PDP):</strong> Seluruh data pelapor dijaga kerahasiaannya dan hanya digunakan untuk investigasi resmi kiriman PT Pos Indonesia (Persero).
              </span>
            </div>
          )}
        </div>

        {/* Right Badge & Quick Fill */}
        <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-3 shrink-0">
          <span
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
              token
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
            }`}
          >
            {token ? (
              <CheckCircle2 size={14} className="text-emerald-600" />
            ) : (
              <Loader2 size={14} className="animate-spin text-amber-600" />
            )}
            {token ? 'Sesi Intake Terhubung' : 'Menyiapkan Koneksi…'}
          </span>

          {flags.showQuickDemoPresets && (
            <button
              type="button"
              onClick={applyPreset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/60 transition-colors shadow-2xs"
              title="Isi form otomatis dengan contoh paket terlambat Surabaya"
            >
              <Zap size={13} className="text-orange-500" />
              ⚡ Isi Contoh Simulasi Cepat
            </button>
          )}
        </div>
      </div>

      {/* Session Error Alert */}
      {sessionError ? (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm flex items-start justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-2.5">
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
            <div>
              <p className="font-bold">Gagal Menghubungkan Sesi Intake</p>
              <p className="text-xs opacity-90">{sessionError}</p>
            </div>
          </div>
          <button
            type="button"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 hover:bg-red-200 dark:bg-red-900/50 text-red-800 dark:text-red-200 transition-colors shrink-0"
            onClick={retry}
          >
            <RefreshCw size={12} className="inline mr-1" />
            Coba Lagi
          </button>
        </div>
      ) : null}

      {/* Stepper Navigation */}
      <IntakeStepper step={step} />

      {/* Validation Errors Alert */}
      {validation.length ? (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs shadow-xs space-y-1">
          <p className="font-bold flex items-center gap-1.5 text-sm">
            <AlertCircle size={15} />
            Mohon lengkapi data yang bertanda bintang (*):
          </p>
          <ul className="list-disc pl-5 space-y-0.5">
            {validation.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Dynamic Step View */}
      <form onSubmit={handleSubmit}>
        {step === 1 ? (
          <CustomerDetailsStep
            payload={payload}
            setField={setField}
            onNext={() => moveTo(2)}
          />
        ) : null}

        {step === 2 ? (
          <ShipmentDetailsStep
            payload={payload}
            setField={setField}
            onBack={() => moveTo(1)}
            onNext={() => moveTo(3)}
          />
        ) : null}

        {step === 3 ? (
          <SubmissionReviewStep
            payload={payload}
            summary={summary}
            onSummaryChange={(event) => setSummary(event.target.value)}
            consent={consent}
            onConsentChange={(event) => setConsent(event.target.checked)}
            token={token}
            submitting={submitting}
            submitError={submitError}
            onBack={() => moveTo(2)}
          />
        ) : null}
      </form>
    </div>
  )
}
