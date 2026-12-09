package logger

import (
	"os"
	"time"

	"github.com/rs/zerolog"
	"github.com/rs/zerolog/log"
)

// Init initializes the global logger with environment-specific settings
func Init(environment string) {
	// Set up pretty console output for development
	if environment == "development" {
		log.Logger = log.Output(zerolog.ConsoleWriter{
			Out:        os.Stdout,
			TimeFormat: time.RFC3339,
			NoColor:    false,
		})
	}

	// Set global log level based on environment
	zerolog.SetGlobalLevel(zerolog.InfoLevel)
	if environment == "development" {
		zerolog.SetGlobalLevel(zerolog.DebugLevel)
	}

	// Add timestamp to all logs
	zerolog.TimeFieldFormat = zerolog.TimeFormatUnix
	
	log.Info().
		Str("environment", environment).
		Str("log_level", zerolog.GlobalLevel().String()).
		Msg("logger initialized")
}

// WithRequestContext creates a logger with request context fields
func WithRequestContext(correlationID, username, office string) zerolog.Logger {
	return log.With().
		Str("correlation_id", correlationID).
		Str("username", username).
		Str("office", office).
		Logger()
}

// WithContext creates a logger with custom context fields
func WithContext(fields map[string]interface{}) zerolog.Logger {
	ctx := log.With()
	for key, value := range fields {
		ctx = ctx.Interface(key, value)
	}
	return ctx.Logger()
}

// LogError logs an error with additional context
// Use this in handlers to log application-level errors with context
func LogError(err error, correlationID, operation string, context map[string]interface{}) {
	event := log.Error().
		Err(err).
		Str("correlation_id", correlationID).
		Str("operation", operation)
	
	// Add context fields
	for key, value := range context {
		event = event.Interface(key, value)
	}
	
	event.Msg("operation failed")
}

// LogDatabaseError logs database-related errors with query context
func LogDatabaseError(err error, correlationID, query string, params ...interface{}) {
	log.Error().
		Err(err).
		Str("correlation_id", correlationID).
		Str("query", query).
		Interface("params", params).
		Msg("database operation failed")
}

// LogValidationError logs validation errors (usually 4xx)
func LogValidationError(correlationID, field, reason string) {
	log.Warn().
		Str("correlation_id", correlationID).
		Str("field", field).
		Str("reason", reason).
		Msg("validation error")
}

// LogAuthError logs authentication/authorization errors
func LogAuthError(correlationID, username, reason string) {
	log.Warn().
		Str("correlation_id", correlationID).
		Str("username", username).
		Str("reason", reason).
		Msg("authentication/authorization failed")
}
