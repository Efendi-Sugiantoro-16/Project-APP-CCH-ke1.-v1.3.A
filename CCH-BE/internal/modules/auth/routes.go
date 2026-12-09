package auth

import (
	"github.com/gofiber/fiber/v3"
)

// RegisterRoutes registers public authentication and registration routes
func (h *Handler) RegisterRoutes(router fiber.Router) {
	// Register on both /auth and /api/v1/auth for seamless direct and Vite proxy access
	for _, prefix := range []string{"/auth", "/api/v1/auth"} {
		authGroup := router.Group(prefix)
		authGroup.Post("/login", h.Login)
		authGroup.Post("/register", h.Register)
		authGroup.Get("/register/options", h.GetRegisterOptions)
	}
}
