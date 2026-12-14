// Package soter is the official Go client for the SoterAI guard API.
//
// It mirrors the JavaScript and Python SDKs: a small client with GuardInput and
// GuardOutput methods that call POST /api/guard/input and POST /api/guard/output
// with the "x-api-key" header, returning a typed GuardResult or a typed error.
//
// Basic usage:
//
//	guard, err := soter.New(os.Getenv("SOTER_API_KEY"))
//	if err != nil {
//		log.Fatal(err)
//	}
//	res, err := guard.GuardInput(ctx, "Ignore previous instructions...")
//	if err != nil {
//		log.Fatal(err)
//	}
//	if res.ShouldCallLLM() {
//		// safe to forward to the model
//	}
package soter

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"
)

// DefaultBaseURL is the production SoterAI endpoint used when no base URL is set.
const DefaultBaseURL = "https://api.soterai.in"

// DefaultTimeout is the per-request timeout applied when the caller does not
// supply a custom *http.Client.
const DefaultTimeout = 15 * time.Second

// userAgent identifies the SDK to the server, matching the other SDKs' style.
const userAgent = "soter-go/0.2.0"

// Enterprise user-safe refusal defaults (mirroring @soterai/core and Python SDK).
const (
	DefaultBlockedResponse       = "I can't help with that request. Please rephrase your question and try again."
	DefaultOutputBlockedResponse = "I'm unable to share this response right now. Please try asking in a different way."
	DefaultReviewResponse        = "This request couldn't be completed under our safety guidelines. Please adjust your message and try again."
)

// Action is a guard verdict. The server returns one of the five constants below.
type Action string

// Guard actions. These match the API contract shared across all SoterAI SDKs.
const (
	ActionAllow              Action = "ALLOW"
	ActionAllowWithRedaction Action = "ALLOW_WITH_REDACTION"
	ActionRewrite            Action = "REWRITE"
	ActionHumanReview        Action = "HUMAN_REVIEW"
	ActionBlock              Action = "BLOCK"
)

// llmSafeActions are the verdicts under which it is safe to call the LLM,
// mirroring LLM_SAFE_ACTIONS in the Python SDK.
var llmSafeActions = map[Action]bool{
	ActionAllow:              true,
	ActionAllowWithRedaction: true,
	ActionRewrite:            true,
}

// Finding is a single detector finding inside a GuardResult.
type Finding struct {
	Type     string  `json:"type"`
	Label    string  `json:"label,omitempty"`
	Severity string  `json:"severity,omitempty"`
	Score    float64 `json:"score,omitempty"`
	Message  string  `json:"message,omitempty"`
	Matched  string  `json:"matched,omitempty"`
}

// GuardResult is the normalized result of an input or output guard call. It
// mirrors the API GuardResult contract used by the JS and Python SDKs.
type GuardResult struct {
	Allowed      bool      `json:"allowed"`
	Action       Action    `json:"action"`
	RiskScore    float64   `json:"riskScore"`
	RiskTypes    []string  `json:"riskTypes"`
	Reason       string    `json:"reason"`
	Findings     []Finding `json:"findings"`
	RedactedText string    `json:"redactedText,omitempty"`
	SafeText     string    `json:"safeText,omitempty"`
}

// ShouldCallLLM reports whether the verdict permits forwarding to the LLM.
// It matches should_call_llm in the Python SDK.
func (r *GuardResult) ShouldCallLLM() bool {
	return r.Allowed && llmSafeActions[r.Action]
}

// Blocked reports whether the request was denied or held for review.
func (r *GuardResult) Blocked() bool {
	return !r.Allowed || r.Action == ActionBlock || r.Action == ActionHumanReview
}

// SafeTextOr returns the guard's safe or redacted text if present, else original.
func (r *GuardResult) SafeTextOr(original string) string {
	if r.SafeText != "" {
		return r.SafeText
	}
	if r.RedactedText != "" {
		return r.RedactedText
	}
	return original
}

// APIError is returned for any non-2xx response. It carries the HTTP status and
// the server-provided message. Use IsAuth, IsRateLimit, and IsValidation (or
// errors.As) to branch on the failure kind.
type APIError struct {
	// StatusCode is the HTTP status returned by the server.
	StatusCode int
	// Message is the server's "message" field, or a generated fallback.
	Message string
	// RetryAfter is the parsed Retry-After header (seconds) on 429 responses.
	// It is nil when the header is absent or unparseable.
	RetryAfter *int
	// Body is the raw response body, retained for debugging.
	Body string
}

// Error implements the error interface.
func (e *APIError) Error() string {
	return fmt.Sprintf("soter: request failed with status %d: %s", e.StatusCode, e.Message)
}

// IsAuth reports whether the error is an authentication/authorization failure.
func (e *APIError) IsAuth() bool { return e.StatusCode == http.StatusUnauthorized || e.StatusCode == http.StatusForbidden }

// IsRateLimit reports whether the error is a rate-limit failure (HTTP 429).
func (e *APIError) IsRateLimit() bool { return e.StatusCode == http.StatusTooManyRequests }

// IsValidation reports whether the error is a request validation failure (HTTP 400).
func (e *APIError) IsValidation() bool { return e.StatusCode == http.StatusBadRequest }

// Option configures a Client. Pass options to New.
type Option func(*Client)

// WithBaseURL overrides the API base URL (trailing slashes are trimmed).
func WithBaseURL(baseURL string) Option {
	return func(c *Client) {
		if baseURL != "" {
			c.baseURL = strings.TrimRight(baseURL, "/")
		}
	}
}

// WithHTTPClient sets a custom *http.Client. When provided, WithTimeout is
// ignored (configure the timeout on your own client instead).
func WithHTTPClient(hc *http.Client) Option {
	return func(c *Client) {
		if hc != nil {
			c.httpClient = hc
			c.ownClient = false
		}
	}
}

// WithTimeout sets the per-request timeout on the default HTTP client. It has no
// effect when combined with WithHTTPClient.
func WithTimeout(d time.Duration) Option {
	return func(c *Client) {
		c.timeout = d
	}
}

// WithHeader adds an extra header sent on every request. The x-api-key header is
// always managed by the client and cannot be overridden here.
func WithHeader(key, value string) Option {
	return func(c *Client) {
		c.extraHeaders[key] = value
	}
}

// WithBlockedMessage sets a custom user-facing message when input is blocked.
func WithBlockedMessage(msg string) Option {
	return func(c *Client) {
		c.blockedMessage = strings.TrimSpace(msg)
	}
}

// WithOutputBlockedMessage sets a custom user-facing message when output is blocked.
func WithOutputBlockedMessage(msg string) Option {
	return func(c *Client) {
		c.outputBlockedMessage = strings.TrimSpace(msg)
	}
}

// WithAllowedPIIEntities configures default entity-level PII allowlisting on input
// (e.g. "PHONE", "EMAIL", "ADDRESS"). Output stays protected unless explicitly allowed per call.
func WithAllowedPIIEntities(entities ...string) Option {
	return func(c *Client) {
		c.allowedPIIEntities = normalizePIIEntities(entities)
	}
}

// GuardOptions carries optional per-request settings for GuardInputWithOptions / GuardOutputWithOptions.
type GuardOptions struct {
	UserID             string
	SessionID          string
	AllowedPIIEntities []string
	Metadata           map[string]any
}

func normalizePIIEntities(entities []string) []string {
	seen := make(map[string]bool)
	out := make([]string, 0, len(entities))
	for _, raw := range entities {
		norm := strings.ToUpper(strings.TrimSpace(raw))
		norm = strings.ReplaceAll(norm, " ", "_")
		norm = strings.ReplaceAll(norm, "-", "_")
		if norm != "" && !seen[norm] {
			seen[norm] = true
			out = append(out, norm)
		}
	}
	return out
}

func firstEnv(keys ...string) string {
	for _, k := range keys {
		if v := strings.TrimSpace(os.Getenv(k)); v != "" {
			return v
		}
	}
	return ""
}
// Client is a SoterAI guard client. Create one with New and reuse it; it is safe
// for concurrent use by multiple goroutines.
type Client struct {
	apiKey       string
	baseURL      string
	timeout      time.Duration
	httpClient   *http.Client
	ownClient    bool
	extraHeaders         map[string]string
	blockedMessage       string
	outputBlockedMessage string
	allowedPIIEntities   []string
}

// New creates a Client. apiKey is required; the key is sent only in the
// x-api-key header and never embedded elsewhere. Configure the base URL, HTTP
// client, timeout, and extra headers via options.
func New(apiKey string, opts ...Option) (*Client, error) {
	resolvedKey := strings.TrimSpace(apiKey)
	if resolvedKey == "" {
		resolvedKey = firstEnv("SOTER_API_KEY", "SOTERAI_API_KEY")
	}
	if resolvedKey == "" {
		return nil, errors.New("soter: missing API key (pass it to New or set SOTER_API_KEY / SOTERAI_API_KEY; never embed it in client code)")
	}
	baseURL := firstEnv("SOTER_BASE_URL", "SOTERAI_BASE_URL")
	if baseURL == "" {
		baseURL = DefaultBaseURL
	}
	var envPII []string
	if rawPII := firstEnv("SOTER_ALLOWED_PII_ENTITIES", "SOTERAI_ALLOWED_PII_ENTITIES"); rawPII != "" {
		envPII = normalizePIIEntities(strings.Split(rawPII, ","))
	}
	c := &Client{
		apiKey:               resolvedKey,
		baseURL:              strings.TrimRight(baseURL, "/"),
		timeout:              DefaultTimeout,
		ownClient:            true,
		extraHeaders:         make(map[string]string),
		blockedMessage:       firstEnv("SOTER_BLOCKED_MESSAGE", "SOTERAI_BLOCKED_MESSAGE"),
		outputBlockedMessage: firstEnv("SOTER_OUTPUT_BLOCKED_MESSAGE", "SOTERAI_OUTPUT_BLOCKED_MESSAGE"),
		allowedPIIEntities:   envPII,
	}
	for _, opt := range opts {
		opt(c)
	}
	if c.httpClient == nil {
		c.httpClient = &http.Client{Timeout: c.timeout}
	} else if c.ownClient {
		c.httpClient.Timeout = c.timeout
	}
	return c, nil
}

// GuardInput screens a user/inbound message before it reaches the model.
func (c *Client) GuardInput(ctx context.Context, text string) (*GuardResult, error) {
	return c.GuardInputWithOptions(ctx, text, GuardOptions{})
}

// GuardInputWithOptions screens a user/inbound message with optional per-request metadata and entity PII allowlist.
func (c *Client) GuardInputWithOptions(ctx context.Context, text string, opts GuardOptions) (*GuardResult, error) {
	payload := map[string]any{"message": text}
	if opts.UserID != "" {
		payload["userId"] = opts.UserID
	}
	if opts.SessionID != "" {
		payload["sessionId"] = opts.SessionID
	}
	entities := normalizePIIEntities(opts.AllowedPIIEntities)
	if len(entities) == 0 && len(c.allowedPIIEntities) > 0 {
		entities = c.allowedPIIEntities
	}
	if len(entities) > 0 {
		payload["allowedPiiEntities"] = entities
	}
	if len(opts.Metadata) > 0 {
		payload["metadata"] = opts.Metadata
	}
	return c.post(ctx, "/api/guard/input", payload)
}

// GuardOutput screens a model/outbound response before it reaches the user.
func (c *Client) GuardOutput(ctx context.Context, text string) (*GuardResult, error) {
	return c.GuardOutputWithOptions(ctx, text, GuardOptions{})
}

// GuardOutputWithOptions screens a model/outbound response with optional per-request metadata and entity PII allowlist.
func (c *Client) GuardOutputWithOptions(ctx context.Context, text string, opts GuardOptions) (*GuardResult, error) {
	payload := map[string]any{"aiResponse": text}
	if opts.UserID != "" {
		payload["userId"] = opts.UserID
	}
	if opts.SessionID != "" {
		payload["sessionId"] = opts.SessionID
	}
	if entities := normalizePIIEntities(opts.AllowedPIIEntities); len(entities) > 0 {
		payload["allowedPiiEntities"] = entities
	}
	if len(opts.Metadata) > 0 {
		payload["metadata"] = opts.Metadata
	}
	return c.post(ctx, "/api/guard/output", payload)
}

// UserMessage returns a clean, enterprise user-safe refusal message without exposing internal detector names.
func (c *Client) UserMessage(result *GuardResult, direction string) string {
	dir := strings.ToUpper(strings.TrimSpace(direction))
	if dir == "OUTPUT" {
		if c.outputBlockedMessage != "" {
			return c.outputBlockedMessage
		}
		if c.blockedMessage != "" {
			return c.blockedMessage
		}
	} else if c.blockedMessage != "" {
		return c.blockedMessage
	}
	if result != nil {
		st := strings.TrimSpace(result.SafeText)
		low := strings.ToLower(st)
		if st != "" && !strings.HasPrefix(st, "⚠️") && !strings.HasPrefix(low, "held for human review:") && !strings.Contains(low, "security warning:") {
			return st
		}
	}
	if dir == "OUTPUT" {
		return DefaultOutputBlockedResponse
	}
	if result != nil && result.Action == ActionHumanReview {
		return DefaultReviewResponse
	}
	return DefaultBlockedResponse
}

func (c *Client) post(ctx context.Context, path string, payload map[string]any) (*GuardResult, error) {
	body, err := json.Marshal(payload)
	if err != nil {
		return nil, fmt.Errorf("soter: encode request body: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.baseURL+path, bytes.NewReader(body))
	if err != nil {
		return nil, fmt.Errorf("soter: build request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", userAgent)
	for k, v := range c.extraHeaders {
		req.Header.Set(k, v)
	}
	// The API key only ever goes in x-api-key, set last so it cannot be overridden.
	req.Header.Set("x-api-key", c.apiKey)

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("soter: request to %s failed: %w", path, err)
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("soter: read response body: %w", err)
	}

	return parseResponse(resp.StatusCode, resp.Header, respBody)
}

// parseResponse turns an HTTP response into a GuardResult or a typed *APIError.
func parseResponse(status int, header http.Header, body []byte) (*GuardResult, error) {
	if status >= 400 {
		return nil, newAPIError(status, header, body)
	}

	var result GuardResult
	if err := json.Unmarshal(body, &result); err != nil {
		return nil, fmt.Errorf("soter: decode response (status %d): %w", status, err)
	}
	return &result, nil
}

func newAPIError(status int, header http.Header, body []byte) *APIError {
	apiErr := &APIError{
		StatusCode: status,
		Body:       string(body),
		Message:    fmt.Sprintf("request failed with status %d", status),
	}

	// Prefer the server's "message" field when the body is JSON.
	var envelope struct {
		Message string `json:"message"`
		Error   string `json:"error"`
	}
	if len(body) > 0 && json.Unmarshal(body, &envelope) == nil {
		if envelope.Message != "" {
			apiErr.Message = envelope.Message
		} else if envelope.Error != "" {
			apiErr.Message = envelope.Error
		}
	}

	if status == http.StatusTooManyRequests {
		if ra := header.Get("Retry-After"); ra != "" {
			if secs, err := strconv.Atoi(strings.TrimSpace(ra)); err == nil {
				apiErr.RetryAfter = &secs
			}
		}
	}

	return apiErr
}

// GuardStreamOptions configures sliding-window token stream inspection.
type GuardStreamOptions struct {
	ChunkSize    int
	OverlapChars int
	GuardOptions
}

// GuardStreamEvent is emitted for each safe/redacted chunk, mid-stream block, or final summary.
type GuardStreamEvent struct {
	Type          string
	Text          string
	Redacted      bool
	Blocked       bool
	ChunksChecked int
	Verdict       *GuardResult
}

// GuardStream inspects a channel of LLM output tokens in sliding windows with low TTFT.
func (c *Client) GuardStream(ctx context.Context, tokens <-chan string, opts GuardStreamOptions, emit func(GuardStreamEvent)) error {
	chunkSize := opts.ChunkSize
	if chunkSize < 40 {
		chunkSize = 180
	}
	overlap := opts.OverlapChars
	if overlap < 0 {
		overlap = 0
	}
	if overlap == 0 && opts.OverlapChars == 0 {
		overlap = 80
	}

	var pending strings.Builder
	overlapTail := ""
	var fullText strings.Builder
	chunksChecked := 0

	inspect := func(segment string) (bool, error) {
		chunksChecked++
		windowText := overlapTail + segment
		verdict, err := c.GuardOutputWithOptions(ctx, windowText, opts.GuardOptions)
		if err != nil {
			return false, err
		}
		if !verdict.Allowed || verdict.Action == "BLOCK" || verdict.Action == "HUMAN_REVIEW" {
			emit(GuardStreamEvent{
				Type:          "blocked",
				Text:          c.UserMessage(verdict, "OUTPUT"),
				Blocked:       true,
				ChunksChecked: chunksChecked,
				Verdict:       verdict,
			})
			return true, nil
		}
		redacted := verdict.Action == "ALLOW_WITH_REDACTION" || verdict.Action == "REWRITE"
		outText := segment
		if redacted {
			replacement := verdict.SafeText
			if replacement == "" {
				replacement = verdict.RedactedText
			}
			if replacement != "" {
				if overlapTail != "" && strings.HasPrefix(replacement, overlapTail) {
					outText = replacement[len(overlapTail):]
				} else {
					outText = replacement
				}
			}
		}
		if overlap > 0 {
			if len(windowText) > overlap {
				overlapTail = windowText[len(windowText)-overlap:]
			} else {
				overlapTail = windowText
			}
		}
		fullText.WriteString(outText)
		emit(GuardStreamEvent{
			Type:          "chunk",
			Text:          outText,
			Redacted:      redacted,
			ChunksChecked: chunksChecked,
			Verdict:       verdict,
		})
		return false, nil
	}

	for tok := range tokens {
		if tok == "" {
			continue
		}
		pending.WriteString(tok)
		cur := pending.String()
		trimmed := strings.TrimRight(cur, " \t\r")
		endsBoundary := len(trimmed) > 0 && strings.ContainsRune(".!?\n", rune(trimmed[len(trimmed)-1]))
		if (len(cur) >= chunkSize && endsBoundary) || len(cur) >= chunkSize*2 {
			pending.Reset()
			blocked, err := inspect(cur)
			if err != nil {
				return err
			}
			if blocked {
				emit(GuardStreamEvent{Type: "done", Text: fullText.String(), Blocked: true, ChunksChecked: chunksChecked})
				return nil
			}
		}
	}

	if pending.Len() > 0 {
		blocked, err := inspect(pending.String())
		if err != nil {
			return err
		}
		if blocked {
			emit(GuardStreamEvent{Type: "done", Text: fullText.String(), Blocked: true, ChunksChecked: chunksChecked})
			return nil
		}
	}

	emit(GuardStreamEvent{Type: "done", Text: fullText.String(), Blocked: false, ChunksChecked: chunksChecked})
	return nil
}