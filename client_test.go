package adeu

import (
	"archive/zip"
	"bytes"
	"context"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"sync"
	"testing"
)

func buildSampleDocx(t *testing.T) []byte {
	t.Helper()
	buf := new(bytes.Buffer)
	zw := zip.NewWriter(buf)

	files := map[string]string{
		"[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
  <Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
</Types>`,
		"_rels/.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
		"word/_rels/document.xml.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdHeader" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>
  <Relationship Id="rIdFooter" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>
</Relationships>`,
		"word/header1.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p><w:r><w:t>CONFIDENTIAL MASTER SERVICES AGREEMENT</w:t></w:r></w:p>
</w:hdr>`,
		"word/footer1.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p><w:r><w:t>Acme Legal Template v1.0</w:t></w:r></w:p>
</w:ftr>`,
		"word/document.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p><w:r><w:t>MASTER SERVICES AGREEMENT</w:t></w:r></w:p>
    <w:p><w:r><w:t>This Agreement is entered into by and between Buyer and [SUPPLIER NAME] effective [EFFECTIVE DATE].</w:t></w:r></w:p>
    <w:p><w:r><w:t>1. Services. [SUPPLIER NAME] shall provide the services described in each Statement of Work.</w:t></w:r></w:p>
    <w:p><w:r><w:t>2. Rebate. Supplier shall pay Buyer an annual rebate of 5% on all invoiced fees.</w:t></w:r></w:p>
    <w:p><w:r><w:t>3. Governing Law. This Agreement is governed by the laws of the State of New York.</w:t></w:r></w:p>
    <w:sectPr>
      <w:headerReference w:type="default" r:id="rIdHeader"/>
      <w:footerReference w:type="default" r:id="rIdFooter"/>
    </w:sectPr>
  </w:body>
</w:document>`,
	}

	for name, content := range files {
		w, err := zw.Create(name)
		if err != nil {
			t.Fatalf("zip create %s: %v", name, err)
		}
		if _, err := w.Write([]byte(content)); err != nil {
			t.Fatalf("zip write %s: %v", name, err)
		}
	}
	if err := zw.Close(); err != nil {
		t.Fatalf("zip close: %v", err)
	}
	return buf.Bytes()
}

func TestAdeuSidecarEndToEnd(t *testing.T) {
	ctx := context.Background()
	var client *Client
	if baseURL := os.Getenv("ADEU_URL"); baseURL != "" {
		client = New(baseURL)
	} else {
		var closeFn func() error
		var err error
		client, closeFn, err = StartLocal(ctx)
		if err != nil {
			t.Fatalf("StartLocal failed: %v", err)
		}
		defer closeFn()
	}

	engine, err := client.Health(ctx)
	if err != nil {
		t.Fatalf("Health failed: %v", err)
	}
	t.Logf("Sidecar healthy: engine=%s", engine)

	origDocx := buildSampleDocx(t)
	md, err := client.Extract(ctx, origDocx)
	if err != nil {
		t.Fatalf("Extract failed: %v", err)
	}
	if !strings.Contains(md, "[SUPPLIER NAME]") || !strings.Contains(md, "2. Rebate.") {
		t.Fatalf("expected template content in extracted markdown")
	}

	changes := []Change{
		{
			Type:       "modify",
			TargetText: "[SUPPLIER NAME]",
			NewText:    "Globex Corporation",
			MatchMode:  "all",
		},
		{
			Type:       "modify",
			TargetText: "[EFFECTIVE DATE]",
			NewText:    "10th December 2026",
		},
		{
			Type:       "modify",
			TargetText: "2. Rebate. Supplier shall pay Buyer an annual rebate of 5% on all invoiced fees.",
			NewText:    "",
		},
		{
			Type:       "modify",
			TargetText: "State of New York",
			NewText:    "State of Delaware",
		},
	}

	res, err := client.Apply(ctx, origDocx, changes, ApplyOptions{
		Author:    "Adeu AI",
		AcceptAll: true,
		Partial:   true,
	})
	if err != nil {
		t.Fatalf("Apply failed: %v", err)
	}

	updatedMD, err := client.Extract(ctx, res.DocxBytes)
	if err != nil {
		t.Fatalf("Re-extract failed: %v", err)
	}

	if strings.Contains(updatedMD, "[SUPPLIER NAME]") {
		t.Errorf("placeholder [SUPPLIER NAME] was not replaced")
	}
	if !strings.Contains(updatedMD, "Globex Corporation") {
		t.Errorf("expected Globex Corporation in updated doc")
	}
	if strings.Contains(updatedMD, "Rebate") {
		t.Errorf("Clause 2 (Rebate) should have been removed")
	}
	if !strings.Contains(updatedMD, "State of Delaware") {
		t.Errorf("expected State of Delaware in updated doc")
	}
	if !strings.Contains(updatedMD, "CONFIDENTIAL MASTER SERVICES AGREEMENT") {
		t.Errorf("header was lost")
	}
	if !strings.Contains(updatedMD, "Acme Legal Template v1.0") {
		t.Errorf("footer was lost")
	}
}

type nilResponseTransport struct{}

func (nilResponseTransport) RoundTrip(*http.Request) (*http.Response, error) {
	return nil, nil
}

func TestClientDefensiveNilAndInvalidInputs(t *testing.T) {
	// 1. Nil client must return errors, never panic.
	var nilClient *Client
	if _, err := nilClient.Health(context.Background()); err == nil {
		t.Errorf("expected error for nil client Health")
	}
	if _, err := nilClient.Extract(context.Background(), []byte("x")); err == nil {
		t.Errorf("expected error for nil client Extract")
	}
	if _, err := nilClient.Apply(context.Background(), []byte("x"), nil, ApplyOptions{}); err == nil {
		t.Errorf("expected error for nil client Apply")
	}

	// 2. Empty BaseURL must return errors, never panic.
	emptyClient := &Client{BaseURL: "   "}
	if _, err := emptyClient.Health(context.Background()); err == nil {
		t.Errorf("expected error for empty BaseURL Health")
	}
	if _, err := emptyClient.Extract(context.Background(), []byte("x")); err == nil {
		t.Errorf("expected error for empty BaseURL Extract")
	}
	if _, err := emptyClient.Apply(context.Background(), []byte("x"), nil, ApplyOptions{}); err == nil {
		t.Errorf("expected error for empty BaseURL Apply")
	}

	// 3. Client with nil HTTPClient and nil context must not panic.
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/health":
			_, _ = w.Write([]byte(`{"status":"ok","engine":"mock"}`))
		case "/extract":
			_, _ = w.Write([]byte(`{"markdown":"hello"}`))
		case "/apply":
			_, _ = w.Write([]byte(`{"docx_base64":"aGVsbG8=","report":{},"skipped":[]}`))
		default:
			w.WriteHeader(http.StatusNotFound)
		}
	}))
	defer srv.Close()

	c := &Client{BaseURL: srv.URL + "/"} // intentionally nil HTTPClient and trailing slash
	if eng, err := c.Health(nil); err != nil || eng != "mock" {
		t.Fatalf("Health with nil ctx/HTTPClient failed: eng=%q err=%v", eng, err)
	}
	if md, err := c.Extract(nil, []byte("docx")); err != nil || md != "hello" {
		t.Fatalf("Extract with nil ctx/HTTPClient failed: md=%q err=%v", md, err)
	}
	if res, err := c.Apply(nil, []byte("docx"), nil, ApplyOptions{}); err != nil || string(res.DocxBytes) != "hello" {
		t.Fatalf("Apply with nil ctx/changes/HTTPClient failed: res=%+v err=%v", res, err)
	}

	// 4. Empty docxBytes must fail fast.
	if _, err := c.Extract(context.Background(), nil); err == nil {
		t.Errorf("expected error for empty docxBytes in Extract")
	}
	if _, err := c.Apply(context.Background(), []byte{}, nil, ApplyOptions{}); err == nil {
		t.Errorf("expected error for empty docxBytes in Apply")
	}

	// 5. Buggy RoundTripper returning (nil, nil) must not panic.
	badRTClient := &Client{
		BaseURL:    srv.URL,
		HTTPClient: &http.Client{Transport: nilResponseTransport{}},
	}
	if _, err := badRTClient.Health(context.Background()); err == nil {
		t.Errorf("expected error for nil HTTP response")
	}
}

func TestClientMalformedResponses(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/badjson/health", "/badjson/extract", "/badjson/apply":
			_, _ = w.Write([]byte(`{not valid json`))
		case "/emptyb64/apply":
			_, _ = w.Write([]byte(`{"docx_base64":"","report":{}}`))
		case "/badb64/apply":
			_, _ = w.Write([]byte(`{"docx_base64":"!!!not-base64!!!","report":{}}`))
		case "/hugeerr/health":
			w.WriteHeader(http.StatusInternalServerError)
			_, _ = w.Write([]byte(strings.Repeat("E", 4096)))
		case "/toolarge/health":
			_, _ = w.Write(bytes.Repeat([]byte("A"), maxHealthResponseBytes+10))
		default:
			w.WriteHeader(http.StatusNotFound)
		}
	}))
	defer srv.Close()

	ctx := context.Background()

	badJSON := New(srv.URL + "/badjson")
	if _, err := badJSON.Health(ctx); err == nil {
		t.Errorf("expected decode error for bad JSON health")
	}
	if _, err := badJSON.Extract(ctx, []byte("x")); err == nil {
		t.Errorf("expected decode error for bad JSON extract")
	}
	if _, err := badJSON.Apply(ctx, []byte("x"), nil, ApplyOptions{}); err == nil {
		t.Errorf("expected decode error for bad JSON apply")
	}

	emptyB64 := New(srv.URL + "/emptyb64")
	if _, err := emptyB64.Apply(ctx, []byte("x"), nil, ApplyOptions{}); err == nil {
		t.Errorf("expected error for empty docx_base64")
	}

	badB64 := New(srv.URL + "/badb64")
	if _, err := badB64.Apply(ctx, []byte("x"), nil, ApplyOptions{}); err == nil {
		t.Errorf("expected error for invalid base64")
	}

	hugeErr := New(srv.URL + "/hugeerr")
	_, err := hugeErr.Health(ctx)
	if err == nil || !strings.Contains(err.Error(), "truncated") {
		t.Errorf("expected truncated error snippet, got: %v", err)
	}

	tooLarge := New(srv.URL + "/toolarge")
	if _, err := tooLarge.Health(ctx); err == nil || !strings.Contains(err.Error(), "exceeds limit") {
		t.Errorf("expected size limit error, got: %v", err)
	}
}

func TestStartLocalResilience(t *testing.T) {
	// 1. Pre-canceled context must fail fast and return a safe non-nil cleanup.
	canceledCtx, cancel := context.WithCancel(context.Background())
	cancel()
	_, closeFn, err := StartLocal(canceledCtx)
	if err == nil {
		_ = closeFn()
		t.Fatalf("expected error for canceled context")
	}
	if closeFn == nil {
		t.Fatalf("expected non-nil noop cleanup on error")
	}
	if err := closeFn(); err != nil {
		t.Errorf("noop cleanup returned error: %v", err)
	}

	// 2. Nil context must work and cleanup must be idempotent under concurrency.
	client, cleanup, err := StartLocal(nil)
	if err != nil {
		t.Fatalf("StartLocal(nil) failed: %v", err)
	}
	if _, err := client.Health(context.Background()); err != nil {
		t.Fatalf("Health failed: %v", err)
	}

	var wg sync.WaitGroup
	for i := 0; i < 5; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			_ = cleanup()
		}()
	}
	wg.Wait()
}

func TestSidecarAdversarialInputsAndConcurrency(t *testing.T) {
	ctx := context.Background()
	client, closeFn, err := StartLocal(ctx)
	if err != nil {
		t.Fatalf("StartLocal failed: %v", err)
	}
	defer closeFn()

	// Garbage bytes to Extract and Apply must return errors without crashing sidecar.
	garbage := []byte("this is definitely not a valid docx zip archive")
	if _, err := client.Extract(ctx, garbage); err == nil {
		t.Errorf("expected error extracting garbage bytes")
	}
	if _, err := client.Apply(ctx, garbage, []Change{{Type: "modify", TargetText: "a", NewText: "b"}}, ApplyOptions{}); err == nil {
		t.Errorf("expected error applying to garbage bytes")
	}

	// Non-DOCX valid zip archive.
	zipBuf := new(bytes.Buffer)
	zw := zip.NewWriter(zipBuf)
	w, _ := zw.Create("hello.txt")
	_, _ = w.Write([]byte("not a docx"))
	_ = zw.Close()
	if _, err := client.Extract(ctx, zipBuf.Bytes()); err == nil {
		t.Errorf("expected error extracting non-docx zip")
	}
	if _, err := client.Apply(ctx, zipBuf.Bytes(), nil, ApplyOptions{}); err == nil {
		t.Errorf("expected error applying to non-docx zip")
	}

	// Malformed raw HTTP requests directly to /apply and unknown paths.
	rawBodies := []string{
		`{bad json`,
		`null`,
		`[]`,
		`"just a string"`,
		`{"docx_base64": 12345}`,
		`{"docx_base64": "abc", "changes": "not-an-array"}`,
		`{"docx_base64": "abc", "changes": [null]}`,
		`{"docx_base64": "abc", "changes": [123]}`,
	}
	for _, body := range rawBodies {
		resp, err := http.Post(client.BaseURL+"/apply", "application/json", strings.NewReader(body))
		if err != nil {
			t.Fatalf("POST /apply failed for %q: %v", body, err)
		}
		_ = resp.Body.Close()
		if resp.StatusCode != http.StatusBadRequest {
			t.Errorf("expected 400 for body %q, got %d", body, resp.StatusCode)
		}
	}

	// Unknown route -> 404.
	resp, err := http.Get(client.BaseURL + "/does-not-exist")
	if err != nil {
		t.Fatalf("GET /does-not-exist failed: %v", err)
	}
	_ = resp.Body.Close()
	if resp.StatusCode != http.StatusNotFound {
		t.Errorf("expected 404, got %d", resp.StatusCode)
	}

	// Concurrent mix of valid and invalid calls under -race.
	validDocx := buildSampleDocx(t)
	var wg sync.WaitGroup
	errCh := make(chan error, 20)
	for i := 0; i < 8; i++ {
		wg.Add(1)
		go func(idx int) {
			defer wg.Done()
			if idx%2 == 0 {
				if _, err := client.Extract(ctx, validDocx); err != nil {
					errCh <- err
					return
				}
				res, err := client.Apply(ctx, validDocx, nil, ApplyOptions{AcceptAll: true, Partial: true})
				if err != nil {
					errCh <- err
					return
				}
				if len(res.DocxBytes) == 0 {
					errCh <- err
				}
			} else {
				_, _ = client.Extract(ctx, garbage)
				if _, err := client.Health(ctx); err != nil {
					errCh <- err
				}
			}
		}(i)
	}
	wg.Wait()
	close(errCh)
	for err := range errCh {
		if err != nil {
			t.Errorf("concurrent request failed: %v", err)
		}
	}

	// Final health check confirms sidecar survived everything.
	if _, err := client.Health(ctx); err != nil {
		t.Fatalf("sidecar unhealthy after adversarial + concurrent tests: %v", err)
	}
}

func TestCappedBuffer(t *testing.T) {
	cb := newCappedBuffer(16)
	var wg sync.WaitGroup
	for i := 0; i < 10; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			n, err := cb.Write([]byte("0123456789"))
			if err != nil || n != 10 {
				t.Errorf("unexpected write result: n=%d err=%v", n, err)
			}
		}()
	}
	wg.Wait()
	if got := len(cb.String()); got != 16 {
		t.Errorf("expected capped length 16, got %d", got)
	}
}
