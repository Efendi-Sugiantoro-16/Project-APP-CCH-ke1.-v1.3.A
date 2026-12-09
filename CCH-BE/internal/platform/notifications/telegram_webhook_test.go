package notifications

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestTelegramWebhookClientSignsAndDispatchesPayload(t *testing.T) {
	const secret = "test-webhook-secret-2026"
	var received TelegramStatusWebhook
	var receivedHeaderSig string

	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		receivedHeaderSig = r.Header.Get("X-Webhook-Signature")
		if err := json.NewDecoder(r.Body).Decode(&received); err != nil {
			t.Fatalf("decode webhook body: %v", err)
		}
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(`{"status":"success","message":"ok"}`))
	}))
	defer server.Close()

	client := NewTelegramWebhookClient(server.URL, secret)
	note := "Sedang ditelusuri petugas"
	payload := TelegramStatusWebhook{
		TicketID:    "40005CC202612080001",
		StatusCode:  "102",
		ChatID:      "987654321",
		OfficerNote: &note,
		Timestamp:   1765200000,
	}

	if err := client.NotifyStatusUpdate(context.Background(), payload); err != nil {
		t.Fatalf("NotifyStatusUpdate returned error: %v", err)
	}

	expectedMsg := fmt.Sprintf("%s:%s:%d", payload.TicketID, payload.StatusCode, payload.Timestamp)
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(expectedMsg))
	expectedSig := hex.EncodeToString(mac.Sum(nil))

	if received.TicketID != payload.TicketID {
		t.Fatalf("expected ticket_id %q, got %q", payload.TicketID, received.TicketID)
	}
	if received.ChatID != payload.ChatID {
		t.Fatalf("expected chat_id %q, got %q", payload.ChatID, received.ChatID)
	}
	if received.Signature != expectedSig {
		t.Fatalf("expected body signature %q, got %q", expectedSig, received.Signature)
	}
	if receivedHeaderSig != expectedSig {
		t.Fatalf("expected header signature %q, got %q", expectedSig, receivedHeaderSig)
	}
}

