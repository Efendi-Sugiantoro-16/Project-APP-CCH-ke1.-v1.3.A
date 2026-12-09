import { useState, useRef, useEffect, useMemo } from 'react'
import { Building2, Search, X, Check, ChevronDown, Edit3 } from 'lucide-react'
import { OFFICE_MASTER, POPULAR_OFFICES } from '../constants/masters.js'

/**
 * Modern Searchable Combobox for Pos Indonesia Office selection on Guest Intake Form.
 * Allows searching by Office Name (e.g., "Surabaya", "Bandung", "Medan") or Nopend Code (e.g., "40005CC", "50000").
 * Fully supports light & dark theme, quick chips, and manual code toggle.
 */
export function IntakeOfficeCombobox({
  label,
  value,
  onChange,
  placeholder = 'Cari nama kota/kantor atau kode pos/nopend...',
  required = false,
  showQuickChips = true,
  icon: Icon = Building2,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [isManualInput, setIsManualInput] = useState(false)
  const containerRef = useRef(null)
  const searchInputRef = useRef(null)

  // Find currently selected office object
  const selectedOffice = useMemo(() => {
    if (!value) return null
    return (
      OFFICE_MASTER.find(
        (o) => String(o.code).toLowerCase() === String(value).toLowerCase()
      ) || { code: value, name: value, label: `${value} - Kantor Pos` }
    )
  }, [value])

  // Filter offices based on search query
  const filteredOffices = useMemo(() => {
    if (!searchTerm.trim()) {
      return OFFICE_MASTER.slice(0, 20)
    }
    const q = searchTerm.toLowerCase().trim()
    return OFFICE_MASTER.filter(
      (o) =>
        String(o.code).toLowerCase().includes(q) ||
        String(o.name).toLowerCase().includes(q) ||
        String(o.abbreviation || '').toLowerCase().includes(q)
    ).slice(0, 30)
  }, [searchTerm])

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (officeCode) => {
    onChange(officeCode)
    setIsOpen(false)
    setSearchTerm('')
  }

  const handleClear = (e) => {
    e.stopPropagation()
    onChange('')
    setSearchTerm('')
  }

  return (
    <div className="space-y-1.5" ref={containerRef}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
          <Icon size={13} className="text-slate-400" />
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <button
          type="button"
          onClick={() => {
            setIsManualInput(!isManualInput)
            setIsOpen(false)
          }}
          className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer font-medium"
        >
          <Edit3 size={11} />
          {isManualInput ? 'Pilih dari Dropdown' : 'Ketik Manual Kode'}
        </button>
      </div>

      {isManualInput ? (
        <input
          type="text"
          maxLength={7}
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          placeholder="Contoh: 40005CC atau 50000"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all uppercase"
          required={required}
        />
      ) : (
        <div className="relative">
          {/* Main Select Button Trigger */}
          <div
            onClick={() => {
              setIsOpen(!isOpen)
              if (!isOpen) {
                setTimeout(() => searchInputRef.current?.focus(), 60)
              }
            }}
            className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-all text-sm ${
              isOpen
                ? 'border-blue-500 bg-white dark:bg-slate-800 ring-2 ring-blue-500/20 shadow-xs'
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0 flex-1">
              {value ? (
                <div className="flex items-center gap-2 min-w-0 truncate">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 shrink-0">
                    {selectedOffice?.code || value}
                  </span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {selectedOffice?.name || ''}
                  </span>
                </div>
              ) : (
                <span className="text-xs text-slate-400 truncate">{placeholder}</span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {value && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                  title="Hapus pilihan"
                >
                  <X size={14} />
                </button>
              )}
              <ChevronDown
                size={16}
                className={`text-slate-400 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                }`}
              />
            </div>
          </div>

          {/* Searchable Dropdown Menu Popup */}
          {isOpen && (
            <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-1">
              {/* Search Header */}
              <div className="p-2.5 border-b border-slate-100 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/90">
                <div className="relative">
                  <Search
                    size={14}
                    className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Ketik nama kota, KCU, atau nopend..."
                    className="w-full pl-9 pr-8 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              {/* Office Items List */}
              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/50">
                {filteredOffices.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400 dark:text-slate-500">
                    Tidak ditemukan kantor pos dengan kata kunci "{searchTerm}".
                  </div>
                ) : (
                  filteredOffices.map((office) => {
                    const isSelected =
                      String(office.code).toLowerCase() === String(value).toLowerCase()
                    return (
                      <button
                        key={office.code}
                        type="button"
                        onClick={() => handleSelect(office.code)}
                        className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 font-semibold'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`font-mono font-bold px-1.5 py-0.5 rounded text-[11px] ${
                              isSelected
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {office.code}
                          </span>
                          <span className="truncate">{office.name}</span>
                          {office.abbreviation && (
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                              ({office.abbreviation})
                            </span>
                          )}
                        </div>
                        {isSelected && (
                          <Check size={14} className="text-blue-600 dark:text-blue-400 shrink-0 ml-2" />
                        )}
                      </button>
                    )
                  })
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quick Chips Selection */}
      {showQuickChips && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[10px] text-slate-400 font-medium">Pilihan cepat:</span>
          {POPULAR_OFFICES.slice(0, 6).map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => handleSelect(item.code)}
              className={`text-[11px] px-2 py-0.5 rounded-md border transition-all cursor-pointer ${
                String(value).toLowerCase() === item.code.toLowerCase()
                  ? 'bg-blue-600 text-white border-blue-600 font-semibold shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500'
              }`}
            >
              {item.name} ({item.code})
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

