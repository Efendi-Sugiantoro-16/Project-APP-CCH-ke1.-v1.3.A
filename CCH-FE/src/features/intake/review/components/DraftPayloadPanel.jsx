import { FileText, Hash, MapPin, Package, Phone, Truck, User, Mail, AlignLeft } from 'lucide-react'
import {
  getComplaintTypeLabel,
  getOfficeLabel,
  getShippingServiceLabel,
} from '../../submission/constants/masters.js'

export function DraftPayloadPanel({ draft }) {
  const payload = draft.payload || {}

  const serviceLabel = getShippingServiceLabel(payload.Jenis_Kiriman)
  const typeLabel = getComplaintTypeLabel(payload.Jenis_Pengaduan)
  const originLabel = getOfficeLabel(payload.Kantor_Asal_Kiriman)
  const targetLabel = getOfficeLabel(payload.Kantor_Tujuan_Kiriman)

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-5 transition-colors">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <FileText size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Data Pengajuan Pelanggan
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Informasi yang diisi oleh pelapor pada halaman publik
            </p>
          </div>
        </div>
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          Draft #{draft.id}
        </span>
      </div>

      {/* Identitas Pelapor Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs">
        <div>
          <span className="text-slate-400 block mb-0.5 font-medium">Nama Pelanggan</span>
          <span className="font-bold text-slate-900 dark:text-white text-sm">
            {payload.Nama_Pelanggan || '—'}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block mb-0.5 font-medium">Nomor Telepon / WA</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {payload.Nomor_HP_Pelanggan || '—'}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block mb-0.5 font-medium">Email Pelanggan</span>
          <span className="text-slate-700 dark:text-slate-300">
            {payload.Email_Pelanggan || '—'}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block mb-0.5 font-medium">Alamat Domisili</span>
          <span className="text-slate-700 dark:text-slate-300">
            {payload.Alamat_Pelanggan || '—'}
          </span>
        </div>
      </div>

      {/* Detail Kiriman Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-3.5 rounded-xl border border-blue-100 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/30">
          <span className="text-slate-400 block mb-0.5 font-medium">Nomor Resi / Kiriman</span>
          <span className="font-mono font-bold text-blue-600 dark:text-blue-400 text-sm">
            {payload.Nomor_Kiriman || '—'}
          </span>
        </div>
        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <span className="text-slate-400 block mb-0.5 font-medium">Layanan Pengiriman</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {serviceLabel}
          </span>
        </div>
        <div className="sm:col-span-2 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <span className="text-slate-400 block mb-0.5 font-medium">Kategori Kendala / Keluhan</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {typeLabel}
          </span>
        </div>
        <div className="sm:col-span-2 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <span className="text-slate-400 block mb-0.5 font-medium">Rute Kantor Asal & Tujuan</span>
          <span className="font-medium text-slate-800 dark:text-slate-200">
            {originLabel} ➔ {targetLabel}
          </span>
        </div>
      </div>

      {/* Uraian Lengkap */}
      <div className="space-y-1.5">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
          <AlignLeft size={13} className="text-slate-400" />
          Uraian Kronologi Keluhan:
        </span>
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
          {payload.Uraian_Pengaduan || '—'}
        </div>
      </div>
    </section>
  )
}
