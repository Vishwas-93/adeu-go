package adeu

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

const (
	defaultHTTPTimeout      = 60 * time.Second
	maxHealthResponseBytes  = 1 << 20   // 1 MiB
	maxPayloadResponseBytes = 100 << 20 // 100 MiB
	maxErrorSnippetBytes    = 1024
)

var defaultHTTPClient = &http.Client{
	Timeout: defaultHTTPTimeout,
}

// Client talks to the Adeu HTTP sidecar (/health, /extract, /apply).
type Client struct {
	BaseURL    string
	HTTPClient *http.Client
}

// New creates a new Adeu sidecar client.
func New(baseURL string) *Client {
	return &Client{
		BaseURL: strings.TrimRight(strings.TrimSpace(baseURL), "/"),
		HTTPClient: &http.Client{
			Timeout: defaultHTTPTimeout,
		},
	}
}

// Change represents one operation in Adeu's process_batch API.
// Supported Type values:
//   - "modify"     (TargetText, NewText, MatchMode, Regex, Comment)
//   - "accept"     (TargetID, Part, Comment)
//   - "reject"     (TargetID, Part, Comment)
//   - "reply"      (TargetID, Text)
//   - "insert_row" (TargetText, Position: "above"|"below", Cells)
//   - "delete_row" (TargetText)
//   - "set_field"  (Field, Value, MatchMode, Comment)
type Change struct {
	Type       string   `json:"type"`
	TargetText string   `json:"target_text,omitempty"`
	NewText    string   `json:"new_text"`
	TargetID   string   `json:"target_id,omitempty"`
	Part       string   `json:"part,omitempty"`
	Text       string   `json:"text,omitempty"`
	Position   string   `json:"position,omitempty"`
	Cells      []string `json:"cells,omitempty"`
	Field      string   `json:"field,omitempty"`
	Value      string   `json:"value,omitempty"`
	Comment    string   `json:"comment,omitempty"`
	MatchMode  string   `json:"match_mode,omitempty"`
	Regex      bool     `json:"regex,omitempty"`
}

// ApplyOptions configures how Adeu applies a batch of changes.
type ApplyOptions struct {
	Author    string
	AcceptAll bool // true = clean document; false = Word Track Changes (redlines)
	Partial   bool // true = salvage mode (apply valid edits, report failures)
}

// ApplyResult holds the modified DOCX bytes and Adeu's batch report.
type ApplyResult struct {
	DocxBytes []byte
	Report    any
	Skipped   []string
}

func safeContext(ctx context.Context) context.Context {
	if ctx == nil {
		return context.Background()
	}
	return ctx
}

func (c *Client) prepare(path string) (*http.Client, string, error) {
	if c == nil {
		return nil, "", errors.New("adeu: client is nil")
	}
	base := strings.TrimRight(strings.TrimSpace(c.BaseURL), "/")
	if base == "" {
		return nil, "", errors.New("adeu: base URL is empty")
	}
	hc := c.HTTPClient
	if hc == nil {
		hc = defaultHTTPClient
	}
	return hc, base + path, nil
}

func readBodyLimited(r io.Reader, limit int64) ([]byte, error) {
	if r == nil {
		return nil, nil
	}
	data, err := io.ReadAll(io.LimitReader(r, limit+1))
	if err != nil {
		return nil, err
	}
	if int64(len(data)) > limit {
		return nil, fmt.Errorf("adeu: response body exceeds limit of %d bytes", limit)
	}
	return data, nil
}

func errorSnippet(b []byte) string {
	if len(b) <= maxErrorSnippetBytes {
		return string(b)
	}
	return string(b[:maxErrorSnippetBytes]) + "...(truncated)"
}

func doRequest(hc *http.Client, req *http.Request, maxRespBytes int64) (int, []byte, error) {
	resp, err := hc.Do(req)
	if err != nil {
		return 0, nil, err
	}
	if resp == nil {
		return 0, nil, errors.New("adeu: nil HTTP response")
	}
	if resp.Body != nil {
		defer resp.Body.Close()
	}
	body, err := readBodyLimited(resp.Body, maxRespBytes)
	if err != nil {
		return resp.StatusCode, nil, err
	}
	return resp.StatusCode, body, nil
}

// Health checks that the sidecar is reachable and returns the engine identifier.
func (c *Client) Health(ctx context.Context) (string, error) {
	hc, endpoint, err := c.prepare("/health")
	if err != nil {
		return "", err
	}
	req, err := http.NewRequestWithContext(safeContext(ctx), http.MethodGet, endpoint, nil)
	if err != nil {
		return "", err
	}
	status, body, err := doRequest(hc, req, maxHealthResponseBytes)
	if err != nil {
		return "", err
	}
	if status != http.StatusOK {
		return "", fmt.Errorf("adeu health status %d: %s", status, errorSnippet(body))
	}
	var out struct {
		Status string `json:"status"`
		Engine string `json:"engine"`
	}
	if err := json.Unmarshal(body, &out); err != nil {
		return "", fmt.Errorf("adeu health decode: %w", err)
	}
	return out.Engine, nil
}

// Extract converts a DOCX byte slice into Adeu's Markdown representation.
func (c *Client) Extract(ctx context.Context, docxBytes []byte) (string, error) {
	hc, endpoint, err := c.prepare("/extract")
	if err != nil {
		return "", err
	}
	if len(docxBytes) == 0 {
		return "", errors.New("adeu: docxBytes is empty")
	}
	req, err := http.NewRequestWithContext(safeContext(ctx), http.MethodPost, endpoint, bytes.NewReader(docxBytes))
	if err != nil {
		return "", err
	}
	req.Header.Set("Content-Type", "application/octet-stream")

	status, body, err := doRequest(hc, req, maxPayloadResponseBytes)
	if err != nil {
		return "", err
	}
	if status != http.StatusOK {
		return "", fmt.Errorf("adeu extract status %d: %s", status, errorSnippet(body))
	}
	var out struct {
		Markdown string `json:"markdown"`
	}
	if err := json.Unmarshal(body, &out); err != nil {
		return "", fmt.Errorf("adeu extract decode: %w", err)
	}
	return out.Markdown, nil
}

// Apply applies a batch of Adeu changes to docxBytes and returns the modified DOCX.
func (c *Client) Apply(ctx context.Context, docxBytes []byte, changes []Change, opts ApplyOptions) (*ApplyResult, error) {
	hc, endpoint, err := c.prepare("/apply")
	if err != nil {
		return nil, err
	}
	if len(docxBytes) == 0 {
		return nil, errors.New("adeu: docxBytes is empty")
	}
	if changes == nil {
		changes = []Change{}
	}
	author := opts.Author
	if strings.TrimSpace(author) == "" {
		author = "Adeu AI"
	}
	payload := struct {
		DocxBase64 string   `json:"docx_base64"`
		Changes    []Change `json:"changes"`
		Author     string   `json:"author"`
		AcceptAll  bool     `json:"accept_all"`
		Partial    bool     `json:"partial"`
	}{
		DocxBase64: base64.StdEncoding.EncodeToString(docxBytes),
		Changes:    changes,
		Author:     author,
		AcceptAll:  opts.AcceptAll,
		Partial:    opts.Partial,
	}

	reqBody, err := json.Marshal(payload)
	if err != nil {
		return nil, err
	}
	req, err := http.NewRequestWithContext(safeContext(ctx), http.MethodPost, endpoint, bytes.NewReader(reqBody))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/json")

	status, body, err := doRequest(hc, req, maxPayloadResponseBytes)
	if err != nil {
		return nil, err
	}
	if status != http.StatusOK {
		return nil, fmt.Errorf("adeu apply status %d: %s", status, errorSnippet(body))
	}

	var out struct {
		DocxBase64 string   `json:"docx_base64"`
		Report     any      `json:"report"`
		Skipped    []string `json:"skipped"`
	}
	if err := json.Unmarshal(body, &out); err != nil {
		return nil, fmt.Errorf("adeu apply decode: %w", err)
	}
	if out.DocxBase64 == "" {
		return nil, errors.New("adeu: empty docx_base64 in response")
	}
	outBytes, err := base64.StdEncoding.DecodeString(out.DocxBase64)
	if err != nil {
		return nil, fmt.Errorf("decode docx_base64: %w", err)
	}
	return &ApplyResult{
		DocxBytes: outBytes,
		Report:    out.Report,
		Skipped:   out.Skipped,
	}, nil
}
