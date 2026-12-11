import { formatDateTime } from '../format.js'

/**
 * Official PT Pos Indonesia (Persero) complaint reporting channels
 * Synced 100% with MariaDB `cch_sumber_pengaduan` (ID 1..14).
 */
export const COMPLAINT_SOURCE_LABELS = {
  1: 'Email',
  2: 'Voice Call (1500161)',
  3: 'Walk-In Customer (Loket Kantor Pos)',
  4: 'Instagram',
  5: 'X (Twitter)',
  6: 'Facebook',
  7: 'Live Chat',
  8: 'TikTok',
  9: 'Media Cetak',
  10: 'Berita Online',
  11: 'Website I-Care',
  12: 'Website G-CSS',
  13: 'Telegram Bot AI',
  14: 'WhatsApp',
}

/**
 * Official PT Pos Indonesia shipping services (`cch_jenis_layanan`)
 */
export const SHIPPING_SERVICE_LABELS = {
  '000': 'Layanan Pos Umum',
  '100': 'Pos Standar',
  '110': 'Pos Standar LN',
  '1Q9': 'Pos Instant',
  '210': 'Surat Kilat Khusus',
  '220': 'Surat R',
  '230': 'Paket Pos Biasa DN',
  '240': 'Paket Kilat Khusus',
  '2Q9': 'Q9 Sameday Barang',
  '310': 'Express Mail Services (EMS)',
  '320': 'Surat R LN',
  '331': 'Paket Biasa Internasional',
  '332': 'Paket Cepat Internasional',
  '400': 'Pos Express',
  '451': 'Remittance Services',
  '500': 'Optima',
  '510': 'Korporat Standar',
  '520': 'Korporat Prioritas',
  BNS: 'Project Beras CBP Bulog',
  COD: 'Cash On Delivery (COD)',
  EC2: 'QComm',
  EC3: 'Pos Marketplace Regular',
  EC4: 'Pos Marketplace Same Day',
  EC5: 'Pos Marketplace Next Day',
  EC6: 'Pos Marketplace Kargo',
  ETL: 'E-Tilang',
  IDF: 'Project Stunting IDFood',
  KL1: 'Surat Kilat',
  LA1: 'E-Packet Incoming',
  LKH: 'Layanan Kargo Haji',
  LP1: 'E-Packet Outgoing',
  NSA: 'New Super App',
  PEX: 'Pos Ekspor',
  PGM: 'Pospay',
  PJO: 'Paket Jumbo',
  PKL: 'Paket Kilat',
  PPM: 'Pospay Mobile',
  PSR: 'Paspor',
  PUS: 'O-Ranger Pick Up Service',
  SIM: 'SIM Online',
  TXL: 'Transaksi Loket',
}

/**
 * Official PT Pos Indonesia complaint categories (`cch_jenis_pengaduan`)
 */
export const COMPLAINT_TYPE_LABELS = {
  10: 'Keterlambatan',
  11: 'Kehilangan',
  12: 'Belum Terima (Antar Ulang)',
  13: 'Kiriman Tidak Utuh',
  14: 'Salah Serah',
  15: 'Permintaan Berita Acara',
  16: 'Salah Update Status',
  17: 'Pengembalian / Retur',
  18: 'Salah Salur',
  19: 'Salah Tempel Resi',
  20: 'VA & QRIS Tidak Valid',
  21: 'Selisih Ongkir / Berat',
  22: 'Salah Entri Kode Booking',
  23: 'Informasi Kiriman',
  24: 'Pra Collecting (Pick Up)',
  25: 'Permintaan Pengambilan Kiriman',
  26: 'Belum Terima (Status Delivered)',
  27: 'Gagal Antar (Belum Diantar)',
  28: 'Kiriman PDRI Belum Dilunasi',
  29: 'Pelayanan Kantor Pos',
  30: 'Pospay - Kendala Transaksi',
  31: 'Tuntutan Ganti Rugi',
  32: 'Pospay - Kendala User',
  33: 'Beras Rusak',
  34: 'Berat Beras Kurang',
  35: 'PBP Tidak Menerima',
  36: 'Lainnya',
  37: 'Kemasan Rusak',
  38: 'Ayam Rusak',
  39: 'Telur Rusak',
  40: 'PBS Tidak Terima',
  41: 'Permintaan Resi Pospay',
  42: 'Reekspor',
  43: 'Renewal Billing',
  44: 'Keberatan Pajak',
  45: 'Pembetulan Pajak',
  46: 'Lartas / SPBL',
  47: 'Barang Pindahan',
  48: 'NPD',
  49: 'PIB / PIBK',
  50: 'Inquiry EMS',
  51: 'Inquiry Parcel',
  52: 'Inquiry Letter',
}

export function getComplaintSourceLabel(sourceCode, fallbackName = '') {
  if (fallbackName && String(fallbackName).trim()) {
    return String(fallbackName).trim()
  }
  const num = Number(sourceCode)
  if (Number.isFinite(num) && COMPLAINT_SOURCE_LABELS[num]) {
    return COMPLAINT_SOURCE_LABELS[num]
  }
  if (sourceCode !== undefined && sourceCode !== null && String(sourceCode).trim() !== '') {
    return `Kanal #${String(sourceCode).trim()}`
  }
  return 'Loket / Portal CCH'
}

export function getShippingServiceLabel(code, fallbackName = '') {
  if (fallbackName && String(fallbackName).trim() && String(fallbackName).trim() !== '000') {
    return String(fallbackName).trim()
  }
  const key = String(code ?? '').trim().toUpperCase()
  if (key && SHIPPING_SERVICE_LABELS[key]) {
    return SHIPPING_SERVICE_LABELS[key]
  }
  return key || 'Layanan Pos'
}

export function getComplaintTypeLabel(code, fallbackName = '') {
  if (fallbackName && String(fallbackName).trim()) {
    return String(fallbackName).trim()
  }
  const num = Number(code)
  if (Number.isFinite(num) && COMPLAINT_TYPE_LABELS[num]) {
    return COMPLAINT_TYPE_LABELS[num]
  }
  if (code !== undefined && code !== null && String(code).trim() !== '') {
    return `Kategori #${String(code).trim()}`
  }
  return 'Pengaduan Kiriman'
}

function formatContactForPrint(rawPhone) {
  const s = String(rawPhone || '').trim()
  if (!s) return '—'
  if (s.toUpperCase().startsWith('WA:')) {
    const digits = s.slice(3).trim()
    return digits.startsWith('+') ? `${digits} (WhatsApp)` : `+${digits} (WhatsApp)`
  }
  if (s.toUpperCase().startsWith('TG:')) {
    return `Telegram Chat ID: ${s.slice(3).trim()}`
  }
  return s
}

function cleanCustomerAddress(rawAddress) {
  const s = String(rawAddress || '').trim()
  if (!s) return '—'
  // Strip raw bot permalink like "(Link: whatsapp://send?phone=...)" or "(Link: tg://...)"
  const cleaned = s.replace(/\s*\(Link:\s*[^)]+\)/gi, '').trim()
  return cleaned || '—'
}

function cleanComplaintDescription(rawDesc) {
  const s = String(rawDesc || '').trim()
  if (!s) return 'Tidak ada uraian tambahan.'
  // Extract the actual customer message when stored with AI bot metadata header
  const isiMatch = s.match(/Isi\s+Komplain\s*:\s*([\s\S]+)/i)
  if (isiMatch && isiMatch[1] && isiMatch[1].trim()) {
    return isiMatch[1].trim()
  }
  // Remove standalone technical metadata lines if present
  const cleanedLines = s
    .split(/\r?\n/)
    .filter((line) => !/^\s*(\[Sumber:|Permalink:)/i.test(line))
    .join('\n')
    .trim()
  return cleanedLines || s
}

function escapeHtml(value) {
  return String(value ?? '—')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Pure-SVG Code-39 Barcode Generator (100% offline, crisp vector print, zero external deps).
 */
const CODE39_PATTERNS = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', A: 'wnnnnwnnw', B: 'nnwnnwnnw',
  C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn',
  G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn',
  K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww',
  O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn',
  S: 'nnwnnnwwn', T: 'nnnnwnwwn', U: 'wwnnnnnnw', V: 'nwwnnnnnw',
  W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn',
  '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', $: 'nwnwnwnnn',
  '/': 'nwnwnnnwn', '+': 'nwnnnwnwn', '%': 'nnnwnwnwn', '*': 'nwnnwnwnn',
}

function generateBarcodeSvg(rawValue, { height = 38, maxWidth = 260 } = {}) {
  const cleaned = String(rawValue || '')
    .toUpperCase()
    .replace(/[^0-9A-Z\-. $/+%]/g, '')
    .slice(0, 28)
  if (!cleaned) return ''

  const encoded = `*${cleaned}*`
  const narrow = 1.4
  const wide = 3.2
  const gap = 1.4

  let x = 6
  const bars = []
  for (const ch of encoded) {
    const pattern = CODE39_PATTERNS[ch] || CODE39_PATTERNS['-']
    for (let i = 0; i < pattern.length; i += 1) {
      const w = pattern[i] === 'w' ? wide : narrow
      if (i % 2 === 0) {
        bars.push(`<rect x="${x.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${height}" fill="#0f172a" />`)
      }
      x += w
    }
    x += gap
  }
  const totalWidth = Math.ceil(x + 6)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${height}" width="100%" height="${height}" style="max-width:${maxWidth}px;display:block;" role="img" aria-label="Barcode ${escapeHtml(cleaned)}">${bars.join('')}</svg>`
}

function normalizeTicketData(detail) {
  const originOffice = detail.origin_office_code || detail.origin_office || '—'
  const destOffice =
    detail.destination_office_code ||
    detail.target_office_code ||
    detail.shipment_destination_office_code ||
    '—'
  const sourceLabel = getComplaintSourceLabel(
    detail.complaint_source_code ?? detail.source_code,
    detail.complaint_source_name || detail.source_name || '',
  )
  const statusCode = detail.status_code || detail.latest_status_code || '101'
  const statusDesc = detail.status_description || (String(statusCode) === '109' ? 'SELESAI' : 'ENTRI / AKTIF')
  const entryDate = detail.created_at || detail.entry_date || detail.status_date || detail.latest_status_at
  const slaLabel = detail.sla_label || '24 – 48 Jam Kerja'
  const todayCompact = new Date().toISOString().slice(0, 10).replace(/-/g, '')

  return {
    id: detail.id || detail.complaint_id || '—',
    refCode: `REF-CCH/${String(originOffice).replace(/[^A-Za-z0-9]/g, '') || 'POS'}/${todayCompact}`,
    shipmentNumber: detail.shipment_number || '—',
    customerName: detail.customer_name || '—',
    customerPhone: formatContactForPrint(detail.customer_phone),
    customerEmail: detail.customer_email || '—',
    customerAddress: cleanCustomerAddress(detail.customer_address),
    originOffice,
    destOffice,
    copyOffices: detail.copy_office_codes || '',
    sourceLabel,
    serviceLabel: getShippingServiceLabel(detail.shipment_type_code, detail.shipping_service_name),
    typeLabel: getComplaintTypeLabel(detail.complaint_type_code, detail.complaint_type_name),
    statusCode,
    statusDesc,
    entryDateFormatted: entryDate ? formatDateTime(entryDate) : '—',
    summary: detail.summary || '—',
    description: cleanComplaintDescription(detail.description),
    createdBy: detail.created_by || 'Petugas Customer Service',
    slaLabel,
  }
}

function buildA4OfficialBody(t, historyItems, logoUrl, nowFormatted) {
  const ticketBarcode = generateBarcodeSvg(t.id, { height: 32, maxWidth: 235 })
  const tearOffBarcode = generateBarcodeSvg(t.id, { height: 26, maxWidth: 195 })

  const rowsHtml =
    Array.isArray(historyItems) && historyItems.length > 0
      ? historyItems
          .map((item, idx) => {
            const origin = item.origin_office_code || '—'
            const target = item.target_office_code || item.destination_office_code || ''
            const officeCell = target ? `${escapeHtml(origin)} &rarr; ${escapeHtml(target)}` : escapeHtml(origin)
            return `
          <tr>
            <td class="center">${idx + 1}</td>
            <td class="mono">${escapeHtml(formatDateTime(item.updated_at || item.created_at))}</td>
            <td class="center"><strong>${escapeHtml(item.status_code || '—')}</strong><br/><span class="muted">${escapeHtml(item.status_description || '')}</span></td>
            <td class="mono center">${officeCell}</td>
            <td>${escapeHtml(item.description || '—')}</td>
            <td>${escapeHtml(item.updated_by || '—')}</td>
          </tr>
        `
          })
          .join('')
      : `<tr><td colspan="6" class="center muted">Tiket baru diterbitkan — menunggu tindak lanjut investigasi unit tujuan.</td></tr>`

  return `
  <div class="sheet sheet-a4">
    <div class="brand-accent"></div>
    <div class="header">
      <div class="brand">
        <img src="${escapeHtml(logoUrl)}" alt="PT Pos Indonesia" onerror="this.style.display='none'" />
        <div>
          <p class="brand-title">PT POS INDONESIA (PERSERO)</p>
          <p class="brand-sub">Customer Complaint Handling (CCH) — Lembar Tiket Pengaduan Resmi</p>
        </div>
      </div>
      <div class="doc-meta">
        <div><strong>DOKUMEN OPERASIONAL CCH</strong> &bull; <span class="mono">${escapeHtml(t.refCode)}</span></div>
        <div class="source-chip">Media Laporan: ${escapeHtml(t.sourceLabel)}</div>
        <div>Dicetak: ${escapeHtml(nowFormatted)} WIB</div>
      </div>
    </div>

    <div class="ticket-banner">
      <div>
        <div class="ticket-id-label">Nomor Tiket Pengaduan</div>
        <div class="ticket-id">${escapeHtml(t.id)}</div>
        <div class="muted">No. Resi: <strong class="mono" style="color:#0f172a;">${escapeHtml(t.shipmentNumber)}</strong> &bull; Target SLA: <strong>${escapeHtml(t.slaLabel)}</strong></div>
      </div>
      <div style="text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
        <span class="status-pill">${escapeHtml(t.statusCode)} — ${escapeHtml(t.statusDesc)}</span>
        <div class="barcode-wrap">${ticketBarcode}</div>
      </div>
    </div>

    <div class="grid-2">
      <div>
        <div class="section-title">I. Data Pelapor / Pelanggan</div>
        <table class="info-table">
          <tr><td class="label">Nama Pelapor</td><td class="val"><strong>${escapeHtml(t.customerName)}</strong></td></tr>
          <tr><td class="label">Kontak / Telepon</td><td class="val mono">${escapeHtml(t.customerPhone)}</td></tr>
          <tr><td class="label">Email</td><td class="val">${escapeHtml(t.customerEmail)}</td></tr>
          <tr><td class="label">Alamat / Akun</td><td class="val">${escapeHtml(t.customerAddress)}</td></tr>
        </table>
      </div>
      <div>
        <div class="section-title">II. Informasi Kiriman &amp; Saluran</div>
        <table class="info-table">
          <tr><td class="label">No. Resi / Kiriman</td><td class="val mono"><strong>${escapeHtml(t.shipmentNumber)}</strong></td></tr>
          <tr><td class="label">Sumber / Media</td><td class="val"><strong>${escapeHtml(t.sourceLabel)}</strong></td></tr>
          <tr><td class="label">Layanan / Kategori</td><td class="val">${escapeHtml(t.serviceLabel)} &bull; ${escapeHtml(t.typeLabel)}</td></tr>
          <tr><td class="label">Rute Disposisi</td><td class="val mono">${escapeHtml(t.originOffice)} &rarr; ${escapeHtml(t.destOffice)}${t.copyOffices ? ` (CC: ${escapeHtml(t.copyOffices)})` : ''}</td></tr>
          <tr><td class="label">Tanggal Entri</td><td class="val mono">${escapeHtml(t.entryDateFormatted)}</td></tr>
        </table>
      </div>
    </div>

    <div class="section-title">III. Pokok &amp; Uraian Pengaduan</div>
    <div style="margin-bottom:4px;font-size:10.5px;"><strong>Pokok Masalah:</strong> ${escapeHtml(t.summary)}</div>
    <div class="desc-box">${escapeHtml(t.description)}</div>

    <div id="a4-chronology-section">
      <div class="section-title">IV. Kronologi Riwayat Penanganan Tiket</div>
      <table class="history">
        <thead>
          <tr>
            <th class="center" style="width:24px;">No</th>
            <th style="width:105px;">Waktu Update</th>
            <th class="center" style="width:82px;">Status</th>
            <th class="center" style="width:84px;">Kantor Proses</th>
            <th>Catatan Penanganan</th>
            <th style="width:92px;">Petugas</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>

    <div class="signatures sig-3">
      <div class="sig-box">
        <div>Pelapor / Pelanggan,</div>
        <div class="sig-line">${escapeHtml(t.customerName)}</div>
        <div class="muted">${escapeHtml(t.sourceLabel)}</div>
      </div>
      <div class="sig-box">
        <div>Petugas Customer Service / Loket,</div>
        <div class="sig-line">${escapeHtml(t.createdBy)}</div>
        <div class="muted">Kantor: ${escapeHtml(t.originOffice)}</div>
      </div>
      <div class="sig-box">
        <div>Mengetahui, Pengawas Unit,</div>
        <div class="sig-line">( .................................. )</div>
        <div class="muted">PT Pos Indonesia (Persero)</div>
      </div>
    </div>

    <!-- Tear-off Customer Stub -->
    <div id="a4-tearoff-section" class="tear-off">
      <div class="tear-line"><span>&#9986; POTONG DI SINI &mdash; TANDA TERIMA FISIK PELANGGAN (SIMPAN SEBAGAI BUKTI SAH)</span></div>
      <div class="tear-card">
        <div>
          <div style="display:flex;align-items:center;gap:7px;margin-bottom:2px;">
            <strong style="font-size:11px;color:#0f172a;">PT POS INDONESIA (PERSERO)</strong>
            <span class="source-chip">${escapeHtml(t.sourceLabel)}</span>
          </div>
          <div class="mono" style="font-size:14px;font-weight:900;color:#1d4ed8;">${escapeHtml(t.id)}</div>
          <div style="font-size:9.8px;margin-top:2px;">
            Resi: <strong class="mono">${escapeHtml(t.shipmentNumber)}</strong> &bull;
            Pelapor: <strong>${escapeHtml(t.customerName)}</strong> &bull;
            Rute: <strong class="mono">${escapeHtml(t.originOffice)} &rarr; ${escapeHtml(t.destOffice)}</strong>
          </div>
          <div class="muted" style="margin-top:2px;">
            Target SLA: <strong>${escapeHtml(t.slaLabel)}</strong> &bull; Call Center: <strong>1500161</strong> &bull; Telegram: <strong>@cch_posind_ai_bot</strong>
          </div>
        </div>
        <div style="text-align:right;display:flex;flex-direction:column;align-items:flex-end;justify-content:center;">
          ${tearOffBarcode}
          <span class="muted mono" style="margin-top:2px;">${escapeHtml(t.entryDateFormatted)}</span>
        </div>
      </div>
    </div>

    <div class="pdp-footer">
      <strong>Kepatuhan UU PDP (UU No. 27 Tahun 2022):</strong> Dokumen ini memuat data pribadi pelanggan yang bersifat rahasia dan hanya digunakan untuk keperluan investigasi serta penyelesaian layanan PT Pos Indonesia (Persero).
    </div>
  </div>`
}

function buildCustomerReceiptBody(t, logoUrl, nowFormatted) {
  const ticketBarcode = generateBarcodeSvg(t.id, { height: 42, maxWidth: 270 })
  const resiBarcode =
    t.shipmentNumber && t.shipmentNumber !== '—'
      ? generateBarcodeSvg(t.shipmentNumber, { height: 28, maxWidth: 185 })
      : ''

  return `
  <div class="sheet sheet-receipt">
    <div class="brand-accent"></div>
    <div class="header" style="margin-bottom:12px;">
      <div class="brand">
        <img src="${escapeHtml(logoUrl)}" alt="PT Pos Indonesia" onerror="this.style.display='none'" />
        <div>
          <p class="brand-title">PT POS INDONESIA (PERSERO)</p>
          <p class="brand-sub">Tanda Terima Resmi Pengaduan Pelanggan (CCH Receipt)</p>
        </div>
      </div>
      <div class="doc-meta">
        <div class="source-chip">${escapeHtml(t.sourceLabel)}</div>
        <div style="margin-top:2px;">${escapeHtml(nowFormatted)} WIB</div>
      </div>
    </div>

    <div class="receipt-hero">
      <div class="ticket-id-label">NOMOR TIKET PENGADUAN RESMI</div>
      <div class="ticket-id" style="font-size:20px;margin:3px 0 7px;">${escapeHtml(t.id)}</div>
      <div style="display:flex;justify-content:center;margin-bottom:7px;">${ticketBarcode}</div>
      <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;align-items:center;">
        <span class="status-pill">${escapeHtml(t.statusCode)} — ${escapeHtml(t.statusDesc)}</span>
        <span class="sla-pill">Target SLA: ${escapeHtml(t.slaLabel)}</span>
      </div>
    </div>

    <table class="info-table receipt-table">
      <tr><td class="label">Tanggal Registrasi</td><td class="val mono">${escapeHtml(t.entryDateFormatted)}</td></tr>
      <tr><td class="label">Media / Sumber Laporan</td><td class="val"><strong>${escapeHtml(t.sourceLabel)}</strong></td></tr>
      <tr><td class="label">Nama Pelapor</td><td class="val"><strong>${escapeHtml(t.customerName)}</strong></td></tr>
      <tr><td class="label">Kontak Pelapor</td><td class="val mono">${escapeHtml(t.customerPhone)}</td></tr>
      <tr>
        <td class="label">Nomor Resi / Kiriman</td>
        <td class="val">
          <div class="mono" style="font-weight:800;color:#1d4ed8;">${escapeHtml(t.shipmentNumber)}</div>
          ${resiBarcode ? `<div style="margin-top:3px;">${resiBarcode}</div>` : ''}
        </td>
      </tr>
      <tr><td class="label">Rute Investigasi</td><td class="val mono">${escapeHtml(t.originOffice)} &rarr; ${escapeHtml(t.destOffice)}</td></tr>
      <tr><td class="label">Layanan / Kategori</td><td class="val">${escapeHtml(t.serviceLabel)} &bull; ${escapeHtml(t.typeLabel)}</td></tr>
      <tr><td class="label">Pokok Pengaduan</td><td class="val"><strong>${escapeHtml(t.summary)}</strong></td></tr>
      <tr><td class="label">Uraian Keluhan</td><td class="val" style="white-space:pre-wrap;">${escapeHtml(t.description)}</td></tr>
    </table>

    <div class="info-callout">
      <strong>Informasi untuk Pelanggan:</strong><br/>
      1. Mohon simpan tanda terima fisik ini sebagai bukti sah pelaporan pengaduan Anda.<br/>
      2. Tunjukkan <strong>Nomor Tiket</strong> di atas saat menanyakan perkembangan melalui Loket Kantor Pos, Call Center <strong>1500161</strong>, Telegram <strong>@cch_posind_ai_bot</strong>, atau WhatsApp resmi Pos Indonesia.<br/>
      3. Estimasi investigasi dan penyelesaian sesuai standar layanan Pos Indonesia adalah <strong>${escapeHtml(t.slaLabel)}</strong>.
    </div>

    <div class="signatures">
      <div class="sig-box">
        <div>Pelapor / Pelanggan,</div>
        <div class="sig-line">${escapeHtml(t.customerName)}</div>
        <div class="muted">Tanda tangan &amp; Nama Jelas</div>
      </div>
      <div class="sig-box">
        <div>Petugas Penerima Laporan,</div>
        <div class="sig-line">${escapeHtml(t.createdBy)}</div>
        <div class="muted">Kantor: ${escapeHtml(t.originOffice)}</div>
      </div>
    </div>

    <div class="pdp-footer">
      <strong>Perlindungan Data Pribadi (UU No. 27/2022):</strong> Data pribadi Anda dilindungi dan hanya diproses untuk keperluan investigasi penyelesaian kiriman PT Pos Indonesia (Persero).
    </div>
  </div>`
}

function buildThermal80mmBody(t, logoUrl, nowFormatted) {
  const ticketBarcode = generateBarcodeSvg(t.id, { height: 38, maxWidth: 255 })

  return `
  <div class="sheet sheet-thermal">
    <div style="text-align:center;margin-bottom:8px;">
      <img src="${escapeHtml(logoUrl)}" alt="PT Pos Indonesia" style="height:28px;margin:0 auto 4px;display:block;" onerror="this.style.display='none'" />
      <div style="font-weight:900;font-size:13px;letter-spacing:0.4px;">PT POS INDONESIA (PERSERO)</div>
      <div style="font-size:10px;">BUKTI TIKET PENGADUAN (CCH)</div>
      <div style="font-size:9.5px;margin-top:2px;">Kantor: ${escapeHtml(t.originOffice)}</div>
    </div>

    <div class="thermal-sep"></div>

    <div style="text-align:center;margin:6px 0;">
      <div style="font-size:9.5px;font-weight:700;letter-spacing:0.5px;">NOMOR TIKET PENGADUAN</div>
      <div class="mono" style="font-size:13.5px;font-weight:900;margin:3px 0 5px;word-break:break-all;">${escapeHtml(t.id)}</div>
      <div style="display:flex;justify-content:center;">${ticketBarcode}</div>
    </div>

    <div class="thermal-sep"></div>

    <table class="thermal-table">
      <tr><td>Tanggal</td><td class="mono">${escapeHtml(t.entryDateFormatted)}</td></tr>
      <tr><td>Media</td><td><strong>${escapeHtml(t.sourceLabel)}</strong></td></tr>
      <tr><td>Kategori</td><td>${escapeHtml(t.typeLabel)}</td></tr>
      <tr><td>Status</td><td><strong>${escapeHtml(t.statusCode)} (${escapeHtml(t.statusDesc)})</strong></td></tr>
      <tr><td>No. Resi</td><td class="mono"><strong>${escapeHtml(t.shipmentNumber)}</strong></td></tr>
      <tr><td>Rute</td><td class="mono">${escapeHtml(t.originOffice)} &rarr; ${escapeHtml(t.destOffice)}</td></tr>
      <tr><td>Pelapor</td><td>${escapeHtml(t.customerName)}</td></tr>
      <tr><td>Kontak</td><td class="mono">${escapeHtml(t.customerPhone)}</td></tr>
      <tr><td>Petugas</td><td>${escapeHtml(t.createdBy)}</td></tr>
      <tr><td>Est. SLA</td><td><strong>${escapeHtml(t.slaLabel)}</strong></td></tr>
    </table>

    <div class="thermal-sep"></div>

    <div style="font-size:10px;margin:6px 0;">
      <div style="font-weight:800;margin-bottom:2px;">POKOK KELUHAN:</div>
      <div style="word-break:break-word;">${escapeHtml(t.summary)}</div>
    </div>

    <div class="thermal-sep"></div>

    <div style="text-align:center;font-size:9.5px;line-height:1.4;margin-top:6px;">
      <strong>SIMPAN STRUK INI SEBAGAI BUKTI SAH</strong><br/>
      Lacak progres via Loket Pos / Call Center 1500161<br/>
      Telegram: @cch_posind_ai_bot<br/>
      <span style="font-size:8.5px;color:#475569;">Dicetak: ${escapeHtml(nowFormatted)} WIB<br/>Dilindungi UU PDP (UU No. 27/2022)</span>
    </div>
  </div>`
}

/**
 * Generates an official PT Pos Indonesia (Persero) CCH Complaint Ticket print layout
 * supporting 3 physical formats:
 *   - 'a4_official'      : Full 1-page A4 operational sheet + chronology + tear-off customer stub
 *   - 'customer_receipt' : Clean physical receipt for Walk-In & all channels
 *   - 'thermal_80mm'     : Compact 80mm thermal counter receipt for Walk-In loket printers
 */
export function printTicketDocument(detail, historyItems = [], options = {}) {
  if (!detail) return

  const initialFormat = ['a4_official', 'customer_receipt', 'thermal_80mm'].includes(options.format)
    ? options.format
    : 'a4_official'
  const autoPrint = options.autoPrint !== false

  const printWindow = window.open('', '_blank', 'width=980,height=860')
  if (!printWindow) {
    window.print()
    return
  }

  const nowFormatted = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date())

  const logoUrl = `${window.location.origin}/posind_logo_navy.png`
  const t = normalizeTicketData(detail)

  const a4Html = buildA4OfficialBody(t, historyItems, logoUrl, nowFormatted)
  const receiptHtml = buildCustomerReceiptBody(t, logoUrl, nowFormatted)
  const thermalHtml = buildThermal80mmBody(t, logoUrl, nowFormatted)

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Tiket Pengaduan CCH - ${escapeHtml(t.id)}</title>
  <style id="dynamic-page-style">
    @page { size: ${initialFormat === 'thermal_80mm' ? '80mm auto; margin: 3mm' : 'A4 portrait; margin: 7mm 9mm'}; }
  </style>
  <style>
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: 'Segoe UI', Arial, Helvetica, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 0;
      font-size: 10.5px;
      line-height: 1.38;
      background: #e2e8f0;
    }
    .preview-toolbar {
      position: sticky;
      top: 0;
      z-index: 50;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 9px 16px;
      background: #0f172a;
      color: #f8fafc;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.25);
    }
    .toolbar-left { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .mode-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
    .mode-btn {
      background: #1e293b;
      color: #cbd5e1;
      border: 1px solid #334155;
      padding: 6px 11px;
      border-radius: 7px;
      font-weight: 600;
      font-size: 11px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .mode-btn:hover { background: #334155; color: #ffffff; }
    .mode-btn.active { background: #ea580c; border-color: #fb923c; color: #ffffff; }
    .a4-toggles {
      display: flex;
      align-items: center;
      gap: 10px;
      padding-left: 8px;
      border-left: 1px solid #334155;
      font-size: 11px;
      color: #cbd5e1;
    }
    .a4-toggles label {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      user-select: none;
    }
    .a4-toggles input[type="checkbox"] { accent-color: #ea580c; cursor: pointer; }
    .toolbar-actions { display: flex; align-items: center; gap: 8px; }
    .print-tip { font-size: 10px; color: #94a3b8; }
    .btn-print {
      background: #2563eb;
      color: #ffffff;
      border: none;
      padding: 7px 14px;
      border-radius: 7px;
      font-weight: 700;
      cursor: pointer;
      font-size: 11.5px;
    }
    .btn-print:hover { background: #1d4ed8; }
    .btn-close {
      background: #334155;
      color: #f1f5f9;
      border: 1px solid #475569;
      padding: 7px 12px;
      border-radius: 7px;
      font-weight: 600;
      cursor: pointer;
      font-size: 11.5px;
    }
    .preview-stage { padding: 18px 14px 32px; display: flex; justify-content: center; }
    .mode-panel { display: none; width: 100%; justify-content: center; }
    .mode-panel.active { display: flex; }

    .sheet {
      background: #ffffff;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.14);
      border-radius: 6px;
      position: relative;
      overflow: hidden;
    }
    .sheet-a4 { width: 100%; max-width: 790px; padding: 16px 22px 14px; }
    .sheet-receipt { width: 100%; max-width: 620px; padding: 20px 24px 18px; }
    .sheet-thermal {
      width: 302px;
      padding: 14px 14px 18px;
      font-size: 10.5px;
      line-height: 1.38;
    }

    .brand-accent {
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 5px;
      background: linear-gradient(90deg, #ea580c 0%, #f97316 40%, #1d4ed8 100%);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 7px;
      margin-bottom: 10px;
      gap: 10px;
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand img { height: 34px; width: auto; object-fit: contain; }
    .brand-title { font-size: 14.5px; font-weight: 800; letter-spacing: 0.3px; margin: 0; color: #0f172a; }
    .brand-sub { font-size: 9.8px; color: #475569; margin: 1px 0 0; }
    .doc-meta { text-align: right; font-size: 9.5px; color: #334155; }
    .doc-meta strong { color: #0f172a; font-size: 10px; }
    .source-chip {
      display: inline-block;
      margin: 2px 0;
      padding: 1.5px 7px;
      border-radius: 999px;
      background: #fff7ed;
      color: #c2410c;
      border: 1px solid #fdba74;
      font-weight: 800;
      font-size: 9.5px;
    }
    .ticket-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      background: #f8fafc;
      border: 1.5px solid #cbd5e1;
      border-left: 5px solid #ea580c;
      border-radius: 6px;
      padding: 8px 12px;
      margin-bottom: 10px;
    }
    .receipt-hero {
      text-align: center;
      background: #f8fafc;
      border: 1.5px solid #cbd5e1;
      border-top: 4px solid #ea580c;
      border-radius: 8px;
      padding: 12px 14px;
      margin-bottom: 12px;
    }
    .ticket-id-label { font-size: 9px; font-weight: 800; text-transform: uppercase; color: #64748b; letter-spacing: 0.5px; }
    .ticket-id { font-family: Consolas, 'Courier New', monospace; font-size: 16px; font-weight: 900; color: #1d4ed8; margin-top: 1px; }
    .barcode-wrap { max-width: 235px; }
    .status-pill {
      display: inline-block;
      padding: 2.5px 9px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 800;
      background: #e0f2fe;
      color: #0369a1;
      border: 1px solid #7dd3fc;
    }
    .sla-pill {
      display: inline-block;
      padding: 2.5px 9px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 800;
      background: #ecfdf5;
      color: #047857;
      border: 1px solid #6ee7b7;
    }
    .section-title {
      font-size: 9.8px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.45px;
      color: #1e293b;
      background: #f1f5f9;
      padding: 4px 8px;
      border-left: 3px solid #1d4ed8;
      margin: 8px 0 5px;
    }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .info-table { width: 100%; border-collapse: collapse; font-size: 10px; }
    .info-table td { padding: 3px 5px; vertical-align: top; border-bottom: 1px solid #e2e8f0; }
    .info-table td.label { width: 37%; color: #475569; font-weight: 600; }
    .info-table td.val { color: #0f172a; font-weight: 500; }
    .receipt-table { font-size: 10.5px; }
    .receipt-table td { padding: 5px 7px; }
    .desc-box {
      border: 1px solid #cbd5e1;
      border-radius: 5px;
      padding: 6px 9px;
      background: #ffffff;
      white-space: pre-wrap;
      min-height: 30px;
      font-size: 10px;
    }
    .info-callout {
      margin-top: 10px;
      padding: 9px 11px;
      border-radius: 6px;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      color: #1e3a8a;
      font-size: 10px;
      line-height: 1.45;
    }
    table.history { width: 100%; border-collapse: collapse; margin-top: 4px; font-size: 9.3px; }
    table.history thead { display: table-header-group; }
    table.history tr { page-break-inside: avoid; }
    table.history th, table.history td { border: 1px solid #cbd5e1; padding: 3.5px 5px; vertical-align: top; text-align: left; }
    table.history th {
      background: #0f172a;
      color: #ffffff;
      font-weight: 700;
      font-size: 8.8px;
      text-transform: uppercase;
      border-color: #0f172a;
    }
    .mono { font-family: Consolas, 'Courier New', monospace; }
    .center { text-align: center !important; }
    .muted { color: #64748b; font-size: 9px; }
    .signatures {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-top: 12px;
      page-break-inside: avoid;
    }
    .signatures.sig-3 { grid-template-columns: 1fr 1fr 1fr; gap: 14px; }
    .sig-box { text-align: center; font-size: 9.8px; }
    .sig-line { margin-top: 30px; border-top: 1px solid #334155; padding-top: 3px; font-weight: 700; }

    .tear-off { margin-top: 12px; page-break-inside: avoid; }
    .tear-line {
      position: relative;
      text-align: center;
      border-top: 1.5px dashed #64748b;
      margin-bottom: 7px;
    }
    .tear-line span {
      position: relative;
      top: -8px;
      background: #ffffff;
      padding: 0 7px;
      font-size: 8.5px;
      font-weight: 800;
      letter-spacing: 0.35px;
      color: #475569;
    }
    .tear-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      border: 1.5px solid #cbd5e1;
      border-left: 4px solid #1d4ed8;
      border-radius: 5px;
      padding: 7px 10px;
      background: #f8fafc;
    }

    .thermal-sep { border-top: 1px dashed #334155; margin: 6px 0; }
    .thermal-table { width: 100%; border-collapse: collapse; font-size: 10px; }
    .thermal-table td { padding: 2px 0; vertical-align: top; }
    .thermal-table td:first-child { width: 34%; color: #475569; }
    .thermal-table td:last-child { text-align: right; word-break: break-word; }

    .pdp-footer {
      margin-top: 9px;
      padding-top: 5px;
      border-top: 1px dashed #94a3b8;
      font-size: 8.5px;
      color: #475569;
      page-break-inside: avoid;
    }

    .hidden-section { display: none !important; }

    @media print {
      body { background: #ffffff !important; }
      .preview-toolbar { display: none !important; }
      .preview-stage { padding: 0 !important; display: block !important; }
      .mode-panel.active { display: block !important; }
      .sheet { box-shadow: none !important; border-radius: 0 !important; margin: 0 auto !important; }
      .sheet-a4 { max-width: 100% !important; padding: 8px 2px 2px !important; }
      .sheet-receipt { max-width: 100% !important; padding: 10px 4px 4px !important; }
      .sheet-thermal { width: 72mm !important; padding: 2mm 1mm !important; }
    }
  </style>
</head>
<body>
  <div class="preview-toolbar">
    <div class="toolbar-left">
      <div class="mode-tabs">
        <button type="button" class="mode-btn ${initialFormat === 'a4_official' ? 'active' : ''}" data-mode="a4_official" onclick="switchMode('a4_official')">&#128196; A4 Resmi + Sobekan</button>
        <button type="button" class="mode-btn ${initialFormat === 'customer_receipt' ? 'active' : ''}" data-mode="customer_receipt" onclick="switchMode('customer_receipt')">&#127915; Tanda Terima Pelanggan</button>
        <button type="button" class="mode-btn ${initialFormat === 'thermal_80mm' ? 'active' : ''}" data-mode="thermal_80mm" onclick="switchMode('thermal_80mm')">&#129534; Struk Loket (80mm)</button>
      </div>
      <div id="a4-toggles-bar" class="a4-toggles" style="display:${initialFormat === 'a4_official' ? 'flex' : 'none'};">
        <label><input type="checkbox" checked onchange="toggleSection('a4-tearoff-section', this.checked)" /> Sobekan Pelanggan</label>
        <label><input type="checkbox" checked onchange="toggleSection('a4-chronology-section', this.checked)" /> Kronologi Tiket</label>
      </div>
    </div>
    <div class="toolbar-actions">
      <span class="print-tip">Tip: Matikan &ldquo;Headers &amp; footers&rdquo; di dialog Print</span>
      <button type="button" class="btn-print" onclick="window.print()">&#128424; Cetak / Simpan PDF</button>
      <button type="button" class="btn-close" onclick="window.close()">Tutup</button>
    </div>
  </div>

  <div class="preview-stage">
    <div id="panel-a4_official" class="mode-panel ${initialFormat === 'a4_official' ? 'active' : ''}">${a4Html}</div>
    <div id="panel-customer_receipt" class="mode-panel ${initialFormat === 'customer_receipt' ? 'active' : ''}">${receiptHtml}</div>
    <div id="panel-thermal_80mm" class="mode-panel ${initialFormat === 'thermal_80mm' ? 'active' : ''}">${thermalHtml}</div>
  </div>

  <script>
    function switchMode(mode) {
      var panels = document.querySelectorAll('.mode-panel');
      for (var i = 0; i < panels.length; i++) {
        panels[i].classList.remove('active');
      }
      var target = document.getElementById('panel-' + mode);
      if (target) target.classList.add('active');

      var btns = document.querySelectorAll('.mode-btn');
      for (var j = 0; j < btns.length; j++) {
        btns[j].classList.toggle('active', btns[j].getAttribute('data-mode') === mode);
      }

      var togglesBar = document.getElementById('a4-toggles-bar');
      if (togglesBar) {
        togglesBar.style.display = mode === 'a4_official' ? 'flex' : 'none';
      }

      var pageStyle = document.getElementById('dynamic-page-style');
      if (pageStyle) {
        pageStyle.textContent = mode === 'thermal_80mm'
          ? '@page { size: 80mm auto; margin: 3mm; }'
          : '@page { size: A4 portrait; margin: 7mm 9mm; }';
      }
    }

    function toggleSection(id, visible) {
      var el = document.getElementById(id);
      if (el) {
        el.classList.toggle('hidden-section', !visible);
      }
    }
  </script>
</body>
</html>`

  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
  printWindow.focus()

  if (autoPrint) {
    setTimeout(() => {
      try {
        printWindow.print()
      } catch {
        // User can also click the Cetak button in toolbar
      }
    }, 380)
  }
}
