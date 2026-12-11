# adeu-go

Zero-dependency Go SDK and Node.js sidecar wrapper for [`@adeu/core`](https://www.npmjs.com/package/@adeu/core) DOCX extraction, surgical redlining, and clause editing.

## Start the Sidecar

```bash
cd sidecar
npm install
node server.mjs
```

Or with Docker:

```bash
cd sidecar
docker build -t adeu-sidecar .
docker run -p 8099:8099 adeu-sidecar
```

## Go Usage

```go
package main

import (
	"context"
	"os"

	adeu "github.com/Vishwas-93/adeu-go"
)

func main() {
	client := adeu.New("http://127.0.0.1:8099")
	ctx := context.Background()

	docxBytes, _ := os.ReadFile("contract.docx")
	md, _ := client.Extract(ctx, docxBytes)
	_ = md

	res, _ := client.Apply(ctx, docxBytes, []adeu.Change{
		{
			Type:       "modify",
			TargetText: "[SUPPLIER NAME]",
			NewText:    "Globex Corporation",
			MatchMode:  "all",
		},
	}, adeu.ApplyOptions{
		Author:    "Adeu AI",
		AcceptAll: true,
		Partial:   true,
	})

	_ = os.WriteFile("contract-updated.docx", res.DocxBytes, 0o644)
}
```

## Test

With the sidecar running on `http://127.0.0.1:8099`:

```bash
go test -v ./...
```
