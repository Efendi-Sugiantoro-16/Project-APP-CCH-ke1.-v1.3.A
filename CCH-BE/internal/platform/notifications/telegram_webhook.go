package notifications

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"

	"github.com/rs/zerolog/log"
)

// TelegramStatusWebhook represents the payload sent to AI-ENGINE webhook
// Schema matches AI-ENGINE's StatusUpdateWebhook model (Pydantic)
type TelegramStatusWebhook struct {
	TicketID       string  `json:"ticket_id"`                   // ID_Pengaduan (matches AI-ENGINE)
	StatusCode     string  `json:"status_code"`                 // Status code (102, 103, 104, 109)
	ChatID         string  `json:"chat_id"`                     // Telegram chat ID (without TG: prefix)
	ShipmentNumber *string `json:"shipment_number,omitempty"`   // Nomor resi (optional)
	CustomerName   *string `json:"customer_name,omitempty"`     // Nama pelanggan (optional)
	OfficerNote    *string `json:"officer_note,omitempty"`      // Catatan petugas (optional)
	TargetOffice   *string `json:"target_office,omitempty"`     // Kantor penanganan (optional)
	Signature      string  `json:"signature"`                   // HMAC-SHA256 signature
	Timestamp      int64   `json:"timestamp"`                   // Unix timestamp (seconds)
}

// TelegramWebhookClient sends status update notifications to AI-ENGINE webhook
type TelegramWebhookClient struct {
	webhookURL    string
	webhookSecret string
	httpClient    *http.Client
	enabled       bool
}

// NewTelegramWebhookClient creates a new webhook notification client
func NewTelegramWebhookClient(webhookURL string, webhookSecret string) *TelegramWebhookClient {
	if webhookURL == "" {
		return &TelegramWebhookClient{
			enabled: false,
		}
	}

	return &TelegramWebhookClient{
		webhookURL:    webhookURL,
		webhookSecret: webhookSecret,
		httpClient: &http.Client{
			Timeout: 10 * time.Second,
		},
		enabled: true,
	}
}

// NotifyStatusUpdate sends a status update notification to AI-ENGINE via webhook
func (client *TelegramWebhookClient) NotifyStatusUpdate(ctx context.Context, payload interface{}) error {
	if client == nil || !client.enabled {
		// Webhook disabled - silently skip
		return nil
	}

	// Type assert to get structured payload (supports both value and pointer)
	var webhookPayload TelegramStatusWebhook
	switch p := payload.(type) {
	case TelegramStatusWebhook:
		webhookPayload = p
	case *TelegramStatusWebhook:
		if p == nil {
			log.Error().Msg("Nil payload for NotifyStatusUpdate")
			return fmt.Errorf("nil payload")
		}
		webhookPayload = *p
	default:
		log.Error().Str("payload_type", fmt.Sprintf("%T", payload)).Msg("Invalid payload type for NotifyStatusUpdate")
		return fmt.Errorf("invalid payload type")
	}

	// Ensure Unix timestamp is populated
	if webhookPayload.Timestamp == 0 {
		webhookPayload.Timestamp = time.Now().UTC().Unix()
	}

	// Sign payload using HMAC-SHA256(secret, "ticket_id:status_code:timestamp") if not pre-signed
	if webhookPayload.Signature == "" && client.webhookSecret != "" {
		webhookPayload.Signature = client.Sign(webhookPayload.TicketID, webhookPayload.StatusCode, webhookPayload.Timestamp)
	}

	// Marshal payload to JSON
	jsonPayload, err := json.Marshal(webhookPayload)
	if err != nil {
		log.Error().Err(err).Msg("Failed to marshal webhook payload")
		return fmt.Errorf("marshal webhook payload: %w", err)
	}

	// Create HTTP request
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, client.webhookURL, bytes.NewReader(jsonPayload))
	if err != nil {
		log.Error().Err(err).Msg("Failed to create webhook request")
		return fmt.Errorf("create webhook request: %w", err)
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Webhook-Signature", webhookPayload.Signature)
	req.Header.Set("X-Webhook-Timestamp", fmt.Sprintf("%d", webhookPayload.Timestamp))

	// Send request
	startTime := time.Now()
	resp, err := client.httpClient.Do(req)
	duration := time.Since(startTime)

	if err != nil {
		log.Error().
			Err(err).
			Int64("duration_ms", duration.Milliseconds()).
			Msg("Webhook request failed")
		// Don't return error - webhook failure should not block status update
		return nil
	}
	defer resp.Body.Close()

	// Read response
	body, _ := io.ReadAll(resp.Body)

	if resp.StatusCode >= 200 && resp.StatusCode < 300 {
		log.Info().
			Str("ticket_id", webhookPayload.TicketID).
			Str("chat_id", webhookPayload.ChatID).
			Int("http_status", resp.StatusCode).
			Int64("duration_ms", duration.Milliseconds()).
			Msg("Webhook notification sent successfully")
		return nil
	}

	// Log webhook failure but don't return error
	log.Warn().
		Str("ticket_id", webhookPayload.TicketID).
		Str("chat_id", webhookPayload.ChatID).
		Int("http_status", resp.StatusCode).
		Str("response_body", string(body)).
		Int64("duration_ms", duration.Milliseconds()).
		Msg("Webhook returned non-2xx status")

	return nil
}

// Sign computes HMAC-SHA256(webhookSecret, "ticket_id:status_code:timestamp")
// matching CCH-AI-ENGINE's verify_webhook_signature format.
func (client *TelegramWebhookClient) Sign(ticketID string, statusCode string, timestamp int64) string {
	if client == nil || client.webhookSecret == "" {
		return ""
	}
	message := fmt.Sprintf("%s:%s:%d", ticketID, statusCode, timestamp)
	mac := hmac.New(sha256.New, []byte(client.webhookSecret))
	mac.Write([]byte(message))
	return hex.EncodeToString(mac.Sum(nil))
}

// IsEnabled returns whether webhook notifications are enabled
func (client *TelegramWebhookClient) IsEnabled() bool {
	if client == nil {
		return false
	}
	return client.enabled
}
