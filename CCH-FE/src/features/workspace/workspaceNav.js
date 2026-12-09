import {
  BarChart3,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  Database,
  FileSpreadsheet,
  Inbox,
  Layers,
  LayoutDashboard,
  PackageX,
  Send,
  Settings,
  Share2,
  Shield,
  Sparkles,
  Users,
} from 'lucide-react'

/**
 * Levels authorized to view the Administrator & Operational Management menu group:
 * -1: Administrator
 *  9: Admin UPT
 * 19: Admin Regional
 * 20: Kantor Pusat
 * 29: Admin Pusat
 * 30: Direksi
 * (Regular Call Center '3' and regular UPT '1'/'2' do not see this section)
 */
const ADMIN_MENU_LEVELS = new Set(['-1', '9', '19', '20', '29', '30'])

export function canAccessAdminMenu(userLevel) {
  if (!userLevel) return false
  const parts = String(userLevel)
    .split(',')
    .map((p) => p.trim())
  return parts.some((lvl) => ADMIN_MENU_LEVELS.has(lvl))
}

export function formatRoleLabel(userLevel, roleName = '') {
  if (roleName && roleName.trim()) return roleName.trim()
  const lvl = String(userLevel || '').trim()
  switch (lvl) {
    case '-1':
      return 'Administrator'
    case '1':
      return 'UPT Kantor Pos'
    case '2':
      return 'UPT & Bandara'
    case '3':
      return 'Call Center'
    case '9':
      return 'Admin UPT'
    case '10':
      return 'Regional'
    case '19':
      return 'Admin Regional'
    case '20':
      return 'Kantor Pusat'
    case '29':
      return 'Admin Pusat'
    case '30':
      return 'Direksi'
    default:
      return 'Staf CCH'
  }
}

/** Workspace navigation model. Grouped like the reference design. */
export const WORKSPACE_NAV = [
  {
    label: 'Monitoring',
    items: [
      { to: '/workspace', end: true, icon: LayoutDashboard, label: 'Dasbor' },
      { to: '/workspace/ai/social-monitoring', icon: Share2, label: 'Monitoring Medsos & TG' },
      { to: '/workspace/complaints/open', icon: Inbox, label: 'Tiket Terbuka' },
      { to: '/workspace/intake-review', icon: ClipboardList, label: 'Antrean Intake Publik' },
      { to: '/workspace/complaints/received-open', icon: Building2, label: 'Diterima' },
      { to: '/workspace/complaints/sent-open', icon: Send, label: 'Dikirim' },
      { to: '/workspace/complaints/completed', icon: CheckCircle2, label: 'Selesai' },
      { to: '/workspace/complaints/status-list', icon: Layers, label: 'Daftar Status SLA' },
      { to: '/workspace/follow-ups', icon: CalendarCheck, label: 'Follow Up' },
      { to: '/workspace/gagal-xray', icon: PackageX, label: 'Kiriman Gagal X-Ray' },
      { to: '/workspace/profile', icon: Users, label: 'Profil Saya' },
    ],
  },
  {
    label: 'Laporan & Rekap',
    items: [
      { to: '/workspace/reports/office-summary', icon: Building2, label: 'Rekap Per Kantor Pos' },
      { to: '/workspace/reports/received-unresponded', icon: FileSpreadsheet, label: 'Terima Belum Respon' },
      { to: '/workspace/reports/sent-unresponded', icon: FileSpreadsheet, label: 'Kirim Belum Respon' },
      { to: '/workspace/reports/breakdown', icon: Layers, label: 'Rekap & Rincian Per Jenis' },
      { to: '/workspace/reports/duration', icon: Clock, label: 'Rekap & Rincian Durasi (SLA)' },
      { to: '/workspace/stats/visitors', icon: BarChart3, label: 'Statistik Pengunjung' },
      { to: '/workspace/analytics/sentiment', icon: Sparkles, label: 'Analitik Sentimen AI' },
    ],
  },
  {
    label: 'Administrator',
    adminOnly: true,
    items: [
      { to: '/admin/users', icon: Users, label: 'Kelola Pengguna' },
      { to: '/admin/user-levels', icon: Shield, label: 'Katalog Role' },
      { to: '/admin/masters', icon: Database, label: 'Master Data Studio' },
      { to: '/admin/settings', icon: Settings, label: 'Pengaturan Sistem' },
    ],
  },
]
