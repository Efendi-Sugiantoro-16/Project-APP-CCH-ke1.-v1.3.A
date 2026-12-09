package health

import (
	"github.com/gofiber/fiber/v3"
)

// RegisterRoutes registers health check routes
// These routes are registered WITHOUT JWT middleware for external monitoring
func RegisterRoutes(router fiber.Router, handler *Handler) {
	// Simple health check - for load balancers
	router.Get("/health", handler.Check)
	
	// Detailed health check with service status
	router.Get("/health/detailed", handler.Detailed)
	
	// Kubernetes-style probes
	router.Get("/healthz", handler.Live)        // Liveness probe
	router.Get("/readyz", handler.Ready)        // Readiness probe
}
