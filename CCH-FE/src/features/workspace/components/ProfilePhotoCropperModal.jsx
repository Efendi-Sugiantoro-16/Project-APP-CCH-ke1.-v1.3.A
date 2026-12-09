import { useEffect, useRef, useState, useCallback } from 'react'
import {
  Camera,
  Check,
  Circle,
  FlipHorizontal,
  ImagePlus,
  Maximize2,
  Move,
  RefreshCcw,
  RotateCcw,
  RotateCw,
  Square,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'

const VIEWPORT_SIZE = 280
const EXPORT_SIZE = 320

const BG_COLORS = [
  { id: '#0f172a', label: 'Navy Gelap' },
  { id: '#ffffff', label: 'Putih Bersih' },
  { id: '#1e3a8a', label: 'Biru Pos' },
  { id: '#ea580c', label: 'Oranye Pos' },
]

export function ProfilePhotoCropperModal({
  isOpen,
  onClose,
  currentPhoto = '',
  onSavePhoto,
  saving = false,
}) {
  const [imageSrc, setImageSrc] = useState(currentPhoto || '')
  const [imageEl, setImageEl] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [minZoom, setMinZoom] = useState(0.4)
  const [rotation, setRotation] = useState(0)
  const [flipH, setFlipH] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [maskShape, setMaskShape] = useState('circle') // 'circle' | 'rounded'
  const [bgColor, setBgColor] = useState('#0f172a')
  const [previewUrl, setPreviewUrl] = useState('')
  const [fileError, setFileError] = useState('')

  const fileInputRef = useRef(null)
  const mainCanvasRef = useRef(null)

  // Sync currentPhoto when modal opens
  useEffect(() => {
    if (isOpen) {
      setImageSrc(currentPhoto || '')
      setFileError('')
    }
  }, [isOpen, currentPhoto])

  // Load HTMLImageElement whenever imageSrc changes
  useEffect(() => {
    if (!imageSrc) {
      setImageEl(null)
      setPreviewUrl('')
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      setImageEl(img)
      // Calculate cover scale so image fills the 280x280 frame nicely by default
      const coverScale = Math.max(VIEWPORT_SIZE / img.width, VIEWPORT_SIZE / img.height)
      const containScale = Math.min(VIEWPORT_SIZE / img.width, VIEWPORT_SIZE / img.height)
      setMinZoom(Math.max(0.2, Number((containScale * 0.75).toFixed(2))))
      setZoom(Number(coverScale.toFixed(2)))
      setRotation(0)
      setFlipH(false)
      setOffset({ x: 0, y: 0 })
    }
    img.onerror = () => {
      setFileError('Gagal memuat berkas gambar. Pilih format JPG, PNG, atau WEBP.')
    }
    img.src = imageSrc
  }, [imageSrc])

  // Render image with current pan, zoom, rotation, flip onto a canvas of given size
  const renderToCanvas = useCallback(
    (canvas, targetSize) => {
      if (!canvas || !imageEl) return
      const ctx = canvas.getContext('2d')
      const ratio = targetSize / VIEWPORT_SIZE

      ctx.save()
      ctx.clearRect(0, 0, targetSize, targetSize)

      // Fill background (ensures no ugly black/transparent bars when zoomed out to fit whole frame)
      ctx.fillStyle = bgColor
      ctx.fillRect(0, 0, targetSize, targetSize)

      // Translate to center + user pan offset
      ctx.translate(targetSize / 2 + offset.x * ratio, targetSize / 2 + offset.y * ratio)
      ctx.rotate((rotation * Math.PI) / 180)
      ctx.scale(flipH ? -zoom * ratio : zoom * ratio, zoom * ratio)

      ctx.drawImage(imageEl, -imageEl.width / 2, -imageEl.height / 2)
      ctx.restore()
    },
    [imageEl, offset, rotation, flipH, zoom, bgColor]
  )

  // Re-draw main viewport canvas and live preview whenever transform changes
  useEffect(() => {
    if (!imageEl || !mainCanvasRef.current) return
    renderToCanvas(mainCanvasRef.current, VIEWPORT_SIZE)
    try {
      setPreviewUrl(mainCanvasRef.current.toDataURL('image/jpeg', 0.85))
    } catch {
      // ignore
    }
  }, [imageEl, renderToCanvas])

  if (!isOpen) return null

  function handleFileSelect(file) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setFileError('Berkas harus berupa gambar (JPG, PNG, WEBP, atau GIF).')
      return
    }
    if (file.size > 12 * 1024 * 1024) {
      setFileError('Ukuran berkas gambar maksimal 12 MB.')
      return
    }
    setFileError('')
    const reader = new FileReader()
    reader.onload = (e) => {
      if (typeof e.target?.result === 'string') {
        setImageSrc(e.target.result)
      }
    }
    reader.readAsDataURL(file)
  }

  function handlePointerDown(e) {
    if (!imageEl) return
    e.preventDefault()
    setDragging(true)
    setDragStart({
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    })
  }

  function handlePointerMove(e) {
    if (!dragging || !imageEl) return
    e.preventDefault()
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    })
  }

  function handlePointerUp() {
    setDragging(false)
  }

  function handleWheel(e) {
    if (!imageEl) return
    e.preventDefault()
    const delta = e.deltaY < 0 ? 0.08 : -0.08
    setZoom((prev) => Math.min(4, Math.max(minZoom, Number((prev + delta).toFixed(2)))))
  }

  function handleFitEntirePhoto() {
    if (!imageEl) return
    // Fits the entire image inside the frame without cutting off any edge
    const containScale = Math.min(VIEWPORT_SIZE / imageEl.width, VIEWPORT_SIZE / imageEl.height)
    setZoom(Number(containScale.toFixed(2)))
    setOffset({ x: 0, y: 0 })
    setRotation(0)
  }

  function handleFillFrame() {
    if (!imageEl) return
    const coverScale = Math.max(VIEWPORT_SIZE / imageEl.width, VIEWPORT_SIZE / imageEl.height)
    setZoom(Number(coverScale.toFixed(2)))
    setOffset({ x: 0, y: 0 })
    setRotation(0)
  }

  function handleConfirmCrop() {
    if (!imageEl) return
    const exportCanvas = document.createElement('canvas')
    exportCanvas.width = EXPORT_SIZE
    exportCanvas.height = EXPORT_SIZE
    renderToCanvas(exportCanvas, EXPORT_SIZE)
    const croppedDataUrl = exportCanvas.toDataURL('image/jpeg', 0.88)
    onSavePhoto(croppedDataUrl)
  }

  const maxZoom = imageEl
    ? Math.max(3.5, Number((Math.max(VIEWPORT_SIZE / imageEl.width, VIEWPORT_SIZE / imageEl.height) * 3).toFixed(2)))
    : 3.5

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400">
              <Camera size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Sesuaikan & Crop Foto Profil
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Geser posisi foto, atur zoom, atau paskan bingkai agar foto tidak terpotong
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
          />

          {fileError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
              {fileError}
            </div>
          )}

          {!imageEl ? (
            /* Empty / Dropzone State */
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                handleFileSelect(e.dataTransfer.files?.[0])
              }}
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-12 text-center hover:border-blue-500 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition cursor-pointer"
            >
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                <ImagePlus size={30} />
              </div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Klik untuk memilih foto atau tarik gambar ke sini
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Mendukung format JPG, PNG, WEBP, atau GIF (Maks. 12 MB)
              </p>
              <button
                type="button"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700 transition cursor-pointer"
              >
                <Upload size={14} />
                Pilih Foto dari Perangkat
              </button>
            </div>
          ) : (
            /* Interactive Cropper + Controls */
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Left: Interactive Drag & Crop Viewport (Google Account Style) */}
              <div className="md:col-span-7 flex flex-col items-center">
                <div
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  onWheel={handleWheel}
                  style={{ width: VIEWPORT_SIZE, height: VIEWPORT_SIZE }}
                  className="relative overflow-hidden rounded-2xl border-2 border-slate-300 dark:border-slate-700 shadow-inner select-none cursor-grab active:cursor-grabbing touch-none"
                >
                  <canvas
                    ref={mainCanvasRef}
                    width={VIEWPORT_SIZE}
                    height={VIEWPORT_SIZE}
                    className="block w-full h-full"
                  />

                  {/* Google-style Darkened Frame Cutout Overlay & Grid */}
                  <div className="pointer-events-none absolute inset-0">
                    {/* Rule of thirds grid lines */}
                    <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-35">
                      <div className="border-r border-b border-white/60" />
                      <div className="border-r border-b border-white/60" />
                      <div className="border-b border-white/60" />
                      <div className="border-r border-b border-white/60" />
                      <div className="border-r border-b border-white/60" />
                      <div className="border-b border-white/60" />
                      <div className="border-r border-white/60" />
                      <div className="border-r border-white/60" />
                      <div />
                    </div>

                    {/* Frame Cutout Guide (Circle or Rounded Square) */}
                    <div
                      className={`absolute inset-3 border-2 border-white shadow-[0_0_0_9999px_rgba(15,23,42,0.52)] transition-all duration-200 ${
                        maskShape === 'circle' ? 'rounded-full' : 'rounded-3xl'
                      }`}
                    />
                  </div>

                  {/* Drag Hint Pill */}
                  <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full bg-slate-900/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                    <Move size={12} />
                    <span>Geser foto untuk mengatur posisi</span>
                  </div>
                </div>

                {/* Quick Frame Fit & Shape Toggles */}
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleFitEntirePhoto}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 transition cursor-pointer"
                    title="Muat seluruh foto di dalam bingkai tanpa ada bagian yang terpotong"
                  >
                    <Maximize2 size={13} />
                    Muat Utuh (Anti-Kepotong)
                  </button>
                  <button
                    type="button"
                    onClick={handleFillFrame}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition cursor-pointer"
                    title="Penuhi seluruh bingkai foto"
                  >
                    <RefreshCcw size={13} />
                    Penuhi Bingkai
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition cursor-pointer"
                  >
                    <Upload size={13} />
                    Ganti Foto Lain
                  </button>
                </div>
              </div>

              {/* Right: Sliders, Rotate, Background & Live Previews */}
              <div className="md:col-span-5 space-y-4">
                {/* Live Mini Previews */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                    Pratinjau Hasil Crop Live
                  </span>
                  <div className="flex items-center justify-around gap-3">
                    <div className="flex flex-col items-center gap-1">
                      <div className="h-16 w-16 overflow-hidden rounded-2xl border-2 border-blue-500 shadow-md bg-slate-900">
                        {previewUrl && (
                          <img src={previewUrl} alt="Preview Kartu" className="h-full w-full object-cover" />
                        )}
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500">Kartu Profil</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-emerald-500 shadow-md bg-slate-900">
                        {previewUrl && (
                          <img src={previewUrl} alt="Preview Sidebar" className="h-full w-full object-cover" />
                        )}
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500">Avatar Sidebar</span>
                    </div>
                  </div>
                </div>

                {/* Zoom Slider */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <ZoomIn size={14} className="text-blue-500" />
                      Ukuran / Zoom
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {Math.round(zoom * 100)}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(minZoom, Number((z - 0.1).toFixed(2))))}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <ZoomOut size={14} />
                    </button>
                    <input
                      type="range"
                      min={minZoom}
                      max={maxZoom}
                      step={0.02}
                      value={zoom}
                      onChange={(e) => setZoom(parseFloat(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(maxZoom, Number((z + 0.1).toFixed(2))))}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <ZoomIn size={14} />
                    </button>
                  </div>
                </div>

                {/* Rotation & Flip Controls */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Putar & Cerminkan
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">{rotation}°</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setRotation((r) => (r - 90) % 360)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 cursor-pointer"
                    >
                      <RotateCcw size={13} /> -90°
                    </button>
                    <button
                      type="button"
                      onClick={() => setRotation((r) => (r + 90) % 360)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 cursor-pointer"
                    >
                      <RotateCw size={13} /> +90°
                    </button>
                    <button
                      type="button"
                      onClick={() => setFlipH((f) => !f)}
                      className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg border py-1.5 text-xs font-semibold cursor-pointer ${
                        flipH
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <FlipHorizontal size={13} /> Cermin
                    </button>
                  </div>
                </div>

                {/* Guide Shape & Background Color */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-500">Bingkai:</span>
                    <button
                      type="button"
                      onClick={() => setMaskShape('circle')}
                      className={`p-1.5 rounded-lg border cursor-pointer ${
                        maskShape === 'circle'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 text-blue-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500'
                      }`}
                      title="Panduan Lingkaran"
                    >
                      <Circle size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMaskShape('rounded')}
                      className={`p-1.5 rounded-lg border cursor-pointer ${
                        maskShape === 'rounded'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 text-blue-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500'
                      }`}
                      title="Panduan Kotak Membulat"
                    >
                      <Square size={13} />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-500">Latar:</span>
                    {BG_COLORS.map((bg) => (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => setBgColor(bg.id)}
                        style={{ backgroundColor: bg.id }}
                        title={`Warna latar: ${bg.label}`}
                        className={`h-5 w-5 rounded-full border cursor-pointer ${
                          bgColor === bg.id
                            ? 'ring-2 ring-blue-500 ring-offset-1 border-blue-500'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 px-6 py-4">
          <div>
            {currentPhoto && (
              <button
                type="button"
                disabled={saving}
                onClick={() => onSavePhoto('')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 transition cursor-pointer"
              >
                <Trash2 size={14} />
                Hapus Foto Profil
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={!imageEl || saving}
              onClick={handleConfirmCrop}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition disabled:opacity-50 cursor-pointer"
            >
              <Check size={15} />
              {saving ? 'Menyimpan Foto...' : 'Simpan sebagai Foto Profil'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

