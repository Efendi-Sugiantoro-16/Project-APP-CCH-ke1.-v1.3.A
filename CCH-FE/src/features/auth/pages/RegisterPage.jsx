import { useContext, useEffect, useMemo, useState } from 'react'
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
  UserPlus,
  Wand2,
} from 'lucide-react'
import { AuthContext } from '../auth-context.js'
import { TermsModal } from '../../content/components/TermsModal.jsx'

const FALLBACK_REGIONALS = [
  { code: '40005', name: 'KANTOR PUSAT BANDUNG', type: 'KP' },
  { code: '10004', name: 'REGIONAL 2 JAKARTA', type: 'Divre' },
  { code: '10005', name: 'KANTOR PUSAT JAKARTA', type: 'KP' },
  { code: '20004', name: 'REGIONAL 1 MEDAN', type: 'Divre' },
  { code: '40004', name: 'REGIONAL 3 BANDUNG', type: 'Divre' },
  { code: '50004', name: 'REGIONAL 4 SEMARANG', type: 'Divre' },
  { code: '60004', name: 'REGIONAL 5 SURABAYA', type: 'Divre' },
  { code: '90004', name: 'REGIONAL 6 MAKASSAR', type: 'Divre' },
]

const FALLBACK_OFFICES = [
  { code: '40005CC', name: 'HALOPOSCARE (CALL CENTER PUSAT)', type: 'CC', regional: '40005' },
  { code: '40005', name: 'KANTOR PUSAT BANDUNG', type: 'KP', regional: '40005' },
  { code: '40000', name: 'KCU BANDUNG', type: 'Kprk', regional: '40004' },
  { code: '10000', name: 'KCU JAKARTA CENTRUM', type: 'Kprk', regional: '10004' },
  { code: '12000', name: 'KCU JAKARTA SELATAN', type: 'Kprk', regional: '10004' },
  { code: '20000', name: 'KCU MEDAN', type: 'Kprk', regional: '20004' },
  { code: '50000', name: 'KCU SEMARANG', type: 'Kprk', regional: '50004' },
  { code: '55000', name: 'KCU YOGYAKARTA', type: 'Kprk', regional: '50004' },
  { code: '60000', name: 'KCU SURABAYA SELATAN', type: 'Kprk', regional: '60004' },
  { code: '64100', name: 'KC KEDIRI', type: 'Kprk', regional: '60004' },
  { code: '80000', name: 'KCU DENPASAR', type: 'Kprk', regional: '60004' },
  { code: '90000', name: 'KCU MAKASSAR', type: 'Kprk', regional: '90004' },
]

const FALLBACK_ROLES = [
  { id: '3', name: 'Call Center (CS Officer)', description: 'Petugas Layanan Call Center & Verifikasi Intake' },
  { id: '1', name: 'UPT (Kantor Cabang / KCU)', description: 'Petugas Penanganan Keluhan & Tindak Lanjut Kantor Pos' },
  { id: '2', name: 'UPT dan Bandara', description: 'Petugas Operasional Kantor Pos & Kiriman X-Ray Bandara' },
  { id: '10', name: 'Regional', description: 'Koordinator & Monitoring Pengaduan Tingkat Regional' },
  { id: '20', name: 'Kantor Pusat', description: 'Staf Monitoring & Kebijakan Tingkat Kantor Pusat' },
  { id: '9', name: 'Admin UPT', description: 'Administrator Operasional Tingkat Kantor Cabang / UPT' },
]

const QUICK_OFFICES = [
  { code: '40005CC', label: 'HaloPosCare (40005CC)', regional: '40005', level: '3' },
  { code: '40000', label: 'KCU Bandung (40000)', regional: '40004', level: '1' },
  { code: '10000', label: 'KCU Jakarta Pusat (10000)', regional: '10004', level: '1' },
  { code: '50000', label: 'KCU Semarang (50000)', regional: '50004', level: '1' },
  { code: '60000', label: 'KCU Surabaya (60000)', regional: '60004', level: '1' },
]

function calculatePasswordStrength(pwd) {
  if (!pwd) return { score: 0, label: 'Belum diisi', color: 'bg-slate-200 dark:bg-slate-700', textColor: 'text-slate-400' }
  let score = 0
  if (pwd.length >= 6) score += 1
  if (pwd.length >= 10) score += 1
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1
  if (/[0-9]/.test(pwd)) score += 1
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1

  if (score <= 1) return { score: 25, label: 'Lemah', color: 'bg-red-500', textColor: 'text-red-500' }
  if (score === 2) return { score: 50, label: 'Cukup', color: 'bg-amber-500', textColor: 'text-amber-500' }
  if (score === 3 || score === 4) return { score: 75, label: 'Kuat', color: 'bg-blue-500', textColor: 'text-blue-500' }
  return { score: 100, label: 'Sangat Kuat', color: 'bg-emerald-500', textColor: 'text-emerald-500' }
}

export default function RegisterPage() {
  const { login, isAuthenticated } = useContext(AuthContext)
  const navigate = useNavigate()
  const location = useLocation()

  // Master options from backend
  const [regionals, setRegionals] = useState(FALLBACK_REGIONALS)
  const [offices, setOffices] = useState(FALLBACK_OFFICES)
  const [roles, setRoles] = useState(FALLBACK_ROLES)

  // Form states matching Legacy Register.php (Report_To, Office, Username, Password, ConfirmPassword, First_Name, Last_Name, Email, Phone, User_Level)
  const [reportTo, setReportTo] = useState('40005')
  const [office, setOffice] = useState('40005CC')
  const [officeSearch, setOfficeSearch] = useState('')
  const [userLevel, setUserLevel] = useState('3')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [agreedTerms, setAgreedTerms] = useState(false)
  const [autoLoginAfterRegister, setAutoLoginAfterRegister] = useState(true)

  // UI states
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [showTermsModal, setShowTermsModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [registeredUser, setRegisteredUser] = useState(null)

  const from = location.state?.from || '/workspace'

  useEffect(() => {
    let active = true
    fetch('/api/v1/auth/register/options')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return
        if (Array.isArray(data.regionals) && data.regionals.length > 0) {
          setRegionals(data.regionals)
        }
        if (Array.isArray(data.offices) && data.offices.length > 0) {
          setOffices(data.offices)
        }
        if (Array.isArray(data.roles) && data.roles.length > 0) {
          setRoles(data.roles)
        }
      })
      .catch(() => {
        // Fallback options already populated
      })
    return () => {
      active = false
    }
  }, [])

  // Filter offices by selected regional (or all if "ALL") and search query
  const filteredOffices = useMemo(() => {
    const q = officeSearch.trim().toLowerCase()
    return offices.filter((item) => {
      const matchesRegional = !reportTo || reportTo === 'ALL' || item.regional === reportTo || item.code === reportTo
      if (!matchesRegional && !q) return false
      if (!q) return true
      return (
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        (item.abbreviation && item.abbreviation.toLowerCase().includes(q))
      )
    })
  }, [offices, reportTo, officeSearch])

  const passwordStrength = useMemo(() => calculatePasswordStrength(password), [password])

  if (isAuthenticated && !registeredUser) {
    return <Navigate to={from} replace />
  }

  function handleOfficeChange(selectedCode) {
    setOffice(selectedCode)
    const found = offices.find((o) => o.code === selectedCode)
    if (found?.regional) {
      setReportTo(found.regional)
    }
    if (selectedCode.endsWith('CC')) {
      setUserLevel('3')
    }
  }

  function handleGeneratePassword() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%'
    let generated = 'Pos!'
    for (let i = 0; i < 8; i += 1) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setPassword(generated)
    setConfirmPassword(generated)
    setShowPassword(true)
    setShowConfirmPassword(true)
    setError('')
  }

  function handleFillDemoCandidate() {
    const rand = Math.floor(100 + Math.random() * 900)
    setReportTo('40005')
    setOffice('40005CC')
    setUserLevel('3')
    setFirstName('Anita')
    setLastName('Norvodovks')
    setUsername(`cs.anita.${rand}`)
    setEmail(`anita.cs${rand}@posindonesia.co.id`)
    setPhone(`081234567${rand}`)
    setPassword('PosInd!2026')
    setConfirmPassword('PosInd!2026')
    setAgreedTerms(true)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const trimmedUsername = username.trim()
    const trimmedFirstName = firstName.trim()
    const trimmedLastName = lastName.trim()
    const trimmedEmail = email.trim()
    const trimmedPhone = phone.trim()

    if (!office) {
      setError('Silakan pilih Kantor Pos / Unit Kerja Anda terlebih dahulu.')
      return
    }
    if (!trimmedUsername || trimmedUsername.length < 3) {
      setError('Username wajib diisi (minimal 3 karakter tanpa spasi).')
      return
    }
    if (/\s/.test(trimmedUsername)) {
      setError('Username tidak boleh mengandung spasi.')
      return
    }
    if (!password || password.length < 6) {
      setError('Password wajib diisi minimal 6 karakter.')
      return
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok dengan password yang dimasukkan.')
      return
    }
    if (!trimmedFirstName) {
      setError('Nama Depan wajib diisi.')
      return
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Alamat Email resmi wajib diisi dengan format yang benar.')
      return
    }
    if (!agreedTerms) {
      setError('Anda wajib menyetujui Syarat & Ketentuan Penggunaan CCH Pos Indonesia.')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: trimmedUsername,
          password,
          confirm_password: confirmPassword,
          first_name: trimmedFirstName,
          last_name: trimmedLastName,
          email: trimmedEmail,
          phone: trimmedPhone,
          office,
          report_to: reportTo === 'ALL' ? '' : reportTo,
          user_level: userLevel,
        }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        const errorMessage =
          typeof data.error === 'string'
            ? data.error
            : data.error?.message || data.message || `Registrasi gagal (${response.status})`
        throw new Error(errorMessage)
      }

      setRegisteredUser({
        token: data.token,
        user: data.user,
      })

      if (autoLoginAfterRegister && data.token) {
        login(data.token, data.user || null)
        setTimeout(() => {
          void navigate(from, { replace: true })
        }, 1200)
      }
    } catch (err) {
      setError(err.message || 'Gagal mendaftarkan akun. Silakan periksa kembali data Anda.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-2xl space-y-5">
        {/* Top Navigation Bar */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span>Kembali ke Beranda</span>
          </Link>

          <Link
            to="/login"
            className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Sudah punya akun? Login Staf →
          </Link>
        </div>

        {/* Main Registration Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 transition-colors">
          {/* Header with Official POS IND Logo */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="mb-3 p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-md">
              <img
                src="/posind_logo_navy.png"
                alt="POS IND — PT Pos Indonesia (Persero)"
                className="h-14 w-auto object-contain dark:hidden"
              />
              <img
                src="/posind_logo_white.png"
                alt="POS IND — PT Pos Indonesia (Persero)"
                className="h-14 w-auto object-contain hidden dark:block"
              />
            </div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                Registrasi Akun Staf Baru
              </h1>
              <span className="rounded-lg bg-orange-100 dark:bg-orange-950/60 px-2 py-0.5 text-xs font-bold text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-900/50">
                CCH
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Pendaftaran Petugas Call Center, UPT Kantor Cabang & Regional — PT Pos Indonesia (Persero)
            </p>
          </div>

          {/* Info & Quick Simulation Banner */}
          <div className="bg-blue-50 dark:bg-blue-950/40 border-l-4 border-blue-500 rounded-r-xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex gap-3">
              <ShieldCheck size={20} className="text-blue-500 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-blue-900 dark:text-blue-200">
                <p className="font-semibold">Pendaftaran Terintegrasi Database CCH</p>
                <p className="text-blue-700 dark:text-blue-300 text-xs mt-0.5">
                  Akun yang didaftarkan langsung tersimpan di tabel <code className="font-mono">cch_users</code> dengan enkripsi bcrypt.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleFillDemoCandidate}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold hover:bg-blue-100/60 transition shrink-0 cursor-pointer"
            >
              <Sparkles size={13} className="text-orange-500" />
              Isi Contoh Staf Cepat
            </button>
          </div>

          {/* Success State Banner */}
          {registeredUser && (
            <div className="mb-6 rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-5 text-emerald-900 dark:text-emerald-200 space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 size={24} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-base">
                    Registrasi Akun Staf Berhasil!
                  </h3>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                    Selamat datang, <strong>{registeredUser.user?.full_name}</strong> (Username:{' '}
                    <code className="font-mono font-bold">{registeredUser.user?.username}</code> · Kantor:{' '}
                    <code className="font-mono font-bold">{registeredUser.user?.office}</code>).
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (registeredUser.token) {
                      login(registeredUser.token, registeredUser.user || null)
                    }
                    void navigate('/workspace', { replace: true })
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                >
                  Masuk ke Workspace Sekarang →
                </button>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-semibold hover:bg-emerald-100/60 transition"
                >
                  Ke Halaman Login
                </Link>
              </div>
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Penempatan Kantor & Hirarki */}
            <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Building2 size={14} className="text-blue-500" />
                  1. Unit Kerja & Hirarki Kantor Pos
                </span>
                <span className="text-[11px] text-slate-400">
                  {offices.length} Kantor Pos Aktif
                </span>
              </div>

              {/* Quick Office Presets */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                  Pilihan Cepat Unit Kerja Utama:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_OFFICES.map((q) => {
                    const isSelected = office === q.code
                    return (
                      <button
                        key={q.code}
                        type="button"
                        onClick={() => {
                          setReportTo(q.regional)
                          setOffice(q.code)
                          setUserLevel(q.level)
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                          isSelected
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                        }`}
                      >
                        {q.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Report_To (Regional / Kantor Induk) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Regional / Kantor Induk (Report To) <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={reportTo}
                    onChange={(e) => setReportTo(e.target.value)}
                    disabled={loading}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="ALL">-- Semua Regional / Nasional --</option>
                    {regionals.map((reg) => (
                      <option key={reg.code} value={reg.code}>
                        {reg.code} — {reg.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* User_Level (Peran / Level Akses) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Level Tugas / Peran Staf <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={userLevel}
                    onChange={(e) => setUserLevel(e.target.value)}
                    disabled={loading}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        Level {r.id} — {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Office (Kantor Pos / Unit Kerja) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Kantor Pos / Unit Kerja (Office) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="search"
                    value={officeSearch}
                    onChange={(e) => setOfficeSearch(e.target.value)}
                    placeholder="Cari nama kota / kode kantor..."
                    className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-200 w-48 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <select
                  value={office}
                  onChange={(e) => handleOfficeChange(e.target.value)}
                  disabled={loading}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">-- Pilih Kantor Pos --</option>
                  {filteredOffices.map((off) => (
                    <option key={off.code} value={off.code}>
                      {off.code} — {off.name} {off.type ? `(${off.type})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Section 2: Data Identitas Petugas */}
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <UserCheck size={14} className="text-blue-500" />
                2. Identitas Lengkap Staf
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* First Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Nama Depan (First Name) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Contoh: Anita"
                    disabled={loading}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Last Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Nama Belakang / Unit (Last Name)
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Contoh: Customer Service"
                    disabled={loading}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Mail size={13} />
                    <span>Alamat Email Resmi <span className="text-red-500">*</span></span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@posindonesia.co.id"
                    disabled={loading}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Phone size={13} />
                    <span>Nomor HP / WhatsApp</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="081234567890"
                    disabled={loading}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Kredensial Login & Password */}
            <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <KeyRound size={14} className="text-blue-500" />
                  3. Kredensial Login CCH
                </span>
                <button
                  type="button"
                  onClick={handleGeneratePassword}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  title="Buat Password Kuat Otomatis"
                >
                  <Wand2 size={13} />
                  Generate Password Kuat
                </button>
              </div>

              {/* Username */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <User size={13} />
                  <span>Username / NIPPOS <span className="text-red-500">*</span></span>
                </label>
                <input
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username unik (misal: nippos atau cs.nama)"
                  disabled={loading}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Password & Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      disabled={loading}
                      className="w-full pl-3.5 pr-10 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Konfirmasi Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi password"
                      disabled={loading}
                      className="w-full pl-3.5 pr-10 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Password Strength Indicator */}
              {password && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">Kekuatan Password:</span>
                    <span className={`font-bold ${passwordStrength.textColor}`}>{passwordStrength.label}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                      style={{ width: `${passwordStrength.score}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Section 4: Persetujuan Syarat & Ketentuan (Legacy Parity) */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  Saya menyetujui{' '}
                  <button
                    type="button"
                    onClick={() => setShowTermsModal(true)}
                    className="font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileText size={12} />
                    Syarat & Ketentuan Operasional CCH
                  </button>{' '}
                  serta berkomitmen menjaga kerahasiaan data pelanggan PT Pos Indonesia (Persero).
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoLoginAfterRegister}
                  onChange={(e) => setAutoLoginAfterRegister(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs text-slate-600 dark:text-slate-400">
                  Langsung masuk ke Workspace CCH setelah pendaftaran selesai
                </span>
              </label>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 dark:bg-red-950/50 border-l-4 border-red-500 rounded-r-xl p-4 flex gap-3" role="alert">
                <span className="text-red-500 text-lg">⚠️</span>
                <p className="text-xs sm:text-sm text-red-700 dark:text-red-300 font-medium">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Mendaftarkan Akun Staf...</span>
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  <span>Daftarkan Akun Staf CCH</span>
                </>
              )}
            </button>
          </form>

          {/* Footer Links inside Card */}
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <p>
              Sudah memiliki akun staf?{' '}
              <Link to="/login" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                Login dengan Password →
              </Link>
            </p>
            <p>
              Mode Development?{' '}
              <Link to="/dev-login" className="text-orange-600 dark:text-orange-400 font-semibold hover:underline">
                Dev Login Cepat →
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Terms and Conditions Modal */}
      <TermsModal isOpen={showTermsModal} onClose={() => setShowTermsModal(false)} />
    </div>
  )
}

