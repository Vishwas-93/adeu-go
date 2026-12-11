import http from "node:http";
import {
  DocumentObject,
  RedlineEngine,
  BatchValidationError,
  extractTextFromBuffer,
  identifyEngine,
} from "@adeu/core";

const PORT = Number(process.env.PORT || 8099);
const MAX_BODY_BYTES = Number(process.env.MAX_BODY_BYTES || 50 * 1024 * 1024); // 50 MB

process.on("unhandledRejection", (reason) => {
  console.error("[adeu-sidecar] unhandledRejection:", reason);
});

process.on("uncaughtException", (err) => {
  console.error("[adeu-sidecar] uncaughtException:", err);
});

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;

    const done = (fn, val) => {
      if (settled) return;
      settled = true;
      fn(val);
    };

    req.on("data", (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        done(reject, Object.assign(new Error("request body too large"), { status: 413 }));
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => done(resolve, Buffer.concat(chunks)));
    req.on("aborted", () =>
      done(reject, Object.assign(new Error("request aborted"), { status: 400 }))
    );
    req.on("error", (err) => done(reject, err));
    req.on("close", () => {
      if (!req.complete) {
        done(reject, Object.assign(new Error("request closed prematurely"), { status: 400 }));
      }
    });
  });
}

function safeStringify(payload) {
  try {
    return JSON.stringify(payload);
  } catch (err) {
    return JSON.stringify({
      error: "failed to serialize response",
      detail: err?.message || String(err),
    });
  }
}

function sendJSON(res, status, payload) {
  if (!res || res.writableEnded || res.destroyed) {
    return;
  }
  const body = safeStringify(payload);
  try {
    if (!res.headersSent) {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body),
      });
    }
    res.end(body);
  } catch (err) {
    console.error("[adeu-sidecar] sendJSON error:", err);
  }
}

const server = http.createServer(async (req, res) => {
  req.on("error", (err) => {
    console.error("[adeu-sidecar] request error:", err);
  });
  res.on("error", (err) => {
    console.error("[adeu-sidecar] response error:", err);
  });

  try {
    let url;
    try {
      url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    } catch {
      return sendJSON(res, 400, { error: "invalid request URL" });
    }

    if (req.method === "GET" && url.pathname === "/health") {
      return sendJSON(res, 200, { status: "ok", engine: identifyEngine() });
    }

    if (req.method === "POST" && url.pathname === "/extract") {
      const buf = await readBody(req);
      if (!buf.length) {
        return sendJSON(res, 400, { error: "empty docx body" });
      }
      const cleanView = url.searchParams.get("clean") === "true";
      const includeAppendix = url.searchParams.get("appendix") !== "false";
      const resolveNumbering = url.searchParams.get("resolve_numbering") !== "false";

      const markdown = await extractTextFromBuffer(
        buf,
        cleanView,
        includeAppendix,
        resolveNumbering
      );
      return sendJSON(res, 200, { markdown });
    }

    if (req.method === "POST" && url.pathname === "/apply") {
      const raw = await readBody(req);
      let payload;
      try {
        payload = JSON.parse(raw.toString("utf8"));
      } catch {
        return sendJSON(res, 400, { error: "invalid JSON body" });
      }

      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return sendJSON(res, 400, { error: "request body must be a JSON object" });
      }

      const docx_base64 = payload.docx_base64;
      const changes = payload.changes == null ? [] : payload.changes;
      const author =
        typeof payload.author === "string" && payload.author.trim() !== ""
          ? payload.author
          : "Adeu AI";
      const accept_all = Boolean(payload.accept_all);
      const partial = payload.partial === undefined ? true : Boolean(payload.partial);

      if (typeof docx_base64 !== "string" || docx_base64.length === 0) {
        return sendJSON(res, 400, { error: "docx_base64 is required" });
      }
      if (!Array.isArray(changes)) {
        return sendJSON(res, 400, { error: "changes must be an array" });
      }
      for (let i = 0; i < changes.length; i++) {
        const ch = changes[i];
        if (!ch || typeof ch !== "object" || Array.isArray(ch)) {
          return sendJSON(res, 400, { error: `changes[${i}] must be an object` });
        }
      }

      const docxBuf = Buffer.from(docx_base64, "base64");
      if (!docxBuf.length) {
        return sendJSON(res, 400, { error: "docx_base64 decoded to empty buffer" });
      }

      const doc = await DocumentObject.load(docxBuf);
      const engine = new RedlineEngine(doc, author);

      let report;
      try {
        report = engine.process_batch(changes, undefined, partial);
      } catch (err) {
        if (err instanceof BatchValidationError) {
          return sendJSON(res, 422, {
            error: "batch validation failed",
            errors: err.errors,
            failed: err.failed,
          });
        }
        throw err;
      }

      if (accept_all) {
        engine.accept_all_revisions(false);
      }

      const outBuf = await doc.save();
      return sendJSON(res, 200, {
        docx_base64: outBuf.toString("base64"),
        report,
        skipped: engine.skipped_details || [],
      });
    }

    return sendJSON(res, 404, { error: "not found" });
  } catch (err) {
    const status = Number.isInteger(err?.status) && err.status >= 400 && err.status < 600
      ? err.status
      : 500;
    console.error("[adeu-sidecar] error:", err);
    return sendJSON(res, status, { error: err?.message || "internal error" });
  }
});

server.requestTimeout = 120_000;
server.headersTimeout = 30_000;
server.keepAliveTimeout = 65_000;

server.on("clientError", (_err, socket) => {
  if (socket && socket.writable) {
    socket.end("HTTP/1.1 400 Bad Request\r\n\r\n");
  } else if (socket) {
    socket.destroy();
  }
});

server.on("error", (err) => {
  console.error("[adeu-sidecar] server error:", err);
  process.exit(1);
});

for (const sig of ["SIGTERM", "SIGINT"]) {
  process.on(sig, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  });
}

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[adeu-sidecar] listening on http://127.0.0.1:${PORT} (${identifyEngine()})`);
});
