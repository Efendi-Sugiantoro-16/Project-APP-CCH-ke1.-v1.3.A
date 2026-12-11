import { useContext, useEffect, useState } from 'react'
import {
  Activity,
  AlertCircle,
  Bot,
  CheckCircle2,
  Database,
  FlaskConical,
  Loader2,
  RefreshCw,
  RotateCcw,
  Save,
  Server,
  Settings,
  ShieldCheck,
  Sliders,
  Sparkles,
  Wrench,
} from 'lucide-react'
import { AuthContext } from '../../auth/auth-context.js'
import { PageHeader } from '../../../shared/ui/PageHeader.jsx'
import { Card, CardHeader } from '../../../shared/ui/Card.jsx'
import { useFeatureFlags } from '../../../shared/settings/featureFlags.jsx'
import { appSettingsApi } from '../api/appSettingsApi.js'

const PRESET_CARDS = [
  {
    key: 'development',
    title: 'Development (Lokal / Demo)',
    badge: 'DEV',
    badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300',
    ringClass: 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/40 dark:bg-blue-950/25',
    desc: 'Menampilkan seluruh tombol uji & simulasi cepat (Uji WA Baileys, Apify X, Simulasi Intake) untuk demo dan pengembangan.',
  },
  {
    key: 'staging',
    title: 'Staging (UAT / Pra-Rilis)',
    badge: 'STAGING',
    badgeClass: 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
    ringClass: 'border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/40 dark:bg-amber-950/25',
    desc: 'Menyembunyikan tombol uji WA & simulasi form, tetap mengaktifkan scraping Apify X dan aturan operasional penuh.',
  },
  {
    key: 'production',
    title: 'Production (Live Pos Indonesia)',
    badge: 'PROD',
    badgeClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
    ringClass: 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/40 dark:bg-emerald-950/25',
    desc: 'Tampilan bersih 100% operasional: seluruh tombol uji, simulator cepat, dan badge dev disembunyikan tanpa ubah kode.',
  },
]

const DEMO_TOGGLES = [
  {
    key: 'showWaTestButton',
    label: 'Tombol "💬 Uji WA Bot 2-Arah (Baileys)"',
    desc: 'Tampilkan tombol uji cepat WhatsApp 2-arah pada halaman Monitoring Medsos & TG.',
  },
  {
    key: 'showApifyScrapeButton',
    label: 'Tombol "𝕏 Tarik Scraping X (Apify 1-Arah)"',
    desc: 'Tampilkan tombol penarikan data scraping X/Twitter 1-arah pada header Monitoring Medsos & TG.',
  },
  {
    key: 'showQuickDemoPresets',
    label: 'Tombol "⚡ Isi Contoh Simulasi Cepat"',
    desc: 'Tampilkan tombol pengisian data contoh otomatis di Portal Intake Publik (/intake) & Wizard Pengaduan Staf.',
  },
  {
    key: 'showWhatsNewBadge',
    label: 'Badge "v2.0 Baru" (Release Notes) di Topbar',
    desc: 'Tampilkan tombol pintas modal catatan rilis CCH v2.0 pada bilah atas Workspace.',
  },
]

const OPERATIONAL_TOGGLES = [
  {
    key: 'enableWorkspaceAiModal',
    label: 'Modal Floating AI di Dashboard Staf (Note #4)',
    desc: 'Default NONAKTIF sesuai arahan Pembimbing PT Pos Indonesia. Dapat diaktifkan kembali 1 klik kapan saja.',
  },
  {
    key: 'requireResiCheck',
    label: 'Wajib "Cek No. Resi" Sebelum Lanjutkan (Note #5)',
    desc: 'Mengunci tombol Lanjut di alur pembuatan tiket (/intake & Wizard Staf) hingga nomor resi diperiksa.',
  },
  {
    key: 'enforceFollowUpSequence',
    label: 'Tampilkan & Tegakkan Sequence Follow-Up (Note #6)',
    desc: 'Mengaktifkan alur berurutan dinamis Seq #1 → #N mengikuti Master Status Follow-Up (cchfust) pada panel Follow-Up detail tiket (juga dijaga di Core Backend).',
  },
  {
    key: 'showPublicPdpNotice',
    label: 'Redaksi Resmi UU PDP (UU No. 27/2022) di Portal Publik (Note #1)',
    desc: 'Menampilkan pemberitahuan & persetujuan Pelindungan Data Pribadi pada formulir pengaduan publik.',
  },
]

function ToggleRow({ label, desc, checked, onChange }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5 first:pt-1 last:pb-1">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
          checked ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}

function toDatetimeLocal(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function SystemSettingsPage() {
  const { token } = useContext(AuthContext)
  const { flags, setFlag, applyPreset, resetFlags } = useFeatureFlags()

  const [activeTab, setActiveTab] = useState('flags') // 'flags' | 'core' | 'telemetry'
  const [banner, setBanner] = useState('')

  // Core cch_settings state (live from /api/v1/app-settings)
  const [coreLoading, setCoreLoading] = useState(false)
  const [coreError, setCoreError] = useState('')
  const [coreRow, setCoreRow] = useState(null)
  const [coreForm, setCoreForm] = useState({
    show_announcement: false,
    use_announcement_table: false,
    maintenance_mode: false,
    maintenance_finish_datetime: '',
    auto_normal_after_maintenance: true,
  })
  const [savingCore, setSavingCore] = useState(false)

  // Quad-engine live telemetry state
  const [telemetry, setTelemetry] = useState(null)
  const [loadingTelemetry, setLoadingTelemetry] = useState(false)

  const showSavedBanner = (msg) => {
    setBanner(msg)
    setTimeout(() => setBanner(''), 3000)
  }

  const loadCoreSettings = async () => {
    if (!token) return
    try {
      setCoreLoading(true)
      setCoreError('')
      const rows = await appSettingsApi.list(token)
      const list = Array.isArray(rows) ? rows : Array.isArray(rows?.data) ? rows.data : []
      const target = list.find((r) => r.is_default_option) || list[0] || null
      setCoreRow(target)
      if (target) {
        setCoreForm({
          show_announcement: Boolean(target.show_announcement),
          use_announcement_table: Boolean(target.use_announcement_table),
          maintenance_mode: Boolean(target.maintenance_mode),
          maintenance_finish_datetime: toDatetimeLocal(target.maintenance_finish_datetime),
          auto_normal_after_maintenance: Boolean(target.auto_normal_after_maintenance),
        })
      }
    } catch (err) {
      setCoreError(err.message || 'Gagal memuat tabel cch_settings dari backend.')
    } finally {
      setCoreLoading(false)
    }
  }

  const loadTelemetry = async () => {
    setLoadingTelemetry(true)
    const result = await appSettingsApi.getSystemTelemetry()
    setTelemetry(result)
    setLoadingTelemetry(false)
  }

  useEffect(() => {
    if (activeTab === 'core' && !coreRow && !coreLoading) {
      loadCoreSettings()
    }
    if (activeTab === 'telemetry' && !telemetry && !loadingTelemetry) {
      loadTelemetry()
    }
  }, [activeTab])

  const handleSaveCoreSettings = async (e) => {
    e.preventDefault()
    if (!coreRow) return
    try {
      setSavingCore(true)
      setCoreError('')
      const payload = {
        show_announcement: coreForm.show_announcement,
        use_announcement_table: coreForm.use_announcement_table,
        maintenance_mode: coreForm.maintenance_mode,
        maintenance_finish_datetime: coreForm.maintenance_finish_datetime
          ? new Date(coreForm.maintenance_finish_datetime).toISOString()
          : null,
        auto_normal_after_maintenance: coreForm.auto_normal_after_maintenance,
      }
      const updated = await appSettingsApi.update(token, coreRow.option_id, payload)
      setCoreRow(updated)
      showSavedBanner('Pengaturan Core Aplikasi (cch_settings) berhasil disimpan ke database!')
    } catch (err) {
      setCoreError(err.message || 'Gagal menyimpan pengaturan core.')
    } finally {
      setSavingCore(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administrator · Pusat Kendali Sistem"
        title="Pengaturan Sistem & Feature Flags"
        subtitle="Atur mode lingkungan (Development / Staging / Production), saklar tombol uji, pengaturan core cch_settings, dan kesehatan Quad-Engine tanpa perlu mengubah kode."
        actions={
          <span className="inline-flex items-center gap-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 px-3 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-300 uppercase">
            <Sliders size={14} />
            Mode Aktif: {flags.environmentMode}
          </span>
        }
      />

      {banner && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs font-semibold text-emerald-800 dark:text-emerald-200 shadow-xs">
          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          <span>{banner}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'flags', label: 'Mode & Saklar Fitur (Feature Flags)', icon: Sliders },
          { id: 'core', label: 'Pengaturan Core (cch_settings)', icon: Wrench },
          { id: 'telemetry', label: 'Status Quad-Engine & Database', icon: Activity },
        ].map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                active
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* TAB 1: Feature Flags & Environment Presets */}
      {activeTab === 'flags' && (
        <div className="space-y-6">
          {/* Preset Environment Cards */}
          <Card>
            <CardHeader
              title="Preset Lingkungan 1-Klik (Anti Bongkar Kode)"
              subtitle="Pilih profil lingkungan yang sesuai. Semua saklar uji & simulasi akan otomatis menyesuaikan secara instan."
              actions={
                <button
                  type="button"
                  onClick={() => {
                    resetFlags()
                    showSavedBanner('Seluruh saklar fitur dikembalikan ke pengaturan awal (Development).')
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer"
                >
                  <RotateCcw size={13} />
                  Reset Default
                </button>
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5">
              {PRESET_CARDS.map((card) => {
                const isSelected = flags.environmentMode === card.key
                return (
                  <button
                    key={card.key}
                    type="button"
                    onClick={() => {
                      applyPreset(card.key)
                      showSavedBanner(`Profil lingkungan diubah ke ${card.title}! Perubahan langsung aktif di seluruh halaman.`)
                    }}
                    className={`text-left rounded-2xl border p-4 transition cursor-pointer space-y-2 ${
                      isSelected
                        ? card.ringClass
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-lg px-2 py-0.5 text-[10px] font-extrabold ${card.badgeClass}`}>
                        {card.badge}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400">
                          <CheckCircle2 size={14} /> Aktif
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{card.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{card.desc}</p>
                  </button>
                )
              })}
            </div>
          </Card>

          {/* Individual Toggles */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader
                title="Tombol Pengujian & Simulator Demo"
                subtitle="Sembunyikan tombol uji secara individual saat beralih ke Staging / Production."
                actions={<FlaskConical size={18} className="text-orange-500" />}
              />
              <div className="p-5 divide-y divide-slate-100 dark:divide-slate-800">
                {DEMO_TOGGLES.map((item) => (
                  <ToggleRow
                    key={item.key}
                    label={item.label}
                    desc={item.desc}
                    checked={Boolean(flags[item.key])}
                    onChange={(val) => {
                      setFlag(item.key, val)
                      showSavedBanner(`${item.label} sekarang ${val ? 'DITAMPILKAN' : 'DISEMBUNYIKAN'}.`)
                    }}
                  />
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Asisten AI & Kepatuhan Operasional"
                subtitle="Saklar aturan bisnis utama sesuai arahan Pembimbing PT Pos Indonesia."
                actions={<ShieldCheck size={18} className="text-blue-600" />}
              />
              <div className="p-5 divide-y divide-slate-100 dark:divide-slate-800">
                {OPERATIONAL_TOGGLES.map((item) => (
                  <ToggleRow
                    key={item.key}
                    label={item.label}
                    desc={item.desc}
                    checked={Boolean(flags[item.key])}
                    onChange={(val) => {
                      setFlag(item.key, val)
                      showSavedBanner(`${item.label} sekarang ${val ? 'AKTIF' : 'NONAKTIF'}.`)
                    }}
                  />
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: Live Core cch_settings */}
      {activeTab === 'core' && (
        <Card>
          <CardHeader
            title="Pengaturan Core Database (cch_settings)"
            subtitle="Terhubung langsung ke API /api/v1/app-settings pada CCH-BE untuk mengatur pengumuman dan mode pemeliharaan."
            actions={
              <button
                type="button"
                onClick={loadCoreSettings}
                disabled={coreLoading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw size={13} className={coreLoading ? 'animate-spin' : ''} />
                Muat Ulang
              </button>
            }
          />
          <div className="p-5">
            {coreLoading ? (
              <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-500">
                <Loader2 size={18} className="animate-spin text-blue-600" />
                Memuat pengaturan cch_settings…
              </div>
            ) : coreError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-900/50 p-4 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>{coreError}</span>
              </div>
            ) : !coreRow ? (
              <p className="text-xs text-slate-500 py-6 text-center">Belum ada baris pengaturan pada tabel cch_settings.</p>
            ) : (
              <form onSubmit={handleSaveCoreSettings} className="space-y-4 max-w-2xl">
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  <ToggleRow
                    label="Tampilkan Pengumuman (Show Announcement)"
                    desc="Mengaktifkan banner pengumuman operasional di halaman Dashboard staf."
                    checked={coreForm.show_announcement}
                    onChange={(v) => setCoreForm((p) => ({ ...p, show_announcement: v }))}
                  />
                  <ToggleRow
                    label="Gunakan Tabel Pengumuman (cch_announcement)"
                    desc="Memuat pengumuman dinamis dari tabel database cch_announcement."
                    checked={coreForm.use_announcement_table}
                    onChange={(v) => setCoreForm((p) => ({ ...p, use_announcement_table: v }))}
                  />
                  <ToggleRow
                    label="Mode Pemeliharaan Sistem (Maintenance Mode)"
                    desc="Menandai sistem sedang dalam jadwal perawatan/migrasi database."
                    checked={coreForm.maintenance_mode}
                    onChange={(v) => setCoreForm((p) => ({ ...p, maintenance_mode: v }))}
                  />
                  <ToggleRow
                    label="Otomatis Normal Setelah Jadwal Maintenance Selesai"
                    desc="Sistem otomatis kembali normal saat waktu selesai maintenance terlewati."
                    checked={coreForm.auto_normal_after_maintenance}
                    onChange={(v) => setCoreForm((p) => ({ ...p, auto_normal_after_maintenance: v }))}
                  />
                </div>

                {coreForm.maintenance_mode && (
                  <div className="space-y-1.5 pt-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Jadwal Selesai Pemeliharaan (Wajib saat Maintenance Mode Aktif)
                    </label>
                    <input
                      type="datetime-local"
                      value={coreForm.maintenance_finish_datetime}
                      onChange={(e) => setCoreForm((p) => ({ ...p, maintenance_finish_datetime: e.target.value }))}
                      required={coreForm.maintenance_mode}
                      className="w-full max-w-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                )}

                <div className="pt-3 flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={savingCore}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition disabled:opacity-50 cursor-pointer"
                  >
                    {savingCore ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    {savingCore ? 'Menyimpan…' : 'Simpan ke Database (cch_settings)'}
                  </button>
                  <span className="text-[11px] font-mono text-slate-400">Option ID: #{coreRow.option_id}</span>
                </div>
              </form>
            )}
          </div>
        </Card>
      )}

      {/* TAB 3: Quad-Engine Live Telemetry & DB Readiness */}
      {activeTab === 'telemetry' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pemantauan langsung kesehatan 4 layanan utama CCH v2.0 Enterprise dan kesiapan migrasi basis data.
            </p>
            <button
              type="button"
              onClick={loadTelemetry}
              disabled={loadingTelemetry}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition cursor-pointer"
            >
              <RefreshCw size={13} className={loadingTelemetry ? 'animate-spin' : ''} />
              Periksa Ulang
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                title: 'CCH-BE (Go Fiber v3 :8081)',
                ok: Boolean(telemetry?.beHealth?.ok),
                detail: telemetry?.beHealth?.ok
                  ? `${telemetry.beHealth.data?.data?.total_complaints ?? '—'} tiket • ${telemetry.beHealth.data?.data?.active_offices ?? '—'} kantor aktif`
                  : 'Tidak terjangkau',
                icon: Server,
              },
              {
                title: 'CCH-AI-ENGINE (FastAPI :8000)',
                ok: Boolean(telemetry?.aiHealth?.ok),
                detail: telemetry?.aiHealth?.ok ? '3-Tier AI Failover & Social Listener Online' : 'Tidak terjangkau',
                icon: Sparkles,
              },
              {
                title: 'CCH-WA-BRIDGE (Baileys :8085)',
                ok: Boolean(telemetry?.waStatus?.data?.bridge?.reachable),
                detail: telemetry?.waStatus?.data?.bridge?.reachable
                  ? `Status: ${telemetry.waStatus.data.bridge.connection_state} (QR: ${telemetry.waStatus.data.bridge.qr_available ? 'Siap Scan' : 'Terhubung/Idle'})`
                  : 'Offline — jalankan npm start di CCH-WA-BRIDGE',
                icon: Bot,
              },
              {
                title: 'Apify X/Twitter 1-Way Scraper',
                ok: Boolean(telemetry?.apifyStatus?.ok),
                detail: telemetry?.apifyStatus?.ok
                  ? `Mode: ${telemetry.apifyStatus.data?.active_mode} • Sumber #5 Twitter`
                  : 'Tidak terjangkau',
                icon: Settings,
              },
              {
                title: 'Realtime Dual-Channel Webhook',
                ok: Boolean(telemetry?.webhookHealth?.ok),
                detail: telemetry?.webhookHealth?.ok
                  ? 'HMAC-SHA256 Aktif (Telegram & WhatsApp <1 detik)'
                  : 'Tidak terjangkau',
                icon: Activity,
              },
              {
                title: 'Database Engine & Migrasi',
                ok: true,
                detail: 'Aktif: MariaDB 3306 (cch) • Roadmap: Siap Migrasi PostgreSQL',
                icon: Database,
              },
            ].map((svc) => {
              const Icon = svc.icon
              return (
                <div
                  key={svc.title}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                          svc.ok
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        <Icon size={16} />
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{svc.title}</h4>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        svc.ok
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {svc.ok ? 'ONLINE' : 'OFFLINE'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{svc.detail}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

