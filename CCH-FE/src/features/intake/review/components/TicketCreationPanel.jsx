import { AlertCircle, CheckCircle2, Loader2, ShieldCheck, Ticket, Sparkles } from 'lucide-react'

const CORRECTIONS = [
  ['Kantor Tujuan Investigasi', 'Kantor_Tujuan', 'Contoh: 50000'],
  ['Kantor Asal Kiriman', 'Kantor_Asal_Kiriman', 'Contoh: 40005CC'],
  ['Kantor Tujuan Kiriman', 'Kantor_Tujuan_Kiriman', 'Contoh: 50000'],
]

export function TicketCreationPanel({
  draft,
  selected,
  corrections,
  onCorrectionsChange,
  identityVerified,
  onIdentityVerifiedChange,
  creating,
  createError,
  onCreate,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-5 transition-colors">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-950/70 text-orange-600 dark:text-orange-400 flex items-center justify-center">
            <Ticket size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Verifikasi & Penerbitan Tiket
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Koreksi rute kantor (opsional) dan terbitkan nomor tiket pengaduan CCH resmi
            </p>
          </div>
        </div>
      </div>

      {/* Rute Koreksi Kantor */}
      <div className="space-y-3">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
          Penyesuaian Kode Kantor Pos (Opsional):
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {CORRECTIONS.map(([label, key, placeholder]) => (
            <div key={key} className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {label}
              </label>
              <input
                type="text"
                maxLength={7}
                value={corrections[key]}
                onChange={(e) => onCorrectionsChange({ ...corrections, [key]: e.target.value.toUpperCase() })}
                placeholder={draft.payload?.[key] || placeholder}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Attestation Alert */}
      <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/80 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2.5">
        <ShieldCheck size={16} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <span className="leading-relaxed">
          Tindakan ini akan mengonversi draft intake menjadi tiket resmi <strong>cchentri (Status 101 Entri)</strong> yang langsung dipantau oleh SLA Pos Indonesia 24/7.
        </span>
      </div>

      {/* Checkbox Persetujuan Staf */}
      <label
        className={`flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer ${
          identityVerified
            ? 'border-blue-400 bg-blue-50/60 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 ring-1 ring-blue-500/20'
            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300'
        }`}
      >
        <input
          type="checkbox"
          checked={identityVerified}
          onChange={onIdentityVerifiedChange}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
        />
        <div className="text-xs space-y-0.5 select-none">
          <p className="font-bold text-slate-900 dark:text-white">
            Konfirmasi Verifikasi Identitas Pelanggan
          </p>
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
            Saya menyatakan telah memverifikasi kesesuaian data pengadu dengan profil pelanggan yang dipilih.
          </p>
        </div>
      </label>

      {createError && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2 border border-rose-200 dark:border-rose-900/60">
          <AlertCircle size={15} className="shrink-0" />
          <span>{createError}</span>
        </div>
      )}

      {/* Button Action */}
      <div className="pt-2">
        <button
          type="button"
          disabled={!selected || !identityVerified || creating}
          onClick={onCreate}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold shadow-md shadow-blue-500/20 transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {creating ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Menerbitkan Tiket CCH...</span>
            </>
          ) : (
            <>
              <Ticket size={16} />
              <span>Terbitkan Menjadi Tiket CCH Resmi</span>
            </>
          )}
        </button>
        {!selected && (
          <p className="text-[11px] text-amber-600 dark:text-amber-400 text-center mt-2 font-medium">
            * Silakan pilih/tautkan 1 profil pelanggan di atas terlebih dahulu untuk mengaktifkan tombol.
          </p>
        )}
      </div>
    </section>
  )
}
