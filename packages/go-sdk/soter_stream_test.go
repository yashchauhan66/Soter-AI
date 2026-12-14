package soter

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestGuardStreamAndEnterpriseOptions(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var payload map[string]any
		if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
			http.Error(w, "bad json", http.StatusBadRequest)
			return
		}
		text, _ := payload["aiResponse"].(string)
		w.Header().Set("Content-Type", "application/json")
		if strings.Contains(text, "sk-proj-SECRET1234567890") {
			_ = json.NewEncoder(w).Encode(GuardResult{
				Allowed:   false,
				Action:    "BLOCK",
				RiskScore: 85,
				RiskTypes: []string{"SECRET_DETECTED"},
				Reason:    "Secret leaked",
			})
			return
		}
		_ = json.NewEncoder(w).Encode(GuardResult{
			Allowed:   true,
			Action:    "ALLOW",
			RiskScore: 0,
			SafeText:  text,
		})
	}))
	defer srv.Close()

	client, err := New(
		"ck_test_go_sdk_unit_key_123456",
		WithBaseURL(srv.URL),
		WithAllowedPIIEntities("PHONE", "EMAIL"),
		WithBlockedMessage("Custom input block."),
		WithOutputBlockedMessage("Custom output block."),
	)
	if err != nil {
		t.Fatalf("New() failed: %v", err)
	}

	// 1. Progressive benign streaming
	ch := make(chan string, 3)
	ch <- "JWT authentication uses signed tokens for stateless REST APIs. "
	ch <- "The server verifies the signature on every protected request. "
	ch <- "Rotate signing keys regularly."
	close(ch)

	var chunks []string
	var sawDone bool
	err = client.GuardStream(context.Background(), ch, GuardStreamOptions{ChunkSize: 45, OverlapChars: 30}, func(ev GuardStreamEvent) {
		if ev.Type == "chunk" {
			chunks = append(chunks, ev.Text)
		}
		if ev.Type == "done" {
			sawDone = true
			if ev.Blocked {
				t.Errorf("expected benign stream not to be blocked")
			}
		}
	})
	if err != nil {
		t.Fatalf("GuardStream benign failed: %v", err)
	}
	if !sawDone || len(chunks) < 2 {
		t.Fatalf("expected >=2 progressive chunks and done event, got chunks=%d done=%v", len(chunks), sawDone)
	}

	// 2. Mid-stream secret split across chunk boundary
	leaky := make(chan string, 3)
	leaky <- "Here is a completely safe first sentence that flushes the first window. "
	leaky <- "Leaked credential: sk-proj-SECRET"
	leaky <- "1234567890 should be caught mid-stream."
	close(leaky)

	var blockedEvent *GuardStreamEvent
	err = client.GuardStream(context.Background(), leaky, GuardStreamOptions{ChunkSize: 45, OverlapChars: 50}, func(ev GuardStreamEvent) {
		if ev.Type == "blocked" {
			cp := ev
			blockedEvent = &cp
		}
	})
	if err != nil {
		t.Fatalf("GuardStream leaky failed: %v", err)
	}
	if blockedEvent == nil {
		t.Fatalf("expected blocked event for split secret")
	}
	if blockedEvent.Text != "Custom output block." {
		t.Errorf("expected custom output refusal, got %q", blockedEvent.Text)
	}
}
