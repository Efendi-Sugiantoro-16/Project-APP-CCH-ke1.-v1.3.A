import { CheckCircle2, Circle } from 'lucide-react'

const STEPS = [
  { id: 1, title: 'Identitas Pelanggan', desc: 'Nama & Kontak' },
  { id: 2, title: 'Detail Kiriman', desc: 'Resi & Layanan' },
  { id: 3, title: 'Konfirmasi', desc: 'Ringkasan & Kirim' },
]

export function IntakeStepper({ step }) {
  return (
    <div className="w-full mb-8">
      <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {STEPS.map((s) => {
          const isDone = step > s.id
          const isActive = step === s.id
          return (
            <li
              key={s.id}
              className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all ${
                isActive
                  ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 shadow-xs ring-1 ring-blue-500/30'
                  : isDone
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs ${
                  isDone
                    ? 'bg-emerald-600 text-white'
                    : isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {isDone ? <CheckCircle2 size={16} /> : s.id}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-xs sm:text-sm truncate">
                  {s.title}
                </span>
                <span className="text-[11px] opacity-75 truncate">{s.desc}</span>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
