package devauth

import (
	"database/sql"

	"github.com/gofiber/fiber/v3"

	"cch.local/backend/internal/platform/config"
	"cch.local/backend/internal/platform/httpapi"
)

func NewRouteRegistrar(settings config.DevAuthSettings, jwt config.JWTSettings, db *sql.DB) httpapi.VersionedRouteRegistrar {
	if !settings.Enabled {
		return nil
	}

	handler := NewHandler(settings, jwt, db)

	return func(app fiber.Router) {
		// Register DevAuth at root level (no /api/v1 prefix, no JWT middleware)
		// Routes will be: /dev/login and /dev/register
		dev := app.Group("/dev")
		dev.Post("/login", handler.Login)
		dev.Post("/register", handler.Register)
	}
}
