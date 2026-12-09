package httpapi

import (
	"fmt"
	"runtime/debug"
	"time"

	"github.com/gofiber/fiber/v3"
	"github.com/google/uuid"
	"github.com/rs/zerolog/log"
)

const correlationIDKey = "correlation_id"

// RequestLoggingMiddleware logs all incoming HTTP requests and responses
func RequestLoggingMiddleware() fiber.Handler {
	return func(c fiber.Ctx) error {
		// Generate correlation ID for request tracing
		correlationID := uuid.New().String()
		c.Locals(correlationIDKey, correlationID)

		// Start timer
		start := time.Now()

		// Get request info
		method := c.Method()
		path := c.Path()
		ip := c.IP()
		userAgent := c.Get("User-Agent")

		// Log request start
		log.Info().
			Str("correlation_id", correlationID).
			Str("method", method).
			Str("path", path).
			Str("ip", ip).
			Str("user_agent", userAgent).
			Msg("request started")

		// Process request
		err := c.Next()

		// Calculate duration
		duration := time.Since(start)
		
		// Get status code from Response
		statusCode := c.Response().StatusCode()
		
		// If there's an error but status is still 200, extract status from error
		// This handles cases where middleware returns error before setting response status
		if err != nil && statusCode == 200 {
			// Check if error is a Fiber error with status code
			if fiberErr, ok := err.(*fiber.Error); ok {
				statusCode = fiberErr.Code
			} else {
				// Generic error, will be 500
				statusCode = 500
			}
		}

		// Determine log level and message based on status code
		logEvent := log.Info()
		logMsg := "request completed"
		
		if err != nil {
			logEvent = log.Error()
			logMsg = "request failed"
		} else if statusCode >= 500 {
			logEvent = log.Error()
			logMsg = "request error (5xx)"
		} else if statusCode >= 400 {
			logEvent = log.Warn()
			logMsg = "request client error (4xx)"
		}

		// Build log entry
		entry := logEvent.
			Str("correlation_id", correlationID).
			Str("method", method).
			Str("path", path).
			Dur("duration", duration).
			Int("status", statusCode)
		
		// Add error details if present
		if err != nil {
			entry = entry.Err(err)
			
			// For 5xx errors, add additional context
			if statusCode >= 500 {
				// Add error type information
				entry = entry.Str("error_type", fmt.Sprintf("%T", err))
				
				// Add query params if present (helps debugging)
				if len(c.Queries()) > 0 {
					entry = entry.Interface("query_params", c.Queries())
				}
				
				// Add request headers for debugging (excluding sensitive ones)
				headers := make(map[string]string)
				c.Request().Header.VisitAll(func(key, value []byte) {
					k := string(key)
					// Exclude sensitive headers
					if k != "Authorization" && k != "Cookie" && k != "X-Api-Key" {
						headers[k] = string(value)
					}
				})
				if len(headers) > 0 {
					entry = entry.Interface("request_headers", headers)
				}
				
				// Log stack trace for unexpected errors (non-Fiber errors)
				if _, isFiberErr := err.(*fiber.Error); !isFiberErr {
					stackTrace := string(debug.Stack())
					entry = entry.Str("stack_trace", stackTrace)
				}
			}
		} else if statusCode >= 500 {
			// Status is 5xx but no error was returned
			// This is unusual - log it with warning
			entry = entry.Str("warning", "5xx status without error object")
		}
		
		entry.Msg(logMsg)

		return err
	}
}

// GetCorrelationID retrieves the correlation ID from the request context
func GetCorrelationID(c fiber.Ctx) string {
	if id, ok := c.Locals(correlationIDKey).(string); ok {
		return id
	}
	return ""
}
