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

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("request body too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function sendJSON(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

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

      const {
        docx_base64,
        changes = [],
        author = "Adeu AI",
        accept_all = false,
        partial = true,
      } = payload;

      if (!docx_base64) {
        return sendJSON(res, 400, { error: "docx_base64 is required" });
      }
      if (!Array.isArray(changes)) {
        return sendJSON(res, 400, { error: "changes must be an array" });
      }

      const docxBuf = Buffer.from(docx_base64, "base64");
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
    const status = err?.status || 500;
    console.error("[adeu-sidecar] error:", err);
    return sendJSON(res, status, { error: err?.message || "internal error" });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[adeu-sidecar] listening on http://127.0.0.1:${PORT} (${identifyEngine()})`);
});
