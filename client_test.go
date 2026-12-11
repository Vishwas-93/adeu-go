package adeu

import (
	"archive/zip"
	"bytes"
	"context"
	"os"
	"strings"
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
