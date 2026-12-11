import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  FileQuestion,
  Home,
  MessageSquarePlus,
  Printer,
  Receipt,
} from 'lucide-react'
import { copyToClipboard } from '../../../../shared/utils/clipboard.js'
import { printTicketDocument } from '../../../complaints/utils/printTicket.js'

export default function IntakeResultPage() {
  const location = useLocation()
  const result = location.state?.result
  const conversationId = location.state?.conversationId
  const payload = location.state?.payload
  const [copied, setCopied] = useState(false)

  if (!result) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
          <FileQuestion size={32} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Belum Ada Data Pengajuan
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Silakan mengisi formulir pelaporan keluhan terlebih dahulu untuk melihat tanda terima di halaman ini.
          </p>
        </div>
        <Link
          to="/intake"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
        >
          <MessageSquarePlus size={16} />
          Buka Formulir Pengaduan
        </Link>
      </div>
    )
  }

  const isCreated = result.status === 'created'
  const ticketCode =
    result.ticket_id || (conversationId ? `CCH-${conversationId.slice(0, 12).toUpperCase()}` : 'CCH-INTAKE-TERDAFTAR')

  async function copyTicket() {
    const ok = await copyToClipboard(ticketCode)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  function buildPrintableDetail() {
    return {
      id: ticketCode,
      shipment_number: payload?.Nomor_Kiriman || result?.shipment_number || '—',
      customer_name: payload?.Nama_Pelanggan || 'Pelanggan Pos Indonesia',
      customer_phone: payload?.Nomor_HP_Pelanggan || '—',
      customer_email: payload?.Email_Pelanggan || '—',
      customer_address: payload?.Alamat_Pelanggan || '—',
      origin_office_code: payload?.Kantor_Asal_Kiriman || 'WEB-INTAKE',
      destination_office_code: payload?.Kantor_Tujuan_Kiriman || '—',
      complaint_source_code: 11,
      complaint_source_name: 'Portal Pengaduan Publik (Web CCH)',
      complaint_type_code: payload?.Jenis_Pengaduan || '',
      shipping_service_name: payload?.Jenis_Kiriman || 'Layanan Pos Indonesia',
      status_code: isCreated ? '101' : 'DRAFT',
      status_description: isCreated ? 'ENTRI (Terdaftar Resmi)' : 'MENUNGGU VERIFIKASI CS',
      created_at: new Date().toISOString(),
      summary: payload?.Pokok_Pengaduan || payload?.Uraian_Pengaduan?.slice(0, 120) || 'Pengaduan Pelanggan',
      description: payload?.Uraian_Pengaduan || 'Pengaduan diajukan melalui Portal Publik CCH.',
      created_by: 'Portal Mandiri Publik (Self-Service)',
    }
  }

  function handlePrint(format = 'customer_receipt') {
    printTicketDocument(buildPrintableDetail(), [], { format, autoPrint: false })
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 print:m-0 print:max-w-none">
      {/* Official Receipt Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-10 transition-colors relative overflow-hidden">
        {/* Decorative Top Pos Banner */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 via-blue-600 to-emerald-500" />

        {/* Top Header */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800/80 gap-4">
          <div className="flex items-center gap-3">
            <span className="p-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs">
              <img src="/posind_logo_navy.png" alt="POS IND" className="h-6 w-auto dark:hidden" />
              <img src="/posind_logo_white.png" alt="POS IND" className="h-6 w-auto hidden dark:block" />
            </span>
            <div>
              <p className="font-extrabold text-sm text-slate-900 dark:text-white leading-tight">
                PT POS INDONESIA (PERSERO)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Tanda Terima Pengaduan Pelanggan Digital (e-Receipt CCH)
              </p>
            </div>
          </div>

          <span className="text-[11px] font-mono font-medium px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
          </span>
        </div>

        {/* Main Status Callout */}
        <div className="py-8 text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-xs">
            <CheckCircle2 size={36} />
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {isCreated ? 'Tiket Aduan Berhasil Diterbitkan!' : 'Laporan Pengaduan Berhasil Diterima!'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {isCreated
                ? 'Pengaduan Anda telah terdaftar resmi di sistem CCH Pos Indonesia dan dalam penanganan petugas.'
                : 'Laporan Anda telah berhasil masuk ke antrean investigasi Customer Service Pos Indonesia.'}
            </p>
          </div>

          {/* Ticket ID Box */}
          <div className="pt-3">
            <div className="inline-flex flex-col sm:flex-row items-center gap-3 p-3 sm:px-5 sm:py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-2xs">
              <div className="text-center sm:text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Nomor Tiket / Referensi Aduan
                </span>
                <span className="font-mono text-lg sm:text-xl font-black text-blue-600 dark:text-blue-400 tracking-wider">
                  {ticketCode}
                </span>
              </div>

              <button
                type="button"
                onClick={copyTicket}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 hover:bg-blue-50 dark:hover:bg-blue-950 text-slate-700 dark:text-slate-200 transition-colors shadow-2xs"
              >
                {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                {copied ? 'Tersalin!' : 'Salin Nomor'}
              </button>
            </div>
          </div>
        </div>

        {/* Detailed Breakdown */}
        {payload ? (
          <div className="bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 space-y-3 text-xs mb-6">
            <div className="grid grid-cols-2 gap-3 pb-2.5 border-b border-slate-200/60 dark:border-slate-700/60">
              <div>
                <span className="text-slate-400 block mb-0.5">Nama Pelapor:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{payload.Nama_Pelanggan}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Nomor Kiriman / Resi:</span>
                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{payload.Nomor_Kiriman}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pb-2.5 border-b border-slate-200/60 dark:border-slate-700/60">
              <div>
                <span className="text-slate-400 block mb-0.5">Kontak Pelapor:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{payload.Nomor_HP_Pelanggan}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Rute Investigasi:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {payload.Kantor_Asal_Kiriman} ➔ {payload.Kantor_Tujuan_Kiriman}
                </span>
              </div>
            </div>

            <div>
              <span className="text-slate-400 block mb-0.5">Pokok Keluhan:</span>
              <p className="text-slate-700 dark:text-slate-300 font-medium">
                {payload.Uraian_Pengaduan}
              </p>
            </div>
          </div>
        ) : null}

        {/* Target SLA & Assistance */}
        <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/40 text-blue-900 dark:text-blue-200 text-xs flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <Clock3 size={18} className="text-blue-600 dark:text-blue-400 shrink-0" />
            <div>
              <p className="font-bold">Standar Waktu Penyelesaian (SLA Pos Indonesia)</p>
              <p className="text-[11px] opacity-80">
                Penyelesaian pengaduan ditargetkan maksimal 24 - 48 jam kerja sejak laporan ini diterbitkan.
              </p>
            </div>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-600 text-white shrink-0">
            24 - 48 Jam
          </span>
        </div>

        {/* Action Buttons (Hidden on Print) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-slate-100 dark:border-slate-800/80 print:hidden">
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
            >
              <Home size={14} />
              Kembali ke Beranda
            </Link>

            <Link
              to="/intake"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"
            >
              <MessageSquarePlus size={14} />
              Laporkan Keluhan Lain
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handlePrint('thermal_80mm')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              title="Cetak dalam format Struk Thermal 80mm"
            >
              <Receipt size={14} />
              Struk 80mm
            </button>
            <button
              type="button"
              onClick={() => handlePrint('customer_receipt')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-colors shadow-xs cursor-pointer"
              title="Cetak / Simpan Tanda Terima Resmi PT Pos Indonesia (Tersedia pilihan A4 / Bukti Pelanggan / Struk 80mm)"
            >
              <Printer size={14} />
              Cetak / Simpan Bukti Resmi
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
