import { useContext } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { ArrowLeft, ShieldAlert } from 'lucide-react'
import { AuthContext } from '../../features/auth/auth-context.js'
import { canAccessAdminMenu, formatRoleLabel } from '../../features/workspace/workspaceNav.js'

/**
 * Guards /admin/* routes so non-admin staff (e.g. regular Call Center Level 3)
 * see a clean access-restricted notice instead of broken 403 error tables.
 */
export function RequireAdmin({ children }) {
  const { user } = useContext(AuthContext)
  const userLevel = String(user?.user_level || user?.user_level_id || '')

  if (!canAccessAdminMenu(userLevel)) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-white dark:bg-slate-900 p-8 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400">
            <ShieldAlert size={28} />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Akses Khusus Administrator & Operasional Pusat
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Akun Anda saat ini masuk dengan peran{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {formatRoleLabel(userLevel, user?.role)}
              </strong>
              . Halaman administrasi ini hanya tersedia untuk Administrator, Admin UPT/Regional/Pusat, Kantor Pusat, dan Direksi.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/workspace"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition"
            >
              <ArrowLeft size={16} />
              Kembali ke Dasbor Workspace
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return children ?? <Outlet />
}

