import { ArrowRight, Mail, MapPin, Phone, User, UserRound } from 'lucide-react'

export function CustomerDetailsStep({ payload, setField, onNext }) {
  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 sm:p-8 transition-colors">
      <div className="flex items-start gap-3.5 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800/80">
        <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <UserRound size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Tahap 1: Data Identitas Pelanggan
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Pastikan data diri dan nomor kontak Anda aktif untuk mempermudah CS Pos Indonesia memberikan pembaruan status keluhan.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
        {/* Nama Lengkap */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <User size={13} className="text-slate-400" />
            Nama Lengkap Pelanggan <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            maxLength={50}
            value={payload.Nama_Pelanggan}
            onChange={setField('Nama_Pelanggan')}
            placeholder="Contoh: Benny Ardiansyah"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            required
          />
        </div>

        {/* Nomor HP / WhatsApp */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Phone size={13} className="text-slate-400" />
            Nomor HP / WhatsApp Aktif <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            maxLength={100}
            value={payload.Nomor_HP_Pelanggan}
            onChange={setField('Nomor_HP_Pelanggan')}
            placeholder="Contoh: 081234567890"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            required
          />
        </div>

        {/* Email */}
        <div className="sm:col-span-2 space-y-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Mail size={13} className="text-slate-400" />
            Alamat Email (Opsional)
          </label>
          <input
            type="email"
            maxLength={100}
            value={payload.Email_Pelanggan}
            onChange={setField('Email_Pelanggan')}
            placeholder="Contoh: benny.ardiansyah@gmail.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>

        {/* Alamat Domisili */}
        <div className="sm:col-span-2 space-y-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <MapPin size={13} className="text-slate-400" />
            Alamat Lengkap Domisili <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={2}
            maxLength={5000}
            value={payload.Alamat_Pelanggan}
            onChange={setField('Alamat_Pelanggan')}
            placeholder="Contoh: Jl. Merdeka No. 45, RT 02/RW 04, Wonokromo, Surabaya"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            required
          />
        </div>

        {/* Uraian Kronologi Keluhan */}
        <div className="sm:col-span-2 space-y-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
            <span>Uraian Kronologi Keluhan <span className="text-red-500">*</span></span>
            <span className="text-[11px] font-normal text-slate-400">Jelaskan kronologi kejadian sejelas mungkin</span>
          </label>
          <textarea
            rows={4}
            maxLength={5000}
            value={payload.Uraian_Pengaduan}
            onChange={setField('Uraian_Pengaduan')}
            placeholder="Ceritakan detail kendala yang dialami, misalnya: 'Paket tender penting dikirim dari Bandung via Pos Sameday sejak kemarin, namun status resi masih tertahan di SPP Surabaya dan belum diantar ke penerima...'"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            required
          />
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800/80">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
        >
          Lanjut ke Detail Kiriman
          <ArrowRight size={16} />
        </button>
      </div>
    </section>
  )
}
