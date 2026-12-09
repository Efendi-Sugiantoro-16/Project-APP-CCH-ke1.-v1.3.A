import { Link } from 'react-router-dom'
import { ChevronRight, FileText, ScanSearch, Clock, User, Hash, ArrowRight } from 'lucide-react'

export function DraftQueueList({ drafts }) {
  return (
    <div className="space-y-3">
      {drafts.map((draft) => {
        const payload = draft.payload || {}
        return (
          <div
            key={draft.id}
            className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4 min-w-0 flex-1">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
                <ScanSearch size={22} />
              </div>
              <div className="min-w-0 space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    Draft #{draft.id}
                  </span>
                  {draft.review_reason && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/80">
                      {draft.review_reason === 'profile_unmatched' ? 'Profil Belum Terdaftar' : draft.review_reason}
                    </span>
                  )}
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock size={12} />
                    {new Date(draft.created_at).toLocaleString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                  {draft.summary || 'Draft Keluhan Tanpa Ringkasan'}
                </h3>

                <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-500 dark:text-slate-400">
                  {payload.Nama_Pelanggan && (
                    <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                      <User size={13} className="text-slate-400" />
                      {payload.Nama_Pelanggan} ({payload.Nomor_HP_Pelanggan || '-'})
                    </span>
                  )}
                  {payload.Nomor_Kiriman && (
                    <span className="flex items-center gap-1 font-mono font-semibold text-blue-600 dark:text-blue-400">
                      <Hash size={13} />
                      {payload.Nomor_Kiriman}
                    </span>
                  )}
                  {payload.Kantor_Asal_Kiriman && payload.Kantor_Tujuan_Kiriman && (
                    <span>
                      Rute: {payload.Kantor_Asal_Kiriman} ➔ {payload.Kantor_Tujuan_Kiriman}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end md:self-center shrink-0">
              <Link
                to={`/workspace/intake-review/${draft.id}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all active:scale-95 group-hover:shadow-md cursor-pointer"
              >
                <span>Review & Buat Tiket</span>
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function QueuePagination({ offset, count, loading, onPage }) {
  return (
    <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800 text-xs">
      <span className="text-slate-500 dark:text-slate-400 font-medium">
        Menampilkan {count > 0 ? offset + 1 : 0}–{offset + count} data antrean
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed font-medium"
          disabled={offset === 0 || loading}
          onClick={() => onPage(Math.max(0, offset - 25))}
        >
          Sebelumnya
        </button>
        <button
          type="button"
          className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed font-medium"
          disabled={count < 25 || loading}
          onClick={() => onPage(offset + 25)}
        >
          Berikutnya
        </button>
      </div>
    </div>
  )
}
