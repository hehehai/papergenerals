import { describe, expect, it } from "vite-plus/test";
import type { SwBuild } from "../build-info";
import { parseRange, rangeResponse } from "../range";
import {
  articleImages,
  hashedKeys,
  installKeys,
  keepPage,
  offlinePages,
  pageKey,
  precacheKeys,
  routeRequest,
  staleKeys,
  staticKey,
} from "../routes";

const O = "https://papergenerals.com";
const build: SwBuild = {
  id: "b1",
  version: "abc1234 · 2026-10-20",
  precache: ["/assets/index-AAA.js", "/assets/index-BBB.css"],
  locale: {
    zh: ["/assets/zh-CCC.js"],
    en: ["/assets/en-DDD.js"],
    ja: ["/assets/ja-EEE.js"],
  },
  statics: {
    "/audio/win.mp3": "r1",
    "/offline": "r2",
    "/images/content/chess.webp": "r3",
  },
  articles: ["/rules/chess", "/ja/rules/chess"],
  pages: ["/", "/ai", "/learn"],
};
const precached = new Set(hashedKeys(build));
const route = (path: string, { method = "GET", mode = "cors" } = {}) =>
  routeRequest(
    { url: path.startsWith("http") ? path : O + path, method, mode },
    O,
    build,
    precached
  );

describe("routeRequest", () => {
  it("pages: network first, keyed without the search", () => {
    expect(route("/ai?play=chess", { mode: "navigate" })).toEqual({
      kind: "page",
      key: `${O}/ai`,
    });
    expect(
      route("/zh/learn/xiangqi/?step=horse", { mode: "navigate" })
    ).toEqual({ kind: "page", key: `${O}/zh/learn/xiangqi` });
    expect(route("/", { mode: "navigate" })).toEqual({
      kind: "page",
      key: `${O}/`,
    });
    // a room is still a page (offline → the offline page)
    expect(route("/r/7K3P", { mode: "navigate" }).kind).toBe("page");
  });

  it("never caches the network-only parts", () => {
    for (const path of [
      "/api/rpc/app/game/createRoom",
      "/api/rooms/7K3P/ws",
      "/api/rooms/7K3P/state",
      // 「正在对局」 (W3): always the network (the edge caches it 15 s)
      "/api/live-games",
      "/api/live-games?variant=chess",
      "/api/auth/get-session",
      "/_serverFn/abc",
      "/panel",
      "/panel/users",
      "/media/workshop-source/" + "a".repeat(64) + ".png",
      "/sw.js",
      "/sitemap.xml",
      "/robots.txt",
      "/llms.txt",
      "/llms-full.txt",
      "/@vite/client",
    ])
      expect([path, route(path)]).toEqual([path, { kind: "bypass" }]);
    // navigations too (the admin panel, the API)
    expect(route("/panel", { mode: "navigate" })).toEqual({ kind: "bypass" });
    expect(route("/panel/feedback", { mode: "navigate" })).toEqual({
      kind: "bypass",
    });
    // the iframe widgets: always today's, never a cached copy
    for (const path of ["/embed/puzzle", "/zh/embed/puzzle"])
      expect(route(path, { mode: "navigate" })).toEqual({ kind: "bypass" });
    expect(route("/embedded", { mode: "navigate" }).kind).toBe("page");
  });

  it("only GET, only this origin", () => {
    expect(route("/assets/index-AAA.js", { method: "POST" })).toEqual({
      kind: "bypass",
    });
    expect(route("https://cdn.example.com/x.js")).toEqual({ kind: "bypass" });
    // analytics and Turnstile scripts go straight to the network (offline
    // they just fail to load, the page doesn't depend on them)
    for (const url of [
      "https://www.googletagmanager.com/gtag/js?id=G-XXXX",
      "https://www.google-analytics.com/g/collect?v=2",
      "https://region1.google-analytics.com/g/collect",
      "https://challenges.cloudflare.com/turnstile/v0/api.js",
    ]) {
      expect(route(url)).toEqual({ kind: "bypass" });
      expect(route(url, { mode: "navigate" })).toEqual({ kind: "bypass" });
    }
    expect(route("not a url")).toEqual({ kind: "bypass" });
  });

  it("files opened directly are not pages", () => {
    expect(route("/images/og.jpg", { mode: "navigate" })).toEqual({
      kind: "bypass",
    });
    expect(route("/manifest.webmanifest", { mode: "navigate" })).toEqual({
      kind: "bypass",
    });
  });

  it("build files: precache, else the asset cache", () => {
    expect(route("/assets/index-AAA.js")).toEqual({
      kind: "precache",
      key: "/assets/index-AAA.js",
    });
    expect(route("/assets/zh-CCC.js")).toEqual({
      kind: "precache",
      key: "/assets/zh-CCC.js",
    });
    expect(route("/assets/ja-EEE.js")).toEqual({
      kind: "precache",
      key: "/assets/ja-EEE.js",
    });
    expect(route("/assets/ma-shan-zheng-104-400-normal-X.woff2")).toEqual({
      kind: "asset",
    });
  });

  it("public files by revision; the rest passes", () => {
    expect(route("/audio/win.mp3")).toEqual({
      kind: "precache",
      key: "/audio/win.mp3?__pg=r1",
    });
    expect(route("/images/og.jpg")).toEqual({ kind: "bypass" });
  });

  it("tutorial voices and workshop pictures", () => {
    expect(route("/media/tutorial/xiangqi/zh/intro-0-ab12.mp3")).toEqual({
      kind: "tutorial",
    });
    expect(route(`/media/custom/${"f".repeat(64)}.png`)).toEqual({
      kind: "media",
    });
    expect(route("/media/custom/short.png")).toEqual({ kind: "bypass" });
    // AI pictures of a set (immutable names): cached for offline games
    expect(route("/media/ai/u_1-x/abc123.jpeg")).toEqual({ kind: "media" });
    expect(route("/media/ai/u1/abc-b.jpeg")).toEqual({ kind: "media" });
    expect(route("/media/ai/u1/abc.png")).toEqual({ kind: "media" });
    // …but never an upload, nor anything else under /media/ai
    expect(route("/media/ai/u1/abc.jpeg", { method: "POST" })).toEqual({
      kind: "bypass",
    });
    expect(route("/media/ai/u1/abc.jpeg", { method: "PUT" })).toEqual({
      kind: "bypass",
    });
    expect(route("/media/ai/upload")).toEqual({ kind: "bypass" });
    expect(route("/media/ai/u1/../x.jpeg")).not.toEqual({ kind: "media" });
  });
});

describe("cache keys", () => {
  it("pageKey drops search and trailing slashes", () => {
    expect(pageKey(new URL(`${O}/zh/?x=1`))).toBe(`${O}/zh`);
    expect(pageKey(new URL(`${O}/`))).toBe(`${O}/`);
  });

  it("which pages are kept for offline use", () => {
    for (const p of ["/", "/ai", "/zh/learn/chess", "/workshop", "/about"])
      expect([p, keepPage(p)]).toEqual([p, true]);
    for (const p of [
      "/r/7K3P",
      "/zh/r/7K3P",
      "/verify-email",
      "/zh/reset-password",
    ])
      expect([p, keepPage(p)]).toEqual([p, false]);
  });

  it("offline pages per language", () => {
    expect(offlinePages(build.pages, "en")).toEqual(["/", "/ai", "/learn"]);
    expect(offlinePages(build.pages, "zh")).toEqual([
      "/zh",
      "/zh/ai",
      "/zh/learn",
    ]);
  });

  it("install fetches the shared files; languages come later", () => {
    expect(installKeys(build)).toEqual([
      { url: "/assets/index-AAA.js", key: "/assets/index-AAA.js" },
      { url: "/assets/index-BBB.css", key: "/assets/index-BBB.css" },
      { url: "/audio/win.mp3", key: staticKey("/audio/win.mp3", "r1") },
      { url: "/offline", key: staticKey("/offline", "r2") },
    ]);
    expect(precacheKeys(build)).toContain("/assets/en-DDD.js");
  });

  it("keeps the same revisioned article keys after an upgrade without installing them", () => {
    const path = "/images/content/chess.webp";
    const key = staticKey(path, "r3");
    expect(route(path)).toEqual({ kind: "precache", key });
    expect(route("/images/content/unknown.webp")).toEqual({ kind: "bypass" });
    const obsolete = [
      O + staticKey(path, "old"),
      O + "/images/content/deleted.webp?__pg=r1",
    ];
    expect(
      staleKeys([O + key, O + "/assets/ja-EEE.js", ...obsolete], build, O)
    ).toEqual(obsolete);
  });

  it("limits article warmup to known pictures and exact public paths", () => {
    const img = "/images/content/chess.webp";
    for (const path of [
      "/api/x",
      "/account",
      "/r/game",
      "/rules/chess?token=a",
      "https://other.com/rules/chess",
    ])
      expect(articleImages(build, path, [img])).toEqual([]);
    expect(articleImages(build, "/rules/chess", null)).toEqual([]);
    expect(
      articleImages(build, "/ja/rules/chess", [
        img,
        img,
        img + "?v=1",
        "/images/content/missing.webp",
        "/audio/win.mp3",
        null,
        O + img,
        "/api/x",
      ])
    ).toEqual([img]);
  });

  it("staleKeys: what a new build no longer lists", () => {
    const cached = [
      `${O}/assets/index-AAA.js`,
      `${O}/assets/index-OLD.js`,
      `${O}/audio/win.mp3?__pg=r0`,
      `${O}/audio/win.mp3?__pg=r1`,
      `${O}/assets/en-DDD.js`,
    ];
    expect(staleKeys(cached, build, O)).toEqual([
      `${O}/assets/index-OLD.js`,
      `${O}/audio/win.mp3?__pg=r0`,
    ]);
  });
});

describe("byte ranges", () => {
  it("parses the forms audio elements send", () => {
    expect(parseRange(null, 100)).toBeNull();
    expect(parseRange("bytes=0-", 100)).toEqual({ start: 0, end: 99 });
    expect(parseRange("bytes=10-19", 100)).toEqual({ start: 10, end: 19 });
    expect(parseRange("bytes=90-200", 100)).toEqual({ start: 90, end: 99 });
    expect(parseRange("bytes=-10", 100)).toEqual({ start: 90, end: 99 });
    expect(parseRange("bytes=100-", 100)).toBe("invalid");
    expect(parseRange("bytes=5-2", 100)).toBe("invalid");
    expect(parseRange("bytes=0-1,5-6", 100)).toBeNull();
    expect(parseRange("items=0-1", 100)).toBeNull();
  });

  it("answers 206 with the slice, 200 without a range, 416 outside", async () => {
    const file = () =>
      new Response(new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), {
        headers: { "content-type": "audio/mpeg" },
      });
    const part = await rangeResponse(file(), "bytes=2-4");
    expect(part.status).toBe(206);
    expect(part.headers.get("content-range")).toBe("bytes 2-4/10");
    expect(part.headers.get("content-type")).toBe("audio/mpeg");
    expect([...new Uint8Array(await part.arrayBuffer())]).toEqual([2, 3, 4]);
    const whole = await rangeResponse(file(), null);
    expect(whole.status).toBe(200);
    expect((await whole.arrayBuffer()).byteLength).toBe(10);
    expect((await rangeResponse(file(), "bytes=20-")).status).toBe(416);
  });
});
