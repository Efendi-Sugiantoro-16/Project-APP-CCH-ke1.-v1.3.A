import { useEffect, useState, useRef } from 'react'

/**
 * useRealtimeComplaints hook
 *
 * Mendengarkan Server-Sent Events (SSE) dari Go Fiber backend (/api/v1/events/stream).
 * Saat terjadi mutasi tiket (TICKET_UPDATED, TICKET_CREATED, TICKET_DELETED):
 * - Memanggil onEvent(data, eventType) secara reaktif jika tiket cocok atau jika mendengarkan global.
 * - Mengembalikan status koneksi 'isConnected' dan 'lastEvent'.
 * - Dilengkapi auto-reconnect cerdas jika koneksi internet sempat goyang.
 */
export function useRealtimeComplaints({ ticketId = null, onEvent = null } = {}) {
  const [isConnected, setIsConnected] = useState(false)
  const [lastEvent, setLastEvent] = useState(null)
  const onEventRef = useRef(onEvent)

  useEffect(() => {
    onEventRef.current = onEvent
  })

  useEffect(() => {
    let eventSource = null
    let reconnectTimeout = null
    let isDisposed = false

    function connect() {
      if (isDisposed) return

      try {
        eventSource = new EventSource('/api/v1/events/stream')

        eventSource.onopen = () => {
          if (!isDisposed) {
            setIsConnected(true)
          }
        }

        eventSource.addEventListener('connected', () => {
          if (!isDisposed) {
            setIsConnected(true)
          }
        })

        const handleTicketEvent = (eventType) => (e) => {
          if (isDisposed) return
          try {
            const data = JSON.parse(e.data)
            setLastEvent(data)
            // Jika hook mengawasi spesifik tiket tertentu atau mendengarkan global
            if (!ticketId || data.ticket_id === ticketId) {
              if (onEventRef.current) {
                onEventRef.current(data, eventType)
              }
            }
          } catch {
            // Ignore parse errors on heartbeat
          }
        }

        eventSource.addEventListener('TICKET_UPDATED', handleTicketEvent('TICKET_UPDATED'))
        eventSource.addEventListener('TICKET_CREATED', handleTicketEvent('TICKET_CREATED'))
        eventSource.addEventListener('TICKET_DELETED', handleTicketEvent('TICKET_DELETED'))

        eventSource.onerror = () => {
          if (!isDisposed) {
            setIsConnected(false)
            if (eventSource) {
              eventSource.close()
              eventSource = null
            }
            // Auto reconnect setelah 4 detik
            reconnectTimeout = setTimeout(connect, 4000)
          }
        }
      } catch {
        if (!isDisposed) {
          setIsConnected(false)
          reconnectTimeout = setTimeout(connect, 4000)
        }
      }
    }

    connect()

    return () => {
      isDisposed = true
      if (reconnectTimeout) clearTimeout(reconnectTimeout)
      if (eventSource) {
        eventSource.close()
      }
    }
  }, [ticketId])

  return { isConnected, lastEvent }
}

