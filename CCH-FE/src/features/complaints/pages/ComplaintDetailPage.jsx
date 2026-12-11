import { useContext, useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { Trash2, CheckCircle2, X, Printer, RefreshCw, Copy, Check, ChevronDown, FileText, Receipt, Ticket } from 'lucide-react'
import { AuthContext } from '../../auth/auth-context.js'
import { complaintApi } from '../api/complaintApi.js'
import { followUpsApi } from '../../followups/api/followUpsApi.js'
import { ComplaintInfoPanel } from '../components/ComplaintInfoPanel.jsx'
import { TimelinePanel } from '../components/TimelinePanel.jsx'
import { FollowUpPanel } from '../components/FollowUpPanel.jsx'
import { DocumentsPanel } from '../components/DocumentsPanel.jsx'
import { StatusActionsPanel } from '../components/StatusActionsPanel.jsx'
import { DetailError, DetailLoading } from '../components/DetailStates.jsx'
import { documentApi } from '../../documents/api/documentApi.js'
import { useWorkspaceApi } from '../useWorkspaceApi.js'
import { useRealtimeComplaints } from '../hooks/useRealtimeComplaints.js'
import { PageHeader } from '../../../shared/ui/PageHeader.jsx'
import { StatusBadge } from '../components/StatusBadge.jsx'
import { DeleteComplaintModal } from '../components/DeleteComplaintModal.jsx'
import { AiIntelligenceCard } from '../components/AiIntelligenceCard.jsx'
import { copyToClipboard } from '../../../shared/utils/clipboard.js'
import { printTicketDocument } from '../utils/printTicket.js'

export function ComplaintDetailPage({ completed = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { token, user } = useContext(AuthContext)

  const [reloadKey, setReloadKey] = useState(0)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [successBanner, setSuccessBanner] = useState(location.state?.successMessage || '')
  const [appliedAiDraft, setAppliedAiDraft] = useState('')
  const [copiedTicket, setCopiedTicket] = useState(false)
  const [printMenuOpen, setPrintMenuOpen] = useState(false)
  const printMenuRef = useRef(null)

  const reload = () => setReloadKey((key) => key + 1)

  useEffect(() => {
    function handleOutside(e) {
      if (printMenuRef.current && !printMenuRef.current.contains(e.target)) {
        setPrintMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  useEffect(() => {
    if (location.state?.successMessage) {
      setSuccessBanner(location.state.successMessage)
    }
  }, [location.state])

  // True Realtime Engine via Server-Sent Events (SSE):
  // Saat ada mutasi tiket di kantor manapun se-Indonesia, UI langsung
  // melakukan silent background revalidation secara instan tanpa kedip dan tanpa mereset form!
  const { isConnected: isRealtimeConnected } = useRealtimeComplaints({
    ticketId: id,
    onEvent: (eventData, eventType) => {
      if (eventType === 'TICKET_DELETED' && !completed) {
        navigate('/workspace/complaints/open', {
          replace: true,
          state: { successMessage: `Tiket ${id} telah diproses/dibatalkan.` },
        })
        return
      }
      if (eventData?.status === '109' && !completed) {
        navigate(`/workspace/complaints/completed/${id}`, {
          replace: true,
          state: { successMessage: 'Tiket telah diselesaikan (109) dan dipindahkan ke daftar selesai.' },
        })
        return
      }
      reload()
    },
  })

  const detail = useWorkspaceApi(async () => {
    if (!id || !token) return null
    try {
      const getter = completed ? complaintApi.getCompleted : complaintApi.getOpen
      return await getter(token, id)
    } catch (err) {
      // Self-healing route resolution:
      // If the URL route doesn't match the ticket's actual status (e.g. was opened at /open/
      // but ticket is already closed 109, or vice versa), attempt fetching from the alternate endpoint.
      if (err?.status === 404) {
        try {
          const alternateGetter = completed ? complaintApi.getOpen : complaintApi.getCompleted
          const alternateData = await alternateGetter(token, id)
          if (alternateData) {
            const targetPath = completed
              ? `/workspace/complaints/open/${id}`
              : `/workspace/complaints/completed/${id}`
            navigate(targetPath, { replace: true })
            return alternateData
          }
        } catch {
          // Both endpoints failed, let original error surface
        }
      }
      throw err
    }
  }, [id, token, reloadKey, completed])

  const history = useWorkspaceApi(async () => {
    if (!id || !token) return []
    try {
      const historyGetter = completed ? complaintApi.listCompletedHistory : complaintApi.listOpenHistory
      return await historyGetter(token, id, { limit: 100 })
    } catch {
      try {
        const alternateHistoryGetter = completed ? complaintApi.listOpenHistory : complaintApi.listCompletedHistory
        return await alternateHistoryGetter(token, id, { limit: 100 })
      } catch {
        return []
      }
    }
  }, [id, token, reloadKey, completed])

  const followUps = useWorkspaceApi(async () => {
    // Backend exposes follow-ups only for open tickets; skip to avoid a 404.
    if (!id || !token || completed) return []
    try {
      return await followUpsApi.listForTicket(token, id)
    } catch (err) {
      if (err?.status === 404) return []
      throw err
    }
  }, [id, token, reloadKey, completed])

  const documents = useWorkspaceApi(() => {
    if (!id || !token) return Promise.resolve([])
    return documentApi.listForTicket(token, id, { completed })
  }, [id, token, reloadKey, completed])

  const documentFiles = useWorkspaceApi(() => {
    if (!id || !token) return Promise.resolve([])
    return documentApi.listFilesForTicket(token, id, { completed })
  }, [id, token, reloadKey, completed])

  /**
   * Status transitions can close a ticket (109). The open detail endpoint
   * excludes closed tickets, so refetching it would 404. Navigate to the
   * completed detail route instead.
   */
  function handleTransitioned(nextStatusCode) {
    if (String(nextStatusCode) === '109' && !completed) {      navigate(`/workspace/complaints/completed/${id}`, {
        replace: true,
        state: { successMessage: 'Tiket telah diselesaikan (109) dan dipindahkan ke daftar selesai.' },
      })
      return
    }
    reload()
  }

  if (!detail.data && detail.loading) return <DetailLoading />
  if (!detail.data && detail.error) return <DetailError message={detail.error} />

  const data = detail.data

  const handleDeleteSuccess = (msg) => {
    const defaultMsg = `Tiket ${data?.id || id} berhasil diproses.`
    navigate(completed ? '/workspace/complaints/completed' : '/workspace/complaints/open', {
      replace: true,
      state: {
        successMessage: typeof msg === 'string' && msg ? msg : defaultMsg,
      },
    })
  }

  return (
    <div className="complaint-detail-page space-y-6">
      <PageHeader
        eyebrow="Call Center Workspace"
        backTo={completed ? '/workspace/complaints/completed' : '/workspace/complaints/open'}
        backLabel={completed ? 'Kembali ke tiket selesai' : 'Kembali ke tiket terbuka'}
        title={data.id}
        subtitle={data.summary || 'Detail tiket pengaduan'}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all ${
                isRealtimeConnected
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-2xs'
                  : 'bg-slate-50 text-slate-500 border-slate-200'
              }`}
              title={isRealtimeConnected ? 'Terhubung ke SSE Real-Time Stream Pos Indonesia' : 'Menghubungkan ke Real-Time Stream...'}
            >
              <span className={`w-2 h-2 rounded-full ${isRealtimeConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
              <span>{isRealtimeConnected ? 'Realtime Live' : 'Menghubungkan...'}</span>
            </span>
            <button
              type="button"
              onClick={async () => {
                const ok = await copyToClipboard(data.id)
                if (ok) {
                  setCopiedTicket(true)
                  setTimeout(() => setCopiedTicket(false), 2200)
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold shadow-2xs transition-colors cursor-pointer ${
                copiedTicket
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700'
              }`}
              title="Salin Nomor Tiket ke Clipboard"
            >
              {copiedTicket ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
              <span>{copiedTicket ? 'Tersalin!' : 'Salin No. Tiket'}</span>
            </button>
            <div className="relative" ref={printMenuRef}>
              <div className="inline-flex rounded-xl shadow-2xs">
                <button
                  type="button"
                  onClick={() => printTicketDocument(data, history.data || [], { format: 'a4_official' })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-l-xl border border-blue-200 bg-blue-50/80 text-blue-700 hover:bg-blue-100 hover:border-blue-300 text-xs font-semibold transition-colors cursor-pointer"
                  title="Cetak Lembar Tiket Pengaduan Resmi PT Pos Indonesia (A4 + Sobekan Pelanggan)"
                >
                  <Printer className="w-3.5 h-3.5 text-blue-600" />
                  <span>Cetak Tiket</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintMenuOpen((open) => !open)}
                  className="inline-flex items-center px-2 py-1.5 rounded-r-xl border border-l-0 border-blue-200 bg-blue-50/80 text-blue-700 hover:bg-blue-100 hover:border-blue-300 text-xs font-semibold transition-colors cursor-pointer"
                  title="Pilih format cetak fisik (A4 / Tanda Terima / Struk 80mm)"
                  aria-label="Pilih format cetak tiket"
                >
                  <ChevronDown className="w-3.5 h-3.5 text-blue-600" />
                </button>
              </div>
              {printMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl z-40">
                  <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Pilih Format Cetak Fisik
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPrintMenuOpen(false)
                      printTicketDocument(data, history.data || [], { format: 'a4_official' })
                    }}
                    className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-xl text-left hover:bg-blue-50 transition cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-800">Lembar Resmi A4 + Sobekan</div>
                      <div className="text-[10.5px] text-slate-500">Arsip kantor, kronologi, TTD &amp; potongan pelanggan</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPrintMenuOpen(false)
                      printTicketDocument(data, history.data || [], { format: 'customer_receipt' })
                    }}
                    className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-xl text-left hover:bg-orange-50 transition cursor-pointer"
                  >
                    <Ticket className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-800">Tanda Terima Pelanggan</div>
                      <div className="text-[10.5px] text-slate-500">Ringkas &amp; rapi untuk Walk-In / semua kanal</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPrintMenuOpen(false)
                      printTicketDocument(data, history.data || [], { format: 'thermal_80mm' })
                    }}
                    className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-xl text-left hover:bg-emerald-50 transition cursor-pointer"
                  >
                    <Receipt className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-800">Struk Loket Thermal (80mm)</div>
                      <div className="text-[10.5px] text-slate-500">Format printer struk kasir / loket Walk-In</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={reload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
              title="Segarkan data tiket"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${detail.isRefetching || detail.loading ? 'animate-spin' : ''}`} />
              <span>{detail.isRefetching ? 'Menyinkron...' : 'Segarkan'}</span>
            </button>
            <StatusBadge code={data.status_code} label={data.status_description} />
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50/80 text-rose-700 hover:bg-rose-100 hover:border-rose-300 text-xs font-semibold shadow-2xs transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500/20 cursor-pointer"
              title="Batalkan atau Hapus Pengaduan"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              <span>Hapus / Batalkan</span>
            </button>
          </div>
        }
      />

      {/* Success Notification Banner */}
      {successBanner && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-xs sm:text-sm text-emerald-900 shadow-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-emerald-950">Pemberitahuan Sukses</p>
              <p className="text-emerald-800 text-xs mt-0.5">{successBanner}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => printTicketDocument(data, history.data || [], { format: 'customer_receipt' })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
              title="Cetak Bukti Fisik untuk Pelanggan (Walk-In / Semua Kanal)"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Bukti Fisik</span>
            </button>
            <button
              type="button"
              onClick={() => setSuccessBanner('')}
              className="p-1 rounded-lg text-emerald-600 hover:text-emerald-900 hover:bg-emerald-100/60 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        {/* Left Column: Complaint Information & History Timeline */}
        <div className="space-y-6">
          <ComplaintInfoPanel detail={data} onUpdated={reload} />
          <AiIntelligenceCard detail={data} onUseDraft={!completed ? (draftText) => setAppliedAiDraft(draftText) : undefined} />
          <TimelinePanel
            items={history.data || []}
            loading={!history.data && history.loading}
            error={history.error}
            reload={reload}
          />
        </div>

        {/* Right Sidebar: Status Transition Actions, Follow-Up, Documents */}
        <aside className="space-y-6">
          {!completed ? (
            <StatusActionsPanel
              complaintId={data.id}
              statusCode={data.status_code}
              complaint={data}
              onTransitioned={handleTransitioned}
              externalDraft={appliedAiDraft}
            />
          ) : null}

          {/* Follow-up routes are open-ticket only in the backend contract. */}
          {completed ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-500">
              Follow-up tidak tersedia untuk tiket selesai (109).
            </div>
          ) : (
            <FollowUpPanel
              complaintId={data.id}
              items={followUps.data || []}
              loading={!followUps.data && followUps.loading}
              error={followUps.error}
              reload={reload}
            />
          )}
          <DocumentsPanel
            complaintId={data.id}
            items={documents.data || []}
            files={documentFiles.data || []}
            loading={(!documents.data && documents.loading) || (!documentFiles.data && documentFiles.loading)}
            error={documents.error || documentFiles.error}
            historyItems={history.data || []}
            completed={completed}
            onReload={reload}
          />
        </aside>
      </div>

      <DeleteComplaintModal
        complaintId={data.id}
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onSuccess={handleDeleteSuccess}
        token={token}
        user={user}
      />
    </div>
  )
}
