// +build ignore

package main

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
	"os"
	"time"
)

// TelegramStatusWebhook matches the CCH-BE notification payload
type TelegramStatusWebhook struct {
	TicketID       string  `json:"ticket_id"`
	StatusCode     string  `json:"status_code"`
	ChatID         string  `json:"chat_id"`
	ShipmentNumber *string `json:"shipment_number,omitempty"`
	CustomerName   *string `json:"customer_name,omitempty"`
	OfficerNote    *string `json:"officer_note,omitempty"`
	TargetOffice   *string `json:"target_office,omitempty"`
	Signature      string  `json:"signature"`
	Timestamp      int64   `json:"timestamp"`
}

func main() {
	// Configuration (matches .env)
	webhookURL := os.Getenv("WEBHOOK_URL")
	if webhookURL == "" {
		webhookURL = "http://127.0.0.1:8000/api/v1/webhooks/status-update"
	}
	
	webhookSecret := os.Getenv("WEBHOOK_SECRET")
	if webhookSecret == "" {
		webhookSecret = "your-webhook-secret-key-2026-realtime-cch"
	}

	// Test payload
	shipmentNumber := "POS777666555"
	customerName := "Efendi Sugiantoro"
	officerNote := "Keluhan sedang diproses oleh tim kami"
	targetOffice := "40005CC"
	
	unixTimestamp := time.Now().UTC().Unix()
	ticketID := "CCHDUMMY001"
	statusCode := "102"
	chatID := "123456789"
	
	// Generate HMAC-SHA256 signature matching AI-ENGINE format
	// Format: ticket_id:status_code:timestamp
	message := fmt.Sprintf("%s:%s:%d", ticketID, statusCode, unixTimestamp)
	mac := hmac.New(sha256.New, []byte(webhookSecret))
	mac.Write([]byte(message))
	signature := hex.EncodeToString(mac.Sum(nil))
	
	payload := TelegramStatusWebhook{
		TicketID:       ticketID,
		StatusCode:     statusCode,
		ChatID:         chatID,
		ShipmentNumber: &shipmentNumber,
		CustomerName:   &customerName,
		OfficerNote:    &officerNote,
		TargetOffice:   &targetOffice,
		Signature:      signature,
		Timestamp:      unixTimestamp,
	}

	// Marshal to JSON
	jsonPayload, err := json.MarshalIndent(payload, "", "  ")
	if err != nil {
		fmt.Printf("❌ Failed to marshal payload: %v\n", err)
		os.Exit(1)
	}

	fmt.Println("📋 Test Payload:")
	fmt.Println(string(jsonPayload))
	fmt.Println()

	fmt.Printf("🔐 HMAC-SHA256 Signature: %s\n", signature)
	fmt.Printf("📝 Message signed: %s\n", message)
	fmt.Println()

	// Create HTTP request
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, webhookURL, bytes.NewReader(jsonPayload))
	if err != nil {
		fmt.Printf("❌ Failed to create request: %v\n", err)
		os.Exit(1)
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Webhook-Signature", signature)
	req.Header.Set("X-Webhook-Timestamp", fmt.Sprintf("%d", unixTimestamp))

	fmt.Printf("📡 Sending webhook to: %s\n", webhookURL)
	fmt.Printf("   Headers:\n")
	fmt.Printf("   - Content-Type: application/json\n")
	fmt.Printf("   - X-Webhook-Signature: %s\n", signature)
	fmt.Printf("   - X-Webhook-Timestamp: %d\n", unixTimestamp)
	fmt.Println()

	// Send request
	startTime := time.Now()
	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	duration := time.Since(startTime)

	if err != nil {
		fmt.Printf("❌ Request failed after %dms: %v\n", duration.Milliseconds(), err)
		os.Exit(1)
	}
	defer resp.Body.Close()

	// Read response
	body, _ := io.ReadAll(resp.Body)

	// Display result
	fmt.Printf("⏱️  Response time: %dms\n", duration.Milliseconds())
	fmt.Printf("📊 HTTP Status: %d %s\n", resp.StatusCode, http.StatusText(resp.StatusCode))
	fmt.Println()

	if resp.StatusCode >= 200 && resp.StatusCode < 300 {
		fmt.Println("✅ Webhook delivered successfully!")
		fmt.Println()
		fmt.Println("📄 Response body:")
		
		// Try to pretty print JSON response
		var jsonResponse map[string]interface{}
		if err := json.Unmarshal(body, &jsonResponse); err == nil {
			prettyJSON, _ := json.MarshalIndent(jsonResponse, "", "  ")
			fmt.Println(string(prettyJSON))
		} else {
			fmt.Println(string(body))
		}
	} else {
		fmt.Printf("❌ Webhook failed with status %d\n", resp.StatusCode)
		fmt.Println()
		fmt.Println("📄 Response body:")
		fmt.Println(string(body))
		os.Exit(1)
	}
}
