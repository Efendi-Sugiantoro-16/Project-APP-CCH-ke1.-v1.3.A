import { useContext, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowUpDown,
  Calendar,
  Filter,
  Inbox,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  ClipboardList,
  X,
} from 'lucide-react'
import { AuthContext } from '../../../auth/auth-context.js'
import { reviewApi } from '../api/reviewApi.js'
import { DraftQueueList, QueuePagination } from '../components/DraftQueueList.jsx'

const PAGE_SIZE = 25

export default function ReviewQueuePage() {
  const { token } = useContext(AuthContext)
  const [drafts, setDrafts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [offset, setOffset] = useState(0)

  // Filter & Sorting State (Default: Terbaru Dulu!)
  const [searchQuery, setSearchQuery] = useState('')
  const [reasonFilter, setReasonFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [referenceNow, setReferenceNow] = useState(0)

  const hasActiveFilter =
    searchQuery.trim() !== '' || reasonFilter !== 'all' || dateFilter !== 'all' || sortBy !== 'newest'

  function handleDateFilterChange(value) {
    setDateFilter(value)
    setReferenceNow(Date.now())
  }

  function resetFilters() {
    setSearchQuery('')
    setReasonFilter('all')
    setDateFilter('all')
    setSortBy('newest')
  }

  const filteredAndSortedDrafts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    const filtered = drafts.filter((draft) => {
      // 1. Search filter (ID, summary, customer name, resi, office)
      if (q) {
        const p = draft.payload || {}
        const haystack = [
          `#${draft.id}`,
          String(draft.id),
          draft.summary || '',
          draft.review_reason || '',
          p.Nama_Pelanggan || '',
          p.Nomor_HP_Pelanggan || '',
          p.Nomor_Kiriman || '',
          p.Kantor_Asal_Kiriman || '',
          p.Kantor_Tujuan_Kiriman || '',
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }

      // 2. Review reason filter
      if (reasonFilter === 'profile_unmatched' && draft.review_reason !== 'profile_unmatched') {
        return false
      }
      if (reasonFilter === 'other' && draft.review_reason === 'profile_unmatched') {
        return false
      }

      // 3. Date range filter (pure calculation using referenceNow state)
      if (dateFilter !== 'all' && referenceNow > 0 && draft.created_at) {
        const createdMs = new Date(draft.created_at).getTime()
        if (!Number.isNaN(createdMs)) {
          const diffDays = (referenceNow - createdMs) / (1000 * 60 * 60 * 24)
          if (dateFilter === 'today' && diffDays > 1) return false
          if (dateFilter === '7d' && diffDays > 7) return false
          if (dateFilter === '30d' && diffDays > 30) return false
        }
      }

      return true
    })

    const sorted = [...filtered]
    sorted.sort((a, b) => {
      const timeA = new Date(a.created_at || 0).getTime()
      const timeB = new Date(b.created_at || 0).getTime()
      const idA = Number(a.id) || 0
      const idB = Number(b.id) || 0
      switch (sortBy) {
        case 'oldest':
          return timeA - timeB || idA - idB
        case 'id_desc':
          return idB - idA
        case 'id_asc':
          return idA - idB
        case 'summary_asc':
          return String(a.summary || '').localeCompare(String(b.summary || ''), 'id')
        case 'newest':
        default:
          return timeB - timeA || idB - idA
      }
    })
    return sorted
  }, [drafts, searchQuery, reasonFilter, dateFilter, sortBy, referenceNow])

  function loadDrafts(nextOffset = 0) {
    setLoading(true)
    setError('')
    reviewApi
      .listDrafts(token, { limit: PAGE_SIZE, offset: nextOffset })
      .then((response) => {
        setDrafts(response?.data || [])
        setOffset(nextOffset)
        setReferenceNow(Date.now())
      })
      .catch((loadError) => setError(loadError.message || 'Gagal memuat antrean draft.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let cancelled = false
    reviewApi
      .listDrafts(token, { limit: PAGE_SIZE, offset: 0 })
      .then((response) => {
        if (!cancelled) {
          setDrafts(response?.data || [])
          setReferenceNow(Date.now())
        }
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message || 'Gagal memuat antrean draft.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [token])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 text-xs font-bold border border-blue-200 dark:border-blue-800/80">
            <ClipboardList size={14} className="text-orange-500" />
            Call Center Intake Review Queue
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Antrean Draft Intake Publik
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
            Daftar pengaduan masuk dari formulir mandiri publik yang menunggu verifikasi profil pelanggan oleh petugas Call Center untuk diterbitkan menjadi tiket resmi Pos Indonesia.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => loadDrafts(0)}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold shadow-2xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Muat Ulang</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-4 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-3">
          <AlertCircle size={18} className="text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center shadow-xs">
          <Loader2 size={32} className="animate-spin text-blue-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Memuat antrean draft intake...
          </p>
          <p className="text-xs text-slate-400 mt-1">Mengambil data dari database cch_chatbot_intake_drafts</p>
        </div>
      ) : drafts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-3">
            <Inbox size={28} />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Tidak Ada Draft Menunggu Review
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1">
            Seluruh pengaduan dari halaman publik telah selesai diverifikasi dan diterbitkan menjadi tiket CCH.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Toolbar Filter, Pencarian & Pengurutan (Sorting) */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs space-y-3 transition-colors">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              {/* Search Box */}
              <div className="relative md:col-span-5">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari #ID draft, ringkasan keluhan, nama, atau resi..."
                  className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/80 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    aria-label="Hapus pencarian"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Filter Alasan Review */}
              <div className="relative md:col-span-2">
                <Filter size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <select
                  value={reasonFilter}
                  onChange={(e) => setReasonFilter(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                  title="Filter status review profil"
                >
                  <option value="all">Semua Status</option>
                  <option value="profile_unmatched">Profil Belum Terdaftar</option>
                  <option value="other">Lainnya / Terverifikasi</option>
                </select>
              </div>

              {/* Filter Rentang Waktu */}
              <div className="relative md:col-span-2">
                <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <select
                  value={dateFilter}
                  onChange={(e) => handleDateFilterChange(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                  title="Filter periode waktu masuk"
                >
                  <option value="all">Semua Waktu</option>
                  <option value="today">24 Jam Terakhir</option>
                  <option value="7d">7 Hari Terakhir</option>
                  <option value="30d">30 Hari Terakhir</option>
                </select>
              </div>

              {/* Sorting Dropdown */}
              <div className="relative md:col-span-3 flex items-center gap-2">
                <div className="relative flex-1">
                  <ArrowUpDown size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-500 pointer-events-none" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/40 text-xs font-bold text-blue-800 dark:text-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                    title="Urutkan daftar antrean draft"
                  >
                    <option value="newest">Urutkan: Terbaru Dulu</option>
                    <option value="oldest">Urutkan: Terlama Dulu</option>
                    <option value="id_desc">Urutkan: ID Terbesar</option>
                    <option value="id_asc">Urutkan: ID Terkecil</option>
                    <option value="summary_asc">Urutkan: Ringkasan A–Z</option>
                  </select>
                </div>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer shrink-0"
                    title="Reset semua filter & urutan"
                  >
                    <RotateCcw size={12} />
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              Menampilkan {filteredAndSortedDrafts.length} dari {drafts.length} Draft Menunggu Tindak Lanjut CS
            </span>
          </div>

          {filteredAndSortedDrafts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Tidak ada draft yang cocok dengan filter Anda
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Coba ubah kata kunci pencarian, status, atau rentang waktu.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                <RotateCcw size={13} />
                Reset Filter
              </button>
            </div>
          ) : (
            <DraftQueueList drafts={filteredAndSortedDrafts} />
          )}

          <QueuePagination
            offset={offset}
            count={drafts.length}
            loading={loading}
            onPage={loadDrafts}
          />
        </div>
      )}
    </div>
  )
}
