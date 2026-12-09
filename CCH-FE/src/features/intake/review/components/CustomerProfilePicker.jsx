import { useState, useEffect } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Search,
  UserRound,
  UserRoundSearch,
  UserPlus,
  Sparkles,
} from 'lucide-react'
import { reviewApi } from '../api/reviewApi.js'
import { apiRequest } from '../../../../shared/api/apiRequest.js'

export function CustomerProfilePicker({ token, selected, onSelect, initialQuery = '', draftPayload = null }) {
  const [query, setQuery] = useState(initialQuery)
  const [customers, setCustomers] = useState([])
  const [searching, setSearching] = useState(false)
  const [registering, setRegistering] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    if (initialQuery && !query) {
      setQuery(initialQuery)
    }
  }, [initialQuery])

  async function handleSearch(event) {
    if (event) event.preventDefault()
    const trimmed = query.trim()
    if (trimmed.length < 3) {
      setSearchError('Ketik minimal 3 karakter (Nama, No HP, atau Email) untuk mencari profil.')
      setCustomers([])
      setSearched(false)
      return
    }
    setSearching(true)
    setSearchError('')
    onSelect(null)
    try {
      const response = await reviewApi.searchCustomers(token, trimmed)
      setCustomers(response?.data || [])
      setSearched(true)
    } catch (error) {
      setSearchError(error.message || 'Pencarian profil pelanggan gagal.')
      setCustomers([])
      setSearched(false)
    } finally {
      setSearching(false)
    }
  }

  async function handleRegisterNewCustomer() {
    const rawName = draftPayload?.Nama_Pelanggan || query
    if (!rawName || rawName.trim().length === 0) return
    setRegistering(true)
    setSearchError('')
    try {
      const payloadName = rawName.trim().toUpperCase()
      const payloadEmail =
        draftPayload?.Email_Pelanggan?.trim() ||
        `${payloadName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'pengadu'}@pelanggan.posindonesia.co.id`
      const payloadPhone = draftPayload?.Nomor_HP_Pelanggan?.trim() || '-'
      const payloadAddress = draftPayload?.Alamat_Pelanggan?.trim()?.toUpperCase() || 'ALAMAT DOMISILI TIDAK DISEBUTKAN'

      const response = await apiRequest('/api/v1/customers', {
        method: 'POST',
        token,
        body: {
          full_name: payloadName,
          email: payloadEmail,
          phone: payloadPhone,
          address: payloadAddress,
        },
      })
      const created = response?.data
      if (created?.id) {
        const candidate = {
          id: created.id,
          name: created.full_name || payloadName,
          email: created.email || payloadEmail,
          phone: created.phone || payloadPhone,
          address: created.address || payloadAddress,
        }
        setCustomers([candidate])
        onSelect(candidate)
        setSearched(true)
      }
    } catch (error) {
      setSearchError(error.message || 'Gagal mendaftarkan profil pelanggan baru.')
    } finally {
      setRegistering(false)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-4 transition-colors">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <UserRoundSearch size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Pencocokan Profil Pelanggan (cchentricus)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pilih profil pelanggan terdaftar untuk dihubungkan ke tiket CCH ini
            </p>
          </div>
        </div>
        <span
          className={`text-xs font-bold px-2 py-0.5 rounded-md ${
            selected
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
          }`}
        >
          {selected ? '1 Profil Terpilih' : 'Belum Ditautkan'}
        </span>
      </div>

      {/* Search Input Box */}
      <form onSubmit={handleSearch} className="space-y-2">
        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
          Cari Data Pelanggan Terdaftar
        </label>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              size={15}
              className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari berdasarkan nama lengkap, nomor HP, atau ID..."
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {searching ? <Loader2 size={14} className="animate-spin" /> : 'Cari'}
          </button>
        </div>
      </form>

      {searchError && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2 border border-rose-200 dark:border-rose-900/60">
          <AlertCircle size={15} className="shrink-0" />
          <span>{searchError}</span>
        </div>
      )}

      {/* Candidate List */}
      {customers.length > 0 && (
        <div className="space-y-2 pt-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Ditemukan {customers.length} Hasil Pencarian (Klik untuk memilih):
          </span>
          <div className="max-h-56 overflow-y-auto space-y-1.5 divide-y divide-slate-100 dark:divide-slate-800">
            {customers.map((c) => {
              const isPicked = selected?.id === c.id
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelect(c)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                    isPicked
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 ring-1 ring-blue-500/30'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-300'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900 dark:text-white">
                        {c.name}
                      </span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        #{c.id}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      📞 {c.phone || '-'} {c.email ? `· ✉️ ${c.email}` : ''}
                    </div>
                    {c.address && (
                      <p className="text-[10px] text-slate-400 line-clamp-1 truncate">
                        📍 {c.address}
                      </p>
                    )}
                  </div>
                  {isPicked && (
                    <CheckCircle2 size={16} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {searched && customers.length === 0 && !searching && (
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-center space-y-3 border border-slate-200 dark:border-slate-700">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tidak ditemukan profil yang cocok dengan kata kunci &quot;{query}&quot;.
          </p>
          <div className="pt-1 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={handleRegisterNewCustomer}
              disabled={registering}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
            >
              {registering ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <UserPlus size={14} />
              )}
              <span>Daftarkan &quot;{draftPayload?.Nama_Pelanggan || query}&quot; sebagai Pelanggan Baru</span>
            </button>
            <p className="text-[11px] text-slate-400">
              Otomatis mendaftarkan data pengadu ke database cchentricus agar tiket resmi dapat segera diterbitkan
            </p>
          </div>
        </div>
      )}

      {selected && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              Profil Terpilih: <strong>{selected.name}</strong> (ID #{selected.id} · {selected.phone})
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 underline hover:text-emerald-900 cursor-pointer"
          >
            Ganti
          </button>
        </div>
      )}
    </section>
  )
}
