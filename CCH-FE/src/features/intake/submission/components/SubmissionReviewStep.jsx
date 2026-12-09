import { ArrowLeft, CheckCircle2, Loader2, Phone, Send, ShieldCheck, User } from 'lucide-react'
import {
  getComplaintTypeLabel,
  getOfficeLabel,
  getShippingServiceLabel,
} from '../constants/masters.js'

export function SubmissionReviewStep({
  payload,
  summary,
  onSummaryChange,
  consent,
  onConsentChange,
  token,
  submitting,
  submitError,
  onBack,
}) {
  const serviceLabel = getShippingServiceLabel(payload.Jenis_Kiriman)
  const typeLabel = getComplaintTypeLabel(payload.Jenis_Pengaduan)
  const originLabel = getOfficeLabel(payload.Kantor_Asal_Kiriman)
  const targetLabel = getOfficeLabel(payload.Kantor_Tujuan_Kiriman)

  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 sm:p-8 transition-colors">
      <div className="flex items-start gap-3.5 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800/80">
        <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <ShieldCheck size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Tahap 3: Konfirmasi & Kirim Pengaduan
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Periksa kembali seluruh data keluhan Anda sebelum dikirim. Tiket pengaduan resmi akan diterbitkan oleh sistem CCH Pos Indonesia.
          </p>
        </div>
      </div>

      {/* Summary Box */}
      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-200/80 dark:border-slate-700/80 mb-6 space-y-3.5 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-200/60 dark:border-slate-700/60">
          <div>
            <span className="text-xs text-slate-400 block mb-0.5">Nama Pelanggan</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">{payload.Nama_Pelanggan || '—'}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block mb-0.5">Kontak Pelapor</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {payload.Nomor_HP_Pelanggan || '—'} {payload.Email_Pelanggan ? `(${payload.Email_Pelanggan})` : ''}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-3 border-b border-slate-200/60 dark:border-slate-700/60">
          <div>
            <span className="text-xs text-slate-400 block mb-0.5">Nomor Resi / Kiriman</span>
            <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{payload.Nomor_Kiriman || '—'}</span>
          </div>
          <div className="sm:col-span-2">
            <span className="text-xs text-slate-400 block mb-0.5">Layanan Kiriman</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {serviceLabel}
            </span>
          </div>
        </div>

        <div className="pb-3 border-b border-slate-200/60 dark:border-slate-700/60">
          <span className="text-xs text-slate-400 block mb-0.5">Kategori Masalah</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
            {typeLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-200/60 dark:border-slate-700/60">
          <div>
            <span className="text-xs text-slate-400 block mb-0.5">Rute Pengiriman</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
              {originLabel} <br className="sm:hidden" />➔ {targetLabel}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block mb-0.5">Alamat Domisili</span>
            <span className="text-slate-700 dark:text-slate-300 text-xs line-clamp-2">{payload.Alamat_Pelanggan || '—'}</span>
          </div>
        </div>

        <div>
          <span className="text-xs text-slate-400 block mb-0.5">Uraian Kronologi Lengkap</span>
          <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200/60 dark:border-slate-800">
            {payload.Uraian_Pengaduan || '—'}
          </p>
        </div>
      </div>

      {/* Ringkasan Pokok Masalah */}
      <div className="space-y-1.5 mb-5">
        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
          <span>Ringkasan Pokok Aduan (Maks 100 Karakter) <span className="text-red-500">*</span></span>
          <span className="text-[11px] font-mono text-slate-400">{summary.length}/100</span>
        </label>
        <input
          type="text"
          maxLength={100}
          value={summary}
          onChange={onSummaryChange}
          placeholder="Contoh: Paket Pos Sameday terlambat sampai, status tertahan di Surabaya"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
          required
        />
      </div>

      {/* Pemberitahuan & Persetujuan UU PDP (Note #1 Pembimbing PT Pos Indonesia) */}
      <div className="rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/25 p-4 mb-4 text-xs text-slate-700 dark:text-slate-300 space-y-2">
        <div className="flex items-center gap-2 font-bold text-blue-900 dark:text-blue-200">
          <ShieldCheck size={16} className="text-blue-600 dark:text-blue-400 shrink-0" />
          <span>Pemberitahuan Pelindungan Data Pribadi (UU No. 27 Tahun 2022 — UU PDP)</span>
        </div>
        <p className="leading-relaxed">
          PT Pos Indonesia (Persero) berkomitmen melindungi kerahasiaan data pribadi Anda (nama, nomor telepon, alamat email, alamat domisili, dan informasi kiriman) sesuai ketentuan <strong>Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)</strong>.
        </p>
        <ul className="list-disc pl-5 space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
          <li><strong>Tujuan Pemrosesan:</strong> Data digunakan secara terbatas untuk verifikasi kepemilikan kiriman, investigasi operasional, koordinasi antar kantor pos, dan penyampaian status penyelesaian aduan.</li>
          <li><strong>Keamanan & Penyamaran (PII Masking):</strong> Data kontak pribadi tidak ditampilkan pada kanal pelacakan publik dan hanya dapat diakses oleh petugas resmi yang berwenang.</li>
          <li><strong>Hak Subjek Data:</strong> Anda berhak memperoleh informasi, memperbaiki kekeliruan data, atau mengajukan permohonan penghapusan/penghentian pemrosesan data sesuai peraturan perundang-undangan yang berlaku.</li>
        </ul>
      </div>

      {/* Consent Checkbox */}
      <label className={`flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer mb-6 ${
        consent
          ? 'border-blue-400 bg-blue-50/70 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 ring-1 ring-blue-500/20'
          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300'
      }`}>
        <input
          type="checkbox"
          checked={consent}
          onChange={onConsentChange}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
        />
        <div className="text-xs space-y-0.5 select-none">
          <p className="font-bold text-slate-800 dark:text-slate-200">
            Persetujuan Pemrosesan Data Pribadi (UU PDP) & Investigasi Resmi
          </p>
          <p className="opacity-90">
            Saya menyatakan bahwa data yang diisi adalah benar, telah membaca pemberitahuan Pelindungan Data Pribadi (UU PDP) di atas, dan memberikan persetujuan eksplisit kepada PT Pos Indonesia (Persero) untuk memproses data pribadi serta pengaduan ini demi penyelesaian kendala kiriman.
          </p>
        </div>
      </label>

      {/* Error alert */}
      {submitError ? (
        <div className="p-3.5 mb-5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 text-xs font-medium flex items-center gap-2">
          <span className="font-bold">Gagal Mengirim:</span>
          <span>{submitError}</span>
        </div>
      ) : null}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/80">
        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-50"
        >
          <ArrowLeft size={16} />
          Kembali
        </button>

        <button
          type="submit"
          disabled={submitting || !token || !consent || !summary.trim()}
          className="inline-flex items-center gap-2 px-7 py-2.5 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          {submitting ? 'Mengirim Aduan…' : 'Kirim Pengaduan Sekarang'}
        </button>
      </div>
    </section>
  )
}
