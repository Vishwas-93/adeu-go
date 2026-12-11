package adeu

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

// Client talks to the Adeu HTTP sidecar (/health, /extract, /apply).
type Client struct {
	BaseURL    string
	HTTPClient *http.Client
}

// New creates a new Adeu sidecar client.
func New(baseURL string) *Client {
	return &Client{
		BaseURL: strings.TrimRight(baseURL, "/"),
		HTTPClient: &http.Client{
			Timeout: 60 * time.Second,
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

// Health checks that the sidecar is reachable and returns the engine identifier.
func (c *Client) Health(ctx context.Context) (string, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.BaseURL+"/health", nil)
	if err != nil {
		return "", err
	}
	resp, err := c.HTTPClient.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		b, _ := io.ReadAll(resp.Body)
		return "", fmt.Errorf("adeu health status %d: %s", resp.StatusCode, string(b))
	}
	var out struct {
		Status string `json:"status"`
		Engine string `json:"engine"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil {
		return "", err
	}
	return out.Engine, nil
}

// Extract converts a DOCX byte slice into Adeu's Markdown representation.
func (c *Client) Extract(ctx context.Context, docxBytes []byte) (string, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.BaseURL+"/extract", bytes.NewReader(docxBytes))
	if err != nil {
		return "", err
	}
	req.Header.Set("Content-Type", "application/octet-stream")

	resp, err := c.HTTPClient.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", err
	}
	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("adeu extract status %d: %s", resp.StatusCode, string(body))
	}
	var out struct {
		Markdown string `json:"markdown"`
	}
	if err := json.Unmarshal(body, &out); err != nil {
		return "", err
	}
	return out.Markdown, nil
}

// Apply applies a batch of Adeu changes to docxBytes and returns the modified DOCX.
func (c *Client) Apply(ctx context.Context, docxBytes []byte, changes []Change, opts ApplyOptions) (*ApplyResult, error) {
	author := opts.Author
	if author == "" {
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
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.BaseURL+"/apply", bytes.NewReader(reqBody))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := c.HTTPClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("adeu apply status %d: %s", resp.StatusCode, string(body))
	}

	var out struct {
		DocxBase64 string   `json:"docx_base64"`
		Report     any      `json:"report"`
		Skipped    []string `json:"skipped"`
	}
	if err := json.Unmarshal(body, &out); err != nil {
		return nil, err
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
