# adeu-go

Zero-dependency Go SDK and Node.js sidecar wrapper for [`@adeu/core`](https://www.npmjs.com/package/@adeu/core) DOCX extraction, surgical redlining, and clause editing.

## Quick Start (Embedded Local Sidecar)

Requires `node` (Node.js 20+) in `PATH`. No `npm install` or separate server needed:

```go
package main

import (
	"context"
	"os"

	adeu "github.com/Vishwas-93/adeu-go"
)

func main() {
	ctx := context.Background()
	client, closeFn, err := adeu.StartLocal(ctx)
	if err != nil {
		panic(err)
	}
	defer closeFn()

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

## External Sidecar Mode (Kubernetes / Docker)

```bash
cd sidecar
docker build -t adeu-sidecar .
docker run -p 8099:8099 adeu-sidecar
```

Then connect with `adeu.New("http://127.0.0.1:8099")`.

## Test

With the sidecar running on `http://127.0.0.1:8099`:

```bash
go test -v ./...
```
