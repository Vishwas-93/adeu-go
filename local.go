package adeu

import (
	"bytes"
	"context"
	_ "embed"
	"errors"
	"fmt"
	"io"
	"net"
	"os"
	"os/exec"
	"strconv"
	"strings"
	"sync"
	"time"
)

//go:embed sidecar/dist/server.bundle.mjs
var embeddedServerBundle []byte

const (
	localStartupTimeout  = 10 * time.Second
	localProbeTimeout    = 1 * time.Second
	localPollInterval    = 50 * time.Millisecond
	localShutdownTimeout = 5 * time.Second
	localMaxStderrBytes  = 64 * 1024 // 64 KiB
	localMaxStartRetries = 3
)

func noopCleanup() error { return nil }

// cappedBuffer is a concurrency-safe io.Writer that retains at most max bytes
// and silently discards subsequent writes so a long-lived child process can
// never exhaust memory or block on stderr.
type cappedBuffer struct {
	mu  sync.Mutex
	buf bytes.Buffer
	max int
}

func newCappedBuffer(max int) *cappedBuffer {
	return &cappedBuffer{max: max}
}

func (b *cappedBuffer) Write(p []byte) (int, error) {
	b.mu.Lock()
	defer b.mu.Unlock()
	remaining := b.max - b.buf.Len()
	if remaining > 0 {
		if len(p) > remaining {
			_, _ = b.buf.Write(p[:remaining])
		} else {
			_, _ = b.buf.Write(p)
		}
	}
	return len(p), nil
}

func (b *cappedBuffer) String() string {
	b.mu.Lock()
	defer b.mu.Unlock()
	return b.buf.String()
}

func findFreePort() (int, error) {
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		return 0, err
	}
	defer ln.Close()
	tcpAddr, ok := ln.Addr().(*net.TCPAddr)
	if !ok {
		return 0, fmt.Errorf("unexpected listener address type %T", ln.Addr())
	}
	return tcpAddr.Port, nil
}

// StartLocal starts an embedded Node.js Adeu sidecar on a random free localhost
// port and returns a ready Client along with an idempotent cleanup function
// that stops the Node process and removes the temporary bundle file.
//
// Requires `node` (Node.js 20+) in PATH.
func StartLocal(ctx context.Context) (*Client, func() error, error) {
	ctx = safeContext(ctx)

	if len(embeddedServerBundle) == 0 {
		return nil, noopCleanup, errors.New("adeu.StartLocal: embedded server bundle is empty")
	}

	nodeBin, err := exec.LookPath("node")
	if err != nil {
		return nil, noopCleanup, fmt.Errorf("adeu.StartLocal: node not found in PATH: %w", err)
	}

	// Write embedded bundle once to a temporary .mjs file.
	tmpFile, err := os.CreateTemp("", "adeu-server-*.mjs")
	if err != nil {
		return nil, noopCleanup, fmt.Errorf("adeu.StartLocal: create temp file: %w", err)
	}
	tmpPath := tmpFile.Name()
	if _, err := tmpFile.Write(embeddedServerBundle); err != nil {
		_ = tmpFile.Close()
		_ = os.Remove(tmpPath)
		return nil, noopCleanup, fmt.Errorf("adeu.StartLocal: write bundle: %w", err)
	}
	if err := tmpFile.Close(); err != nil {
		_ = os.Remove(tmpPath)
		return nil, noopCleanup, fmt.Errorf("adeu.StartLocal: close bundle: %w", err)
	}

	var lastErr error
	for attempt := 0; attempt < localMaxStartRetries; attempt++ {
		if ctx.Err() != nil {
			_ = os.Remove(tmpPath)
			return nil, noopCleanup, ctx.Err()
		}

		client, cleanup, retryable, err := startLocalAttempt(ctx, nodeBin, tmpPath)
		if err == nil {
			return client, cleanup, nil
		}
		lastErr = err
		if !retryable {
			break
		}
	}

	_ = os.Remove(tmpPath)
	return nil, noopCleanup, lastErr
}

func startLocalAttempt(ctx context.Context, nodeBin, tmpPath string) (*Client, func() error, bool, error) {
	port, err := findFreePort()
	if err != nil {
		return nil, noopCleanup, false, fmt.Errorf("adeu.StartLocal: find free port: %w", err)
	}

	stderr := newCappedBuffer(localMaxStderrBytes)
	cmd := exec.Command(nodeBin, tmpPath)
	cmd.Env = append(os.Environ(), "PORT="+strconv.Itoa(port))
	cmd.Stdout = io.Discard
	cmd.Stderr = stderr

	if err := cmd.Start(); err != nil {
		return nil, noopCleanup, false, fmt.Errorf("adeu.StartLocal: start node: %w", err)
	}

	waitDone := make(chan error, 1)
	go func() {
		waitDone <- cmd.Wait()
	}()

	stopProcess := func() {
		if cmd.Process != nil {
			_ = cmd.Process.Kill()
		}
		select {
		case <-waitDone:
		case <-time.After(localShutdownTimeout):
		}
	}

	var cleanupOnce sync.Once
	var cleanupErr error
	cleanup := func() error {
		cleanupOnce.Do(func() {
			stopProcess()
			if err := os.Remove(tmpPath); err != nil && !os.IsNotExist(err) {
				cleanupErr = err
			}
		})
		return cleanupErr
	}

	client := New(fmt.Sprintf("http://127.0.0.1:%d", port))

	deadline := time.NewTimer(localStartupTimeout)
	defer deadline.Stop()
	ticker := time.NewTicker(localPollInterval)
	defer ticker.Stop()

	checkHealth := func() bool {
		probeCtx, cancel := context.WithTimeout(ctx, localProbeTimeout)
		defer cancel()
		_, err := client.Health(probeCtx)
		return err == nil
	}

	if checkHealth() {
		return client, cleanup, false, nil
	}

	for {
		select {
		case <-ctx.Done():
			stopProcess()
			return nil, noopCleanup, false, ctx.Err()
		case waitErr := <-waitDone:
			errOut := strings.TrimSpace(stderr.String())
			retryable := strings.Contains(errOut, "EADDRINUSE")
			return nil, noopCleanup, retryable, fmt.Errorf(
				"adeu.StartLocal: sidecar exited prematurely on port %d (%v, stderr: %s)",
				port, waitErr, errOut,
			)
		case <-deadline.C:
			stopProcess()
			return nil, noopCleanup, false, fmt.Errorf(
				"adeu.StartLocal: sidecar did not become healthy on port %d (stderr: %s)",
				port, strings.TrimSpace(stderr.String()),
			)
		case <-ticker.C:
			if checkHealth() {
				return client, cleanup, false, nil
			}
		}
	}
}
