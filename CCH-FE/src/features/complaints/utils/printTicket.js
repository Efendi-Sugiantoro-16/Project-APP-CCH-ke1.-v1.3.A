import { formatDateTime } from '../format.js'

function escapeHtml(value) {
  return String(value ?? '—')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Generates an official PT Pos Indonesia (Persero) CCH Complaint Ticket print layout
 * in a clean print-ready window without sidebar or interactive controls.
 */
export function printTicketDocument(detail, historyItems = []) {
  if (!detail) return

  const printWindow = window.open('', '_blank', 'width=900,height=780')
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

  const rowsHtml =
    Array.isArray(historyItems) && historyItems.length > 0
      ? historyItems
          .map(
            (item, idx) => `
          <tr>
            <td class="center">${idx + 1}</td>
            <td class="mono">${escapeHtml(formatDateTime(item.updated_at || item.created_at))}</td>
            <td class="center"><strong>${escapeHtml(item.status_code || '—')}</strong><br/><span class="muted">${escapeHtml(item.status_description || '')}</span></td>
            <td class="mono">${escapeHtml(item.origin_office_code || '—')} &rarr; ${escapeHtml(item.target_office_code || '—')}</td>
            <td>${escapeHtml(item.description || '—')}</td>
            <td>${escapeHtml(item.updated_by || '—')}</td>
          </tr>
        `,
          )
          .join('')
      : `<tr><td colspan="6" class="center muted">Belum ada riwayat mutasi status tercatat.</td></tr>`

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Tiket Pengaduan CCH - ${escapeHtml(detail.id)}</title>
  <style>
    @page { size: A4 portrait; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Arial, Helvetica, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 0;
      font-size: 11.5px;
      line-height: 1.45;
      background: #ffffff;
    }
    .sheet { max-width: 780px; margin: 0 auto; padding: 8px 4px; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 3px solid #0f172a;
      padding-bottom: 12px;
      margin-bottom: 16px;
    }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand img { height: 42px; width: auto; object-fit: contain; }
    .brand-title { font-size: 16px; font-weight: 800; letter-spacing: 0.3px; margin: 0; color: #0f172a; }
    .brand-sub { font-size: 10.5px; color: #475569; margin: 2px 0 0; }
    .doc-meta { text-align: right; font-size: 10.5px; color: #334155; }
    .doc-meta strong { color: #0f172a; font-size: 11px; }
    .ticket-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #f8fafc;
      border: 1.5px solid #cbd5e1;
      border-left: 5px solid #ea580c;
      border-radius: 6px;
      padding: 12px 16px;
      margin-bottom: 16px;
    }
    .ticket-id-label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748b; letter-spacing: 0.6px; }
    .ticket-id { font-family: Consolas, 'Courier New', monospace; font-size: 18px; font-weight: 900; color: #1d4ed8; margin-top: 2px; }
    .status-pill {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 10.5px;
      font-weight: 800;
      background: #e0f2fe;
      color: #0369a1;
      border: 1px solid #7dd3fc;
    }
    .section-title {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #1e293b;
      background: #f1f5f9;
      padding: 6px 10px;
      border-left: 3px solid #1d4ed8;
      margin: 14px 0 8px;
    }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .info-table { width: 100%; border-collapse: collapse; }
    .info-table td { padding: 4px 6px; vertical-align: top; border-bottom: 1px solid #e2e8f0; }
    .info-table td.label { width: 38%; color: #475569; font-weight: 600; }
    .info-table td.val { color: #0f172a; font-weight: 500; }
    .desc-box {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 10px 12px;
      background: #ffffff;
      white-space: pre-wrap;
      min-height: 52px;
    }
    table.history { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 10.5px; }
    table.history th, table.history td { border: 1px solid #cbd5e1; padding: 6px 7px; vertical-align: top; text-align: left; }
    table.history th { background: #0f172a; color: #ffffff; font-weight: 700; font-size: 10px; text-transform: uppercase; }
    .mono { font-family: Consolas, 'Courier New', monospace; }
    .center { text-align: center !important; }
    .muted { color: #64748b; font-size: 9.5px; }
    .signatures {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      margin-top: 26px;
      page-break-inside: avoid;
    }
    .sig-box { text-align: center; }
    .sig-line { margin-top: 56px; border-top: 1px solid #334155; padding-top: 4px; font-weight: 700; }
    .pdp-footer {
      margin-top: 18px;
      padding-top: 8px;
      border-top: 1px dashed #94a3b8;
      font-size: 9.5px;
      color: #475569;
    }
    .print-toolbar {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-bottom: 14px;
      padding-bottom: 10px;
      border-bottom: 1px solid #e2e8f0;
    }
    .btn-print {
      background: #1d4ed8;
      color: #fff;
      border: none;
      padding: 7px 14px;
      border-radius: 6px;
      font-weight: 700;
      cursor: pointer;
      font-size: 12px;
    }
    .btn-close {
      background: #f1f5f9;
      color: #334155;
      border: 1px solid #cbd5e1;
      padding: 7px 14px;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      font-size: 12px;
    }
    @media print {
      .print-toolbar { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="print-toolbar">
      <button class="btn-print" onclick="window.print()">Cetak / Simpan PDF</button>
      <button class="btn-close" onclick="window.close()">Tutup</button>
    </div>

    <div class="header">
      <div class="brand">
        <img src="${escapeHtml(logoUrl)}" alt="PT Pos Indonesia" onerror="this.style.display='none'" />
        <div>
          <p class="brand-title">PT POS INDONESIA (PERSERO)</p>
          <p class="brand-sub">Customer Complaint Handling (CCH) — Lembar Tiket Pengaduan Resmi</p>
        </div>
      </div>
      <div class="doc-meta">
        <div><strong>DOKUMEN OPERASIONAL CCH</strong></div>
        <div>Dicetak: ${escapeHtml(nowFormatted)} WIB</div>
      </div>
    </div>

    <div class="ticket-banner">
      <div>
        <div class="ticket-id-label">Nomor Tiket Pengaduan</div>
        <div class="ticket-id">${escapeHtml(detail.id)}</div>
        <div class="muted">No. Resi / Connote: <strong class="mono" style="color:#0f172a;">${escapeHtml(detail.shipment_number || '—')}</strong></div>
      </div>
      <div style="text-align:right;">
        <div class="ticket-id-label" style="margin-bottom:4px;">Status Terkini</div>
        <span class="status-pill">${escapeHtml(detail.status_code || '—')} — ${escapeHtml(detail.status_description || 'Aktif')}</span>
      </div>
    </div>

    <div class="grid-2">
      <div>
        <div class="section-title">I. Data Pelapor / Pelanggan</div>
        <table class="info-table">
          <tr><td class="label">Nama Pelapor</td><td class="val"><strong>${escapeHtml(detail.customer_name || '—')}</strong></td></tr>
          <tr><td class="label">No. Telepon / HP</td><td class="val mono">${escapeHtml(detail.customer_phone || '—')}</td></tr>
          <tr><td class="label">Email</td><td class="val">${escapeHtml(detail.customer_email || '—')}</td></tr>
          <tr><td class="label">Alamat</td><td class="val">${escapeHtml(detail.customer_address || '—')}</td></tr>
        </table>
      </div>
      <div>
        <div class="section-title">II. Informasi Kiriman & Routing</div>
        <table class="info-table">
          <tr><td class="label">No. Resi / Kiriman</td><td class="val mono"><strong>${escapeHtml(detail.shipment_number || '—')}</strong></td></tr>
          <tr><td class="label">Layanan / Jenis</td><td class="val">${escapeHtml(detail.shipping_service_name || detail.shipment_type_code || '—')} / ${escapeHtml(detail.complaint_type_name || detail.complaint_type_code || '—')}</td></tr>
          <tr><td class="label">Kantor Asal &rarr; Tujuan</td><td class="val mono">${escapeHtml(detail.origin_office_code || '—')} &rarr; ${escapeHtml(detail.target_office_code || '—')}</td></tr>
          <tr><td class="label">Tanggal Entri</td><td class="val mono">${escapeHtml(formatDateTime(detail.created_at || detail.entry_date))}</td></tr>
        </table>
      </div>
    </div>

    <div class="section-title">III. Pokok & Uraian Pengaduan</div>
    <div style="margin-bottom:6px;"><strong>Pokok Masalah:</strong> ${escapeHtml(detail.summary || '—')}</div>
    <div class="desc-box">${escapeHtml(detail.description || 'Tidak ada uraian tambahan.')}</div>

    <div class="section-title">IV. Kronologi Riwayat Penanganan (cchentrimas)</div>
    <table class="history">
      <thead>
        <tr>
          <th class="center" style="width:28px;">No</th>
          <th style="width:125px;">Waktu Update</th>
          <th class="center" style="width:95px;">Status</th>
          <th style="width:110px;">Rute Kantor</th>
          <th>Catatan Penanganan</th>
          <th style="width:105px;">Petugas</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="signatures">
      <div class="sig-box">
        <div>Petugas Customer Service / Verifikator,</div>
        <div class="sig-line">${escapeHtml(detail.created_by || 'Petugas CCH')}</div>
        <div class="muted">Kantor: ${escapeHtml(detail.origin_office_code || '—')}</div>
      </div>
      <div class="sig-box">
        <div>Mengetahui, Pengawas / Kepala Unit,</div>
        <div class="sig-line">( ................................................ )</div>
        <div class="muted">PT Pos Indonesia (Persero)</div>
      </div>
    </div>

    <div class="pdp-footer">
      <strong>Kepatuhan UU PDP (UU No. 27 Tahun 2022):</strong> Dokumen ini memuat data pribadi pelanggan yang bersifat rahasia dan hanya digunakan untuk keperluan investigasi serta penyelesaian layanan PT Pos Indonesia (Persero). Dilarang menyebarluaskan kepada pihak yang tidak berwenang.
    </div>
  </div>
</body>
</html>`

  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
  printWindow.focus()
  setTimeout(() => {
    try {
      printWindow.print()
    } catch {
      // User can also click the Cetak button in toolbar
    }
  }, 350)
}

