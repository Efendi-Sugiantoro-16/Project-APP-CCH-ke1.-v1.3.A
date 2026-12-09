package events

import (
	"sync"
	"time"
)

type RealtimeEvent struct {
	Type      string         `json:"type"`      // "TICKET_UPDATED", "TICKET_CREATED", "TICKET_DELETED", "HEARTBEAT"
	TicketID  string         `json:"ticket_id"` // e.g. "40005CC2026111913591737"
	Status    string         `json:"status"`    // e.g. "102", "109"
	Office    string         `json:"office"`    // e.g. "40005CC"
	Message   string         `json:"message"`   // Human-readable summary
	Timestamp string         `json:"timestamp"` // ISO8601
	Payload   map[string]any `json:"payload,omitempty"`
}

type Hub struct {
	clients    map[chan RealtimeEvent]bool
	clientsMu  sync.RWMutex
	broadcast  chan RealtimeEvent
	register   chan chan RealtimeEvent
	unregister chan chan RealtimeEvent
}

var (
	globalHub *Hub
	once      sync.Once
)

func GetHub() *Hub {
	once.Do(func() {
		globalHub = &Hub{
			clients:    make(map[chan RealtimeEvent]bool),
			broadcast:  make(chan RealtimeEvent, 256),
			register:   make(chan chan RealtimeEvent),
			unregister: make(chan chan RealtimeEvent),
		}
		go globalHub.run()
	})
	return globalHub
}

func (h *Hub) run() {
	for {
		select {
		case client := <-h.register:
			h.clientsMu.Lock()
			h.clients[client] = true
			h.clientsMu.Unlock()

		case client := <-h.unregister:
			h.clientsMu.Lock()
			if _, ok := h.clients[client]; ok {
				delete(h.clients, client)
				close(client)
			}
			h.clientsMu.Unlock()

		case event := <-h.broadcast:
			h.clientsMu.RLock()
			for client := range h.clients {
				select {
				case client <- event:
				default:
					// Skip slow client buffer to prevent blocking the hub
				}
			}
			h.clientsMu.RUnlock()
		}
	}
}

func (h *Hub) Register(ch chan RealtimeEvent) {
	h.register <- ch
}

func (h *Hub) Unregister(ch chan RealtimeEvent) {
	h.unregister <- ch
}

func (h *Hub) Broadcast(event RealtimeEvent) {
	if event.Timestamp == "" {
		event.Timestamp = time.Now().Format(time.RFC3339)
	}
	select {
	case h.broadcast <- event:
	default:
	}
}

func BroadcastTicketUpdate(ticketID, status, office, message string, payload map[string]any) {
	GetHub().Broadcast(RealtimeEvent{
		Type:      "TICKET_UPDATED",
		TicketID:  ticketID,
		Status:    status,
		Office:    office,
		Message:   message,
		Timestamp: time.Now().Format(time.RFC3339),
		Payload:   payload,
	})
}
