import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Building2, Loader2, Package, Printer } from 'lucide-react'
import { AuthContext } from '../../auth/auth-context.js'
import { complaintApi } from '../api/complaintApi.js'
import { StatusBadge } from './StatusBadge.jsx'
import { DataTable } from '../../../shared/ui/DataTable.jsx'
import { formatDateTime } from '../format.js'
import { complaintDetailPath } from '../complaintPath.js'
import { printTicketDocument } from '../utils/printTicket.js'

/**
 * Link to a ticket detail page.
 *
 * The route is derived from the ticket status (not from the list variant) so a
 * ticket that was closed from within an "open" list still links to the
 * completed detail route instead of returning 404.
 */
function TicketLink({ item, variant }) {
  const href = complaintDetailPath(item, { fallback: variant === 'closed' ? 'completed' : 'open' })
  return (
    <Link
      to={href}
      className="mono inline-flex items-center gap-1.5 font-semibold text-blue-600 transition hover:text-blue-700"
    >
      {item.id || item.complaint_id}
      <ArrowRight size={13} />
    </Link>
  )
}

/**
 * Complaint list table for the workspace. Supports the open/closed/derived
 * list variants; detail links point at the matching detail route and each row
 * includes a 1-click physical print button (Walk-In / A4 / Thermal 80mm).
 */
export function ComplaintTable({ items, variant = 'open', title }) {
  const { token } = useContext(AuthContext)
  const [printingId, setPrintingId] = useState('')

  async function handleQuickPrint(item) {
    const ticketId = item.id || item.complaint_id
    if (!ticketId) return
    setPrintingId(ticketId)
    try {
      const isClosed = String(item.status_code || item.latest_status_code) === '109' || variant === 'closed'
      const detailGetter = isClosed ? complaintApi.getCompletedDetail : complaintApi.getOpenDetail
      const historyGetter = isClosed ? complaintApi.listCompletedHistory : complaintApi.listOpenHistory

      let fullDetail = item
      let historyItems = []
      if (token) {
        const [dRes, hRes] = await Promise.allSettled([
          detailGetter(token, ticketId),
          historyGetter(token, ticketId, { limit: 100 }),
        ])
        if (dRes.status === 'fulfilled' && dRes.value) {
          fullDetail = dRes.value
        }
        if (hRes.status === 'fulfilled' && Array.isArray(hRes.value)) {
          historyItems = hRes.value
        }
      }
      printTicketDocument(fullDetail, historyItems, { format: 'customer_receipt', autoPrint: false })
    } catch {
      printTicketDocument(item, [], { format: 'customer_receipt', autoPrint: false })
    } finally {
      setPrintingId('')
    }
  }

  const columns = [
    {
      key: 'id',
      header: 'ID tiket',
      render: (item) => <TicketLink item={item} variant={variant} />,
    },
    {
      key: 'summary',
      header: 'Ringkasan',
      className: 'max-w-xs',
      render: (item) => <span className="line-clamp-2 text-slate-600">{item.summary || '—'}</span>,
    },
    {
      key: 'office',
      header: 'Asal → tujuan',
      render: (item) => {
        const origin = item.origin_office_code || item.origin_office_update_code
        const destination = item.destination_office_code || item.shipment_destination_office_code
        return (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-slate-600">
            <Building2 size={14} className="text-slate-400" />
            {origin || '—'}
            {destination ? ` → ${destination}` : ''}
          </span>
        )
      },
    },
    {
      key: 'shipment',
      header: 'Kiriman',
      render: (item) => (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-slate-600">
          <Package size={14} className="text-slate-400" />
          {item.shipment_number || '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      className: 'text-center',
      render: (item) => (
        <div className="flex justify-center">
          <StatusBadge code={item.status_code || item.latest_status_code} />
        </div>
      ),
    },
    {
      key: 'since',
      header: 'Status sejak',
      render: (item) => (
        <span className="whitespace-nowrap text-xs text-slate-500">
          {formatDateTime(item.status_date || item.latest_status_at)}
        </span>
      ),
    },
    {
      key: 'print',
      header: 'Cetak',
      className: 'text-center',
      render: (item) => {
        const ticketId = item.id || item.complaint_id
        const isBusy = printingId === ticketId
        return (
          <div className="flex justify-center">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleQuickPrint(item)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-blue-200 bg-blue-50/70 text-blue-700 hover:bg-blue-100 hover:border-blue-300 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              title="Cetak Bukti Fisik / Lembar Tiket Resmi (A4 / Tanda Terima / Struk 80mm)"
            >
              {isBusy ? <Loader2 size={13} className="animate-spin" /> : <Printer size={13} />}
              <span>Cetak</span>
            </button>
          </div>
        )
      },
    },
  ]

  return (
    <DataTable
      columns={columns}
      rows={items}
      rowKey={(item) => item.id || item.complaint_id}
      emptyMessage={`Tidak ada tiket ${title || 'untuk tampilan ini'}.`}
    />
  )
}
