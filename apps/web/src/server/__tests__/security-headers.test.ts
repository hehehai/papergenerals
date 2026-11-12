import { describe, expect, it } from "vite-plus/test";
import {
  contentSecurityPolicy,
  handleCspReport,
  newNonce,
  withSecurityHeaders,
} from "../security-headers";

const https = new URL("https://papergenerals.com/");
const page = () =>
  new Response("<!doctype html><p>hi</p>", {
    headers: { "content-type": "text/html; charset=utf-8" },
  });

describe("security headers", () => {
  it("pages get every header and a report-only CSP with their nonce", () => {
    const nonce = newNonce();
    const res = withSecurityHeaders(page(), https, nonce);
    const h = res.headers;
    expect(h.get("strict-transport-security")).toBe(
      "max-age=31536000; includeSubDomains"
    );
    expect(h.get("x-content-type-options")).toBe("nosniff");
    expect(h.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
    expect(h.get("x-frame-options")).toBe("DENY");
    expect(h.get("permissions-policy")).toContain("camera=()");
    expect(h.get("permissions-policy")).toContain("microphone=()");
    expect(h.get("permissions-policy")).toContain("geolocation=()");
    expect(h.get("content-security-policy")).toContain(
      "frame-ancestors 'none'"
    );
    const csp = h.get("content-security-policy-report-only")!;
    expect(csp).toContain(`'nonce-${nonce}'`);
    expect(csp).toContain("https://www.googletagmanager.com");
    expect(csp).toContain("https://www.google.com");
    expect(csp).toContain("frame-src https://challenges.cloudflare.com");
    expect(csp).toContain("wss://papergenerals.com");
    expect(csp).toContain("worker-src 'self' blob:");
    expect(csp).toContain("report-uri /api/csp-report");
    expect(csp).not.toContain("unsafe-eval");
    expect(h.get("reporting-endpoints")).toBe('csp="/api/csp-report"');
  });

  it("API responses and http (local) get no CSP / HSTS", () => {
    const json = withSecurityHeaders(
      Response.json({ ok: true }),
      new URL("http://localhost:3056/api/rpc"),
      "n"
    );
    expect(json.headers.get("content-security-policy-report-only")).toBeNull();
    expect(json.headers.get("strict-transport-security")).toBeNull();
    expect(json.headers.get("x-content-type-options")).toBe("nosniff");
  });

  it("keeps a response's own headers and status", () => {
    const res = withSecurityHeaders(
      new Response("x", {
        status: 404,
        headers: {
          "cache-control": "no-store",
          "x-frame-options": "SAMEORIGIN",
        },
      }),
      https
    );
    expect(res.status).toBe(404);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("x-frame-options")).toBe("SAMEORIGIN");
  });

  it("only /embed/… pages may be framed by other sites", () => {
    for (const path of ["/embed/puzzle", "/zh/embed/puzzle"]) {
      const res = withSecurityHeaders(
        page(),
        new URL(`https://papergenerals.com${path}?variant=chess`),
        "n"
      );
      const h = res.headers;
      expect(h.get("x-frame-options")).toBeNull();
      expect(h.get("content-security-policy")).toContain("frame-ancestors *");
      expect(h.get("content-security-policy")).not.toContain(
        "frame-ancestors 'none'"
      );
      expect(h.get("content-security-policy-report-only")).toContain(
        "frame-ancestors *"
      );
      expect(h.get("x-robots-tag")).toBe("noindex");
      expect(h.get("x-content-type-options")).toBe("nosniff");
    }
    // Every other page (and look-alike paths) stays unframeable.
    for (const path of [
      "/",
      "/zh",
      "/puzzles",
      "/press",
      "/embedded",
      "/embed/nope",
      "/zh/embed",
      "/en/embed/puzzle",
      "/r/ABCD",
    ]) {
      const h = withSecurityHeaders(
        page(),
        new URL(`https://papergenerals.com${path}`),
        "n"
      ).headers;
      expect(h.get("x-frame-options"), path).toBe("DENY");
      expect(h.get("content-security-policy"), path).toContain(
        "frame-ancestors 'none'"
      );
      expect(h.get("content-security-policy-report-only"), path).toContain(
        "frame-ancestors 'none'"
      );
      expect(h.get("x-robots-tag"), path).toBeNull();
    }
    // Not HTML (a file, the API): unchanged.
    const json = withSecurityHeaders(
      Response.json({}),
      new URL("https://papergenerals.com/embed/puzzle"),
      "n"
    );
    expect(json.headers.get("x-frame-options")).toBe("DENY");
  });

  it("nonces are fresh base64", () => {
    const a = newNonce();
    expect(a).toMatch(/^[A-Za-z0-9+/]{22}==$/);
    expect(newNonce()).not.toBe(a);
  });

  it("ws: on http", () => {
    expect(
      contentSecurityPolicy({ nonce: "n", origin: "http://localhost:3057" })
    ).toContain("ws://localhost:3057");
  });
});

describe("CSP reports", () => {
  const env = (allow = true) =>
    ({ RL_CSP: { limit: async () => ({ success: allow }) } }) as unknown as Env;
  const post = (body: unknown, type = "application/csp-report") =>
    new Request("https://papergenerals.com/api/csp-report", {
      method: "POST",
      headers: { "content-type": type },
      body: JSON.stringify(body),
    });

  it("logs both formats, answers 204", async () => {
    const logged: unknown[] = [];
    const warn = console.warn;
    console.warn = (...args: unknown[]) => void logged.push(args);
    try {
      const r1 = await handleCspReport(
        post({
          "csp-report": {
            "document-uri": "https://papergenerals.com/",
            "violated-directive": "script-src",
            "blocked-uri": "inline",
          },
        }),
        env()
      );
      expect(r1?.status).toBe(204);
      const r2 = await handleCspReport(
        post(
          [
            {
              type: "csp-violation",
              body: { effectiveDirective: "img-src", blockedURL: "http://x" },
            },
          ],
          "application/reports+json"
        ),
        env()
      );
      expect(r2?.status).toBe(204);
    } finally {
      console.warn = warn;
    }
    expect(logged).toHaveLength(2);
    expect(JSON.stringify(logged[0])).toContain("script-src");
    expect(JSON.stringify(logged[1])).toContain("img-src");
  });

  it("is rate limited and size limited; other paths pass", async () => {
    expect((await handleCspReport(post({}), env(false)))?.status).toBe(429);
    const big = new Request("https://papergenerals.com/api/csp-report", {
      method: "POST",
      headers: { "content-length": "100000" },
      body: "x".repeat(100),
    });
    expect((await handleCspReport(big, env()))?.status).toBe(413);
    expect(
      await handleCspReport(new Request("https://papergenerals.com/"), env())
    ).toBeNull();
  });
});
