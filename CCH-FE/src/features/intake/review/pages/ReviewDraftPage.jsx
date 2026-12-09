import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft, CheckCircle2, Clock, Loader2, ShieldCheck, Ticket } from 'lucide-react'
import { AuthContext } from '../../../auth/auth-context.js'
import { reviewApi } from '../api/reviewApi.js'
import { CustomerProfilePicker } from '../components/CustomerProfilePicker.jsx'
import { DraftPayloadPanel } from '../components/DraftPayloadPanel.jsx'
import { TicketCreationPanel } from '../components/TicketCreationPanel.jsx'

const EMPTY_CORRECTIONS = {
  Kantor_Tujuan: '',
  Kantor_Asal_Kiriman: '',
  Kantor_Tujuan_Kiriman: '',
}

export default function ReviewDraftPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { token } = useContext(AuthContext)
  const [draft, setDraft] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [identityVerified, setIdentityVerified] = useState(false)
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [corrections, setCorrections] = useState(EMPTY_CORRECTIONS)
  const [createdTicketId, setCreatedTicketId] = useState('')

  useEffect(() => {
    let cancelled = false
    reviewApi
      .getDraft(token, id)
      .then((detail) => {
        if (!cancelled) {
          setDraft(detail)
          // Prefill corrections with draft payload
          if (detail?.payload) {
            setCorrections({
              Kantor_Tujuan: detail.payload.Kantor_Tujuan || detail.payload.Kantor_Tujuan_Kiriman || '',
              Kantor_Asal_Kiriman: detail.payload.Kantor_Asal_Kiriman || '',
              Kantor_Tujuan_Kiriman: detail.payload.Kantor_Tujuan_Kiriman || '',
            })
          }
        }
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message || 'Gagal memuat detail draft.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, token])

  async function handleCreate() {
    if (!selected || !identityVerified || creating || !draft) return
    setCreating(true)
    setCreateError('')
    const correctionsPayload = {}
    for (const key of Object.keys(EMPTY_CORRECTIONS)) {
      correctionsPayload[key] = corrections[key] || draft.payload?.[key] || ''
    }
    try {
      const result = await reviewApi.createTicket(token, id, {
        customer_id: selected.id,
        identity_verified: true,
        corrections: correctionsPayload,
      })
      if (result?.status === 'created' || result?.ticket_id) {
        setCreatedTicketId(result.ticket_id || 'Berhasil Dibuat')
        setTimeout(() => {
          void navigate('/workspace/complaints/open', { replace: true })
        }, 1200)
      } else {
        setCreateError(
          result?.reason
            ? `Pengajuan belum menjadi tiket: ${result.reason}`
            : 'Pengajuan belum menjadi tiket dan tetap di antrean.'
        )
      }
    } catch (error_) {
      setCreateError(error_.message || 'Gagal membuat tiket.')
    } finally {
      setCreating(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-16 text-center shadow-xs">
        <Loader2 size={32} className="animate-spin text-blue-600 mx-auto mb-3" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Memuat detail draft pengaduan #{id}...
        </p>
      </div>
    )
  }

  if (error || !draft) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-5 text-sm text-rose-800 dark:text-rose-200 flex items-center gap-3">
          <AlertCircle size={20} className="text-rose-600 shrink-0" />
          <span>{error || 'Draft pengaduan tidak ditemukan.'}</span>
        </div>
        <Link
          to="/workspace/intake-review"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition"
        >
          <ArrowLeft size={14} />
          Kembali ke Antrean Intake
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-3 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Link
            to="/workspace/intake-review"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            <ArrowLeft size={14} />
            Kembali ke Antrean Intake
          </Link>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock size={12} />
            <span>
              Diajukan: {new Date(draft.created_at).toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                Draft #{draft.id}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/80">
                Status: {draft.status} ({draft.review_reason || 'Menunggu CS'})
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
              {draft.summary || 'Draft Keluhan Pengaduan Tanpa Ringkasan'}
            </h1>
          </div>
        </div>
      </div>

      {createdTicketId && (
        <div className="rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-5 text-sm text-emerald-900 dark:text-emerald-200 flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 size={24} className="text-emerald-600 shrink-0" />
          <div>
            <p className="font-bold">Tiket CCH Resmi Berhasil Diterbitkan!</p>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Nomor Tiket: <strong>{createdTicketId}</strong>. Mengarahkan Anda ke daftar Tiket Terbuka...
            </p>
          </div>
        </div>
      )}

      {/* 2-Column Split: Left = Payload, Right = Verification & Ticket Creation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-6">
          <DraftPayloadPanel draft={draft} />
        </div>

        <div className="lg:col-span-6 space-y-6">
          <CustomerProfilePicker
            token={token}
            selected={selected}
            onSelect={setSelected}
            initialQuery={draft.payload?.Nama_Pelanggan || draft.payload?.Nomor_HP_Pelanggan || ''}
            draftPayload={draft.payload}
          />

          <TicketCreationPanel
            draft={draft}
            selected={selected}
            corrections={corrections}
            onCorrectionsChange={setCorrections}
            identityVerified={identityVerified}
            onIdentityVerifiedChange={(e) => setIdentityVerified(e.target.checked)}
            creating={creating}
            createError={createError}
            onCreate={handleCreate}
          />
        </div>
      </div>
    </div>
  )
}
