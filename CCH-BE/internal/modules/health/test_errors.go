package health

import (
	"errors"

	"github.com/gofiber/fiber/v3"
	
	"cch.local/backend/internal/platform/logger"
)

// getCorrelationID retrieves correlation ID from context
func getCorrelationID(c fiber.Ctx) string {
	if id, ok := c.Locals("correlation_id").(string); ok {
		return id
	}
	return "unknown"
}

// TestError500 simulates a 500 internal server error with stack trace
func (h *Handler) TestError500(c fiber.Ctx) error {
	correlationID := getCorrelationID(c)
	
	// Simulate an unexpected error
	err := errors.New("simulated internal server error: database connection lost")
	
	// Log with context
	logger.LogError(err, correlationID, "test_error_500", map[string]interface{}{
		"test_type": "simulated_500",
		"component": "error_testing",
	})
	
	// Return error - middleware will log with stack trace
	return err
}

// TestError500Fiber simulates a Fiber error (no stack trace)
func (h *Handler) TestError500Fiber(c fiber.Ctx) error {
	// Return Fiber error - middleware will NOT log stack trace
	return fiber.NewError(fiber.StatusInternalServerError, "simulated fiber error: service temporarily unavailable")
}

// TestPanic simulates a panic (will be caught by Fiber's recover middleware)
func (h *Handler) TestPanic(c fiber.Ctx) error {
	correlationID := getCorrelationID(c)
	
	logger.LogError(
		errors.New("about to panic"),
		correlationID,
		"test_panic",
		map[string]interface{}{
			"warning": "this will trigger panic recovery",
		},
	)
	
	// This will panic!
	panic("simulated panic for testing error handling")
}

// TestValidationError simulates a 400 validation error
func (h *Handler) TestValidationError(c fiber.Ctx) error {
	correlationID := getCorrelationID(c)
	
	logger.LogValidationError(correlationID, "email", "invalid email format")
	
	return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
		"error": "validation_error",
		"field": "email",
		"message": "invalid email format",
	})
}

// TestDatabaseError simulates a database error
func (h *Handler) TestDatabaseError(c fiber.Ctx) error {
	correlationID := getCorrelationID(c)
	
	// Simulate database error
	dbErr := errors.New("connection refused")
	query := "SELECT * FROM users WHERE id = ?"
	params := []interface{}{123}
	
	logger.LogDatabaseError(dbErr, correlationID, query, params...)
	
	return fiber.NewError(fiber.StatusInternalServerError, "database operation failed")
}

// RegisterTestRoutes registers test error endpoints (ONLY for development!)
func RegisterTestRoutes(router fiber.Router, handler *Handler, environment string) {
	if environment != "development" {
		// Safety: only register in development
		return
	}
	
	testGroup := router.Group("/test-errors")
	testGroup.Get("/500-generic", handler.TestError500)
	testGroup.Get("/500-fiber", handler.TestError500Fiber)
	testGroup.Get("/panic", handler.TestPanic)
	testGroup.Get("/validation", handler.TestValidationError)
	testGroup.Get("/database", handler.TestDatabaseError)
}

