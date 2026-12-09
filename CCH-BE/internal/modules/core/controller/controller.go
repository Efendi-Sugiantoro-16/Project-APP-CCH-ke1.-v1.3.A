package controller

import (
	"bufio"
	"encoding/json"
	"errors"
	"fmt"
	"strconv"
	"time"

	"github.com/gofiber/fiber/v3"

	"cch.local/backend/internal/modules/core"
	"cch.local/backend/internal/platform/events"
)

type Controller struct {
	service *core.Service
}

func New(service *core.Service) *Controller {
	return &Controller{service: service}
}

// Register registers endpoints under an existing group like /api/v1
func (c *Controller) Register(router fiber.Router) {
	router.Get("/core/search", c.GetSearch)
	router.Get("/core/notifications", c.GetNotifications)
	router.Post("/core/notifications/mark-read", c.MarkNotificationsRead)
	router.Get("/core/stream", c.GetStream)
	router.Get("/events/stream", c.GetStream)
}

// RegisterPublic registers full paths on the root app
func (c *Controller) RegisterPublic(router fiber.Router) {
	router.Get("/api/v1/core/search", c.GetSearch)
	router.Get("/api/v1/core/notifications", c.GetNotifications)
	router.Post("/api/v1/core/notifications/mark-read", c.MarkNotificationsRead)
	router.Get("/api/v1/core/stream", c.GetStream)
	router.Get("/api/v1/events/stream", c.GetStream)
	router.Get("/api/v1/public/track", c.TrackPublic)
	router.Get("/api/v1/public/stats", c.GetPublicStats)
}

func (c *Controller) TrackPublic(ctx fiber.Ctx) error {
	ctx.Set("Cache-Control", "no-store")
	ctx.Set("X-Content-Type-Options", "nosniff")
	query := ctx.Query("q", "")
	resp, err := c.service.TrackComplaintPublic(ctx.Context(), query)
	if err != nil {
		if errors.Is(err, core.ErrInvalidTrackQuery) {
			return ctx.Status(fiber.StatusBadRequest).JSON(fiber.Map{
				"error": err.Error(),
			})
		}
		if errors.Is(err, core.ErrTrackNotFound) {
			return ctx.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"error": "Nomor tiket atau resi tidak ditemukan dalam sistem pengaduan CCH.",
			})
		}
		return ctx.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Terjadi kendala saat melacak status pengaduan.",
		})
	}
	return ctx.JSON(fiber.Map{
		"data": resp,
	})
}

func (c *Controller) GetPublicStats(ctx fiber.Ctx) error {
	ctx.Set("X-Content-Type-Options", "nosniff")
	resp, err := c.service.GetPublicStats(ctx.Context())
	if err != nil {
		return ctx.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal memuat ringkasan statistik layanan.",
		})
	}
	return ctx.JSON(fiber.Map{
		"data": resp,
	})
}

func (c *Controller) GetSearch(ctx fiber.Ctx) error {
	query := ctx.Query("q", "")
	limitStr := ctx.Query("limit", "10")
	limit, err := strconv.Atoi(limitStr)
	if err != nil || limit <= 0 {
		limit = 10
	}

	resp, err := c.service.SearchComplaints(ctx.Context(), query, limit)
	if err != nil {
		return ctx.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error":   "Gagal melakukan pencarian aduan",
			"details": err.Error(),
		})
	}

	return ctx.JSON(resp)
}

func (c *Controller) GetNotifications(ctx fiber.Ctx) error {
	resp, err := c.service.GetNotifications(ctx.Context())
	if err != nil {
		return ctx.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error":   "Gagal memuat feed notifikasi",
			"details": err.Error(),
		})
	}

	return ctx.JSON(resp)
}

func (c *Controller) MarkNotificationsRead(ctx fiber.Ctx) error {
	resp, err := c.service.MarkAllRead(ctx.Context())
	if err != nil {
		return ctx.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error":   "Gagal menandai notifikasi telah dibaca",
			"details": err.Error(),
		})
	}

	return ctx.JSON(resp)
}

func (c *Controller) GetStream(ctx fiber.Ctx) error {
	ctx.Set("Content-Type", "text/event-stream")
	ctx.Set("Cache-Control", "no-cache")
	ctx.Set("Connection", "keep-alive")
	ctx.Set("Transfer-Encoding", "chunked")
	ctx.Set("Access-Control-Allow-Origin", "*")

	hub := events.GetHub()
	clientChan := make(chan events.RealtimeEvent, 16)
	hub.Register(clientChan)

	return ctx.SendStreamWriter(func(w *bufio.Writer) {
		defer hub.Unregister(clientChan)

		// Kirim initial connection handshake
		initPayload, _ := json.Marshal(map[string]any{
			"status":    "connected",
			"timestamp": time.Now().Format(time.RFC3339),
			"channel":   "cch-realtime-global",
		})
		fmt.Fprintf(w, "event: connected\ndata: %s\n\n", initPayload)
		if err := w.Flush(); err != nil {
			return
		}

		ticker := time.NewTicker(15 * time.Second)
		defer ticker.Stop()

		for {
			select {
			case event, ok := <-clientChan:
				if !ok {
					return
				}
				data, err := json.Marshal(event)
				if err == nil {
					fmt.Fprintf(w, "event: %s\ndata: %s\n\n", event.Type, data)
					if err := w.Flush(); err != nil {
						return
					}
				}
			case t := <-ticker.C:
				// SSE comment heartbeat untuk menjaga proxy tetap terbuka
				fmt.Fprintf(w, ": heartbeat %s\n\n", t.Format(time.RFC3339))
				if err := w.Flush(); err != nil {
					return
				}
			}
		}
	})
}
