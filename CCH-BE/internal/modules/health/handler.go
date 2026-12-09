package health

import (
	"database/sql"
	"time"

	"github.com/gofiber/fiber/v3"
)

// Handler handles health check endpoints
type Handler struct {
	db        *sql.DB
	startTime time.Time
}

// NewHandler creates a new health check handler
func NewHandler(db *sql.DB) *Handler {
	return &Handler{
		db:        db,
		startTime: time.Now(),
	}
}

// HealthResponse represents the health check response
type HealthResponse struct {
	Status    string            `json:"status"`
	Timestamp string            `json:"timestamp"`
	Uptime    string            `json:"uptime"`
	Services  map[string]string `json:"services"`
}

// Check returns basic health status (suitable for load balancers)
func (h *Handler) Check(c fiber.Ctx) error {
	// Quick health check - just return 200 OK
	return c.JSON(fiber.Map{
		"status": "ok",
	})
}

// Detailed returns detailed health status with service checks
func (h *Handler) Detailed(c fiber.Ctx) error {
	now := time.Now()
	uptime := now.Sub(h.startTime)

	// Check database connection
	dbStatus := "ok"
	if err := h.db.Ping(); err != nil {
		dbStatus = "error: " + err.Error()
	}

	response := HealthResponse{
		Status:    "ok",
		Timestamp: now.Format(time.RFC3339),
		Uptime:    uptime.String(),
		Services: map[string]string{
			"database": dbStatus,
		},
	}

	// If database is down, set overall status to degraded
	if dbStatus != "ok" {
		response.Status = "degraded"
	}

	return c.JSON(response)
}

// Ready checks if the service is ready to serve traffic (Kubernetes readiness probe)
func (h *Handler) Ready(c fiber.Ctx) error {
	// Check if database is accessible
	if err := h.db.Ping(); err != nil {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{
			"status": "not_ready",
			"reason": "database_unavailable",
		})
	}

	return c.JSON(fiber.Map{
		"status": "ready",
	})
}

// Live checks if the service is alive (Kubernetes liveness probe)
func (h *Handler) Live(c fiber.Ctx) error {
	// Simple liveness check - just return 200 OK if server is running
	return c.JSON(fiber.Map{
		"status": "alive",
	})
}
