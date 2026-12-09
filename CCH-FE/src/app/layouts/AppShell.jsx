import { useContext } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarCheck,
  Headset,
  Home,
  LayoutDashboard,
  LogOut,
  MessageSquarePlus,
  ScanSearch,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { AuthContext } from '../../features/auth/auth-context.js'
import { ThemeToggle } from '../../shared/theme/ThemeToggle.jsx'

export function AppShell() {
  const { isAuthenticated, logout } = useContext(AuthContext)
  const location = useLocation()

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-200">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Brand Logo & Title */}
          <NavLink to="/" className="flex items-center gap-3 group shrink-0">
            <span className="flex items-center justify-center p-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs group-hover:scale-105 transition-transform">
              <img
                src="/posind_logo_navy.png"
                alt="POS IND"
                className="h-6 w-auto object-contain dark:hidden"
              />
              <img
                src="/posind_logo_white.png"
                alt="POS IND"
                className="h-6 w-auto object-contain hidden dark:block"
              />
            </span>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 dark:text-white tracking-tight text-lg">
                  POS IND
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-800">
                  CCH
                </span>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">
                Customer Complaint Handling
              </span>
            </div>
          </NavLink>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5" aria-label="Navigasi Pengaduan Publik">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              <Home size={15} />
              Beranda
            </NavLink>

            <NavLink
              to="/intake"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              <MessageSquarePlus size={15} />
              Laporkan Keluhan
            </NavLink>

            {isAuthenticated ? (
              <NavLink
                to="/review"
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                <ScanSearch size={15} />
                Review CS
              </NavLink>
            ) : null}
          </nav>

          {/* Actions & Session */}
          <div className="flex items-center gap-3">
            <ThemeToggle />

            {isAuthenticated ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
                <NavLink
                  to="/workspace"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
                >
                  <LayoutDashboard size={14} />
                  Workspace CS
                </NavLink>

                <button
                  type="button"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  aria-label="Keluar sesi staf"
                  title="Keluar dari sesi staf"
                  onClick={logout}
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <NavLink
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"
                >
                  Daftar Staf
                </NavLink>
                <NavLink
                  to="/login"
                  state={{ from: location.pathname }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-xs transition-colors"
                >
                  <ShieldCheck size={14} className="text-orange-500" />
                  Login Staf
                </NavLink>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Outlet />
      </main>

      {/* Official Pos Indonesia Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 py-6 text-sm text-slate-500 dark:text-slate-400 mt-auto transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-center sm:text-left">
            <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-950/60 flex items-center justify-center text-orange-600 dark:text-orange-400 shrink-0">
              <Headset size={16} />
            </div>
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                HaloPos 1500161 · Layanan Pelanggan 24/7
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                PT Pos Indonesia (Persero) · Customer Complaint Handling System
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium">
            <NavLink to="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Beranda
            </NavLink>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <NavLink to="/intake" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Lapor Keluhan
            </NavLink>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span className="text-slate-400 dark:text-slate-600 font-mono text-[10px]">
              Pos Indonesia v2.0
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
