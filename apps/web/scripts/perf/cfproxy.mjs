#!/usr/bin/env node
/**
 * A CDN-like front for `vite preview` (see docs/性能.md): HTTPS with HTTP/2
 * (like Cloudflare; Chrome only speaks h2 over TLS — launch it with
 * --ignore-certificate-errors) and brotli / gzip for text types, so
 * throttled measurements see realistic transfer sizes and request
 * multiplexing instead of HTTP/1.1's six connections per host.
 * WebSockets go through on HTTP/1.1 upgrades.
 *
 *   node scripts/perf/cfproxy.mjs [listenPort=3037] [targetPort=3036]
 *
 * The page origin (https://localhost:<listen>) is rewritten to the preview's
 * (http://localhost:<target>) in Origin / Referer so Better Auth accepts it.
 * A self-signed certificate is made with openssl on first use.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import http2 from "node:http2";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

const [listen = "3037", target = "3036"] = process.argv.slice(2);
const COMPRESSIBLE = /text\/|javascript|json|xml|svg|css|wasm/;
const HOP = new Set([
  "connection",
  "keep-alive",
  "transfer-encoding",
  "upgrade",
  "proxy-connection",
  "http2-settings",
]);

const certDir = path.join(
  fileURLToPath(new URL("../../", import.meta.url)),
  "node_modules/.cache/pg-perf"
);
const keyFile = path.join(certDir, "key.pem");
const certFile = path.join(certDir, "cert.pem");
if (!fs.existsSync(certFile)) {
  fs.mkdirSync(certDir, { recursive: true });
  execFileSync(
    "openssl",
    [
      "req",
      "-x509",
      "-newkey",
      "rsa:2048",
      "-nodes",
      "-keyout",
      keyFile,
      "-out",
      certFile,
      "-days",
      "3650",
      "-subj",
      "/CN=localhost",
    ],
    { stdio: "ignore" }
  );
}

const fromPage = (v) =>
  v?.replace(`https://localhost:${listen}`, `http://localhost:${target}`);
const toPage = (v) =>
  v?.replace(`http://localhost:${target}`, `https://localhost:${listen}`);

function handle(req, res) {
  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (k.startsWith(":") || HOP.has(k)) continue;
    headers[k] = v;
  }
  headers.host = `localhost:${target}`;
  if (headers.origin) headers.origin = fromPage(headers.origin);
  if (headers.referer) headers.referer = fromPage(headers.referer);
  const ae = String(req.headers["accept-encoding"] || "");
  delete headers["accept-encoding"];
  const up = http.request(
    {
      host: "127.0.0.1",
      port: target,
      method: req.method,
      path: req.url,
      headers,
    },
    (ur) => {
      const h = {};
      for (const [k, v] of Object.entries(ur.headers))
        if (!HOP.has(k)) h[k] = v;
      if (h.location) h.location = toPage(h.location);
      if (h["set-cookie"]) h["set-cookie"] = [].concat(h["set-cookie"]);
      const type = String(h["content-type"] || "");
      const enc =
        COMPRESSIBLE.test(type) &&
        !h["content-encoding"] &&
        req.method !== "HEAD" &&
        ur.statusCode !== 304
          ? ae.includes("br")
            ? "br"
            : ae.includes("gzip")
              ? "gzip"
              : null
          : null;
      if (!enc) {
        res.writeHead(ur.statusCode, h);
        ur.pipe(res);
        return;
      }
      delete h["content-length"];
      h["content-encoding"] = enc;
      h.vary = h.vary ? `${h.vary}, Accept-Encoding` : "Accept-Encoding";
      res.writeHead(ur.statusCode, h);
      const z =
        enc === "br"
          ? zlib.createBrotliCompress({
              params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
              flush: zlib.constants.BROTLI_OPERATION_FLUSH,
            })
          : zlib.createGzip({ flush: zlib.constants.Z_SYNC_FLUSH });
      ur.pipe(z).pipe(res);
    }
  );
  up.on("error", (e) => {
    if (!res.headersSent) res.writeHead(502);
    res.end(String(e));
  });
  req.pipe(up);
}

const server = http2.createSecureServer(
  {
    key: fs.readFileSync(keyFile),
    cert: fs.readFileSync(certFile),
    allowHTTP1: true,
  },
  handle
);

// WebSocket: an HTTP/1.1 upgrade, piped to the preview as raw TCP.
server.on("upgrade", (req, sock, head) => {
  const up = net.connect(Number(target), "127.0.0.1", () => {
    const lines = [`${req.method} ${req.url} HTTP/1.1`];
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      const k = req.rawHeaders[i];
      let v = req.rawHeaders[i + 1];
      if (/^host$/i.test(k)) v = `localhost:${target}`;
      if (/^origin$/i.test(k)) v = fromPage(v);
      lines.push(`${k}: ${v}`);
    }
    up.write(lines.join("\r\n") + "\r\n\r\n");
    if (head?.length) up.write(head);
    up.pipe(sock);
    sock.pipe(up);
  });
  up.on("error", () => sock.destroy());
  sock.on("error", () => up.destroy());
});

server.listen(Number(listen), () =>
  console.log(
    `cfproxy https://localhost:${listen} (h2 + br) -> http://localhost:${target}`
  )
);
