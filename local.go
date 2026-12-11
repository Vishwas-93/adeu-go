package adeu

import (
	"bytes"
	"context"
	_ "embed"
	"fmt"
	"net"
	"os"
	"os/exec"
	"strconv"
	"time"
)

//go:embed sidecar/dist/server.bundle.mjs
var embeddedServerBundle []byte

// StartLocal starts an embedded Node.js Adeu sidecar on a random free localhost
// port and returns a ready Client along with a cleanup function that stops the
// Node process and removes the temporary bundle file.
//
// Requires `node` (Node.js 20+) in PATH.
func StartLocal(ctx context.Context) (*Client, func() error, error) {
	nodeBin, err := exec.LookPath("node")
	if err != nil {
		return nil, nil, fmt.Errorf("adeu.StartLocal: node not found in PATH: %w", err)
	}

	// Pick a free localhost port.
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		return nil, nil, fmt.Errorf("adeu.StartLocal: find free port: %w", err)
	}
	port := ln.Addr().(*net.TCPAddr).Port
	_ = ln.Close()

	// Write embedded bundle to a temporary .mjs file.
	tmpFile, err := os.CreateTemp("", "adeu-server-*.mjs")
	if err != nil {
		return nil, nil, fmt.Errorf("adeu.StartLocal: create temp file: %w", err)
	}
	tmpPath := tmpFile.Name()
	if _, err := tmpFile.Write(embeddedServerBundle); err != nil {
		_ = tmpFile.Close()
		_ = os.Remove(tmpPath)
		return nil, nil, fmt.Errorf("adeu.StartLocal: write bundle: %w", err)
	}
	if err := tmpFile.Close(); err != nil {
		_ = os.Remove(tmpPath)
		return nil, nil, fmt.Errorf("adeu.StartLocal: close bundle: %w", err)
	}

	var stderr bytes.Buffer
	cmd := exec.Command(nodeBin, tmpPath)
	cmd.Env = append(os.Environ(), "PORT="+strconv.Itoa(port))
	cmd.Stderr = &stderr

	if err := cmd.Start(); err != nil {
		_ = os.Remove(tmpPath)
		return nil, nil, fmt.Errorf("adeu.StartLocal: start node: %w", err)
	}

	cleanup := func() error {
		var firstErr error
		if cmd.Process != nil {
			_ = cmd.Process.Kill()
			_ = cmd.Wait()
		}
		if err := os.Remove(tmpPath); err != nil && !os.IsNotExist(err) {
			firstErr = err
		}
		return firstErr
	}

	client := New(fmt.Sprintf("http://127.0.0.1:%d", port))

	// Wait for /health to become ready.
	deadline := time.Now().Add(10 * time.Second)
	for time.Now().Before(deadline) {
		if ctx.Err() != nil {
			_ = cleanup()
			return nil, nil, ctx.Err()
		}
		if _, err := client.Health(ctx); err == nil {
			return client, cleanup, nil
		}
		time.Sleep(50 * time.Millisecond)
	}

	_ = cleanup()
	return nil, nil, fmt.Errorf("adeu.StartLocal: sidecar did not become healthy on port %d (stderr: %s)", port, stderr.String())
}
