/**
 * Shared helpers of the performance scripts (see docs/性能.md).
 *
 * Browser: playwright-core + Chromium. Paths come from the environment:
 *   PLAYWRIGHT_CORE  path to playwright-core (default: resolved from here,
 *                    then ~/scratch/vzpw/node_modules/playwright-core)
 *   CHROME           Chromium executable (default: Playwright's chromium-1248)
 * WebGL runs on SwiftShader (software): frame rates are low in absolute
 * terms; compare runs with each other, not with a phone.
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";

const require = createRequire(import.meta.url);
function loadPlaywright() {
  const tries = [
    process.env.PLAYWRIGHT_CORE,
    "playwright-core",
    path.join(os.homedir(), "scratch/vzpw/node_modules/playwright-core"),
  ].filter(Boolean);
  for (const t of tries) {
    try {
      return require(t);
    } catch {}
  }
  throw new Error("playwright-core not found: set PLAYWRIGHT_CORE");
}
export const { chromium } = loadPlaywright();

export const CHROME =
  process.env.CHROME ||
  path.join(
    os.homedir(),
    ".cache/ms-playwright/chromium-1248/chrome-linux64/chrome"
  );

/** The page origin: the CDN-like proxy (cfproxy.mjs) in front of the preview. */
export const BASE = (process.env.BASE || "https://localhost:3037").replace(
  /\/$/,
  ""
);
/** The preview itself (API calls from Node: rooms). */
export const ORIGIN = (process.env.ORIGIN || "http://localhost:3036").replace(
  /\/$/,
  ""
);

/**
 * The address of a page in a language. Pages are written without a prefix
 * (`/learn`); English has none, Chinese is under /zh. PATHS=legacy measures
 * a build from before English became the default (Chinese without a
 * prefix, English under /en) with the same page list.
 */
export function langPath(p, lang, scheme = process.env.PATHS) {
  const legacy = scheme === "legacy";
  const prefix = legacy
    ? lang === "en"
      ? "/en"
      : ""
    : lang === "zh"
      ? "/zh"
      : "";
  if (!prefix) return p;
  return p === "/"
    ? prefix
    : p.startsWith("/?")
      ? prefix + p.slice(1)
      : prefix + p;
}

/**
 * GL=swiftshader (default): WebGL on SwiftShader (software). GL=none: no
 * WebGL at all (`--disable-webgl`, the 2D fallback board). GL=nogpu:
 * `--disable-gpu` (Chromium may still offer SwiftShader WebGL, the way a
 * blocklisted GPU does).
 */
export const GL = process.env.GL || "swiftshader";
const GL_ARGS = {
  swiftshader: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
  ],
  none: ["--disable-webgl", "--disable-3d-apis"],
  nogpu: ["--disable-gpu"],
};

/**
 * CORES=2: run Chromium on two CPU cores only (taskset). The CPU slowdown
 * of the profiles only slows the page's main thread; SwiftShader (the
 * "GPU") would still draw on every core of this machine. Two cores make
 * software rendering about as slow as a cheap phone's GPU feels.
 */
function executable() {
  const cores = Number(process.env.CORES || 0);
  if (!cores) return CHROME;
  const list = Array.from({ length: cores }, (_, i) => i).join(",");
  const wrapper = path.join(os.tmpdir(), `pg-chrome-${cores}cores.sh`);
  fs.writeFileSync(
    wrapper,
    `#!/bin/sh\nexec taskset -c ${list} "${CHROME}" "$@"\n`,
    { mode: 0o755 }
  );
  return wrapper;
}

export async function launch(extraArgs = []) {
  return chromium.launch({
    executablePath: executable(),
    args: [
      ...(GL_ARGS[GL] ?? GL_ARGS.swiftshader),
      // cfproxy.mjs serves HTTP/2 over a self-signed certificate.
      "--ignore-certificate-errors",
      "--autoplay-policy=no-user-gesture-required",
      // Keep timers / rAF running at full speed in headless background pages.
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--disable-backgrounding-occluded-windows",
      ...extraArgs,
    ],
  });
}

/**
 * Measurement profiles. `mobile` follows Lighthouse's mobile preset with
 * DevTools throttling: 4× CPU slowdown, "Slow 4G" (562.5 ms RTT,
 * 1.47 Mbps down, 675 kbps up), a 390×844 @2x touch screen.
 */
export const PROFILES = {
  desktop: {
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    mobile: false,
    cpu: 1,
    net: null,
  },
  mobile: {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    mobile: true,
    cpu: 4,
    net: {
      offline: false,
      latency: 562.5,
      downloadThroughput: (1474.56 * 1024) / 8,
      uploadThroughput: (675 * 1024) / 8,
    },
  },
};

/**
 * A cheap Android phone (L2, docs/低配与大陆网络.md): 6× CPU slowdown,
 * Slow 4G, a 360×780 @2x screen, 2 GB `navigator.deviceMemory`, 4 cores.
 * Only the CPU, the network and what the page can read are emulated: the
 * GPU is still SwiftShader on this machine's CPU, memory is not limited.
 */
PROFILES.lowend = {
  ...PROFILES.mobile,
  viewport: { width: 360, height: 780 },
  cpu: 6,
  device: { deviceMemory: 2, hardwareConcurrency: 4 },
};

/** The mobile screen and CPU slowdown without network throttling (game runtime). */
PROFILES["mobile-cpu"] = { ...PROFILES.mobile, net: null };
PROFILES["lowend-cpu"] = { ...PROFILES.lowend, net: null };
/** A desktop window on a phone's CPU and network (navigation: header links). */
PROFILES.slow = {
  ...PROFILES.desktop,
  cpu: PROFILES.mobile.cpu,
  net: PROFILES.mobile.net,
};

export async function newContext(
  browser,
  profile,
  { lang = "en", viewport } = {}
) {
  const pr = PROFILES[profile];
  const ctx = await browser.newContext({
    // SW=block: no service worker (cold loads only; by default the site's
    // worker runs as for a first-time visitor and serves later pages of a
    // run from its precache)
    serviceWorkers: process.env.SW === "block" ? "block" : "allow",
    viewport: viewport ?? pr.viewport,
    deviceScaleFactor: pr.deviceScaleFactor,
    isMobile: pr.mobile,
    hasTouch: pr.mobile,
    locale: lang === "en" ? "en-US" : "zh-CN",
    // cfproxy.mjs: self-signed certificate (also for ctx.request).
    ignoreHTTPSErrors: true,
    extraHTTPHeaders: {
      "accept-language": lang === "en" ? "en-US,en;q=0.9" : "zh-CN,zh;q=0.9",
    },
  });
  await ctx.addCookies([{ name: "INTLAYER_LOCALE", value: lang, url: BASE }]);
  if (pr.device)
    await ctx.addInitScript((d) => {
      for (const [k, v] of Object.entries(d))
        Object.defineProperty(Navigator.prototype, k, {
          configurable: true,
          get: () => v,
        });
    }, pr.device);
  // QUALITY=low|mid|high|2d: force the board quality (as the setting does).
  if (process.env.QUALITY)
    await ctx.addInitScript((q) => {
      try {
        localStorage.setItem("pg-board-quality", q);
      } catch {}
    }, process.env.QUALITY);
  await ctx.addInitScript(INSTRUMENT);
  return ctx;
}

/** Throttle a page (CPU + network) per profile; returns its CDP session. */
export async function throttle(page, profile) {
  const pr = PROFILES[profile];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Performance.enable", { timeDomain: "timeTicks" });
  if (pr.cpu > 1)
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: pr.cpu });
  if (pr.net) await cdp.send("Network.emulateNetworkConditions", pr.net);
  return cdp;
}

/**
 * Runs in every page before its scripts: turns the test hooks on and
 * records paint / LCP / CLS / long tasks, TanStack hydration, the first
 * WebGL draw and every rendered WebGL frame (draw calls grouped per task;
 * the 2D board's frames count too).
 */
export const INSTRUMENT = `(() => {
  window.__PG_TEST__ = true;
  try {
    localStorage.setItem("pg-board-nudge-hint", "1");
    localStorage.setItem("pg-check-hint-seen", "1");
  } catch {}
  const P = (window.__perf = {
    fcp: 0, lcp: 0, lcpEl: "", cls: 0, long: [], hydrated: 0,
    firstDraw: 0, draws: 0, renders: 0, renderTimes: [], commits: 0,
  });
  // React commits (a stand-in devtools hook; React calls it in production too).
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    supportsFiber: true,
    isDisabled: false,
    renderers: new Map(),
    inject() { return 1; },
    checkDCE() {},
    onScheduleFiberRoot() {},
    onCommitFiberRoot() { P.commits++; },
    onCommitFiberUnmount() {},
    onPostCommitFiberRoot() {},
    setStrictMode() {},
  };
  const obs = (type, fn) => {
    try {
      new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true });
    } catch {}
  };
  obs("paint", (e) => { if (e.name === "first-contentful-paint") P.fcp = e.startTime; });
  obs("largest-contentful-paint", (e) => {
    P.lcp = e.startTime;
    const el = e.element;
    P.lcpEl = el ? el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.split(" ").slice(0, 2).join(".") : "") : e.url || "";
  });
  obs("layout-shift", (e) => { if (!e.hadRecentInput) P.cls += e.value; });
  obs("longtask", (e) => P.long.push([Math.round(e.startTime), Math.round(e.duration)]));
  let tsr;
  Object.defineProperty(self, "$_TSR", {
    configurable: true,
    get() { return tsr; },
    set(v) {
      tsr = v;
      if (v && typeof v.h === "function" && !v.__wrapped) {
        const h = v.h;
        v.h = function () { P.hydrated ||= performance.now(); return h.apply(this, arguments); };
        v.__wrapped = true;
      }
    },
  });
  let inTask = false;
  const mark = () => {
    P.draws++;
    if (inTask) return;
    inTask = true;
    const now = performance.now();
    if (!P.firstDraw) P.firstDraw = now;
    P.renders++;
    if (P.recording) P.renderTimes.push(now);
    queueMicrotask(() => { inTask = false; });
  };
  // The 2D board (画质 2D): its frames count like WebGL ones (firstDraw too).
  const C2 = self.CanvasRenderingContext2D;
  if (C2) {
    const o = C2.prototype.drawImage;
    C2.prototype.drawImage = function () {
      if (this.canvas && this.canvas.dataset && this.canvas.dataset.board === "2d") mark();
      return o.apply(this, arguments);
    };
  }
  for (const C of [self.WebGLRenderingContext, self.WebGL2RenderingContext]) {
    if (!C) continue;
    for (const fn of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "drawRangeElements"]) {
      const o = C.prototype[fn];
      if (!o) continue;
      C.prototype[fn] = function () { mark(); return o.apply(this, arguments); };
    }
  }
  // rAF interval recorder, on only while a script measures (startFrames / stopFrames).
  P.frames = [];
  P.startFrames = (raf = true) => {
    P.frames = []; P.renderTimes = []; P.recording = true;
    if (!raf) return;
    let last = 0;
    const tick = (t) => {
      if (!P.recording) return;
      if (last) P.frames.push(t - last);
      last = t;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  P.stopFrames = () => { P.recording = false; return { frames: P.frames, renders: P.renderTimes }; };
})();`;

/** Track network requests of a page through CDP (sizes are bytes on the wire). */
export function netTracker(cdp) {
  const reqs = new Map();
  let inflight = 0;
  let lastActivity = Date.now();
  cdp.on("Network.requestWillBeSent", (e) => {
    if (!reqs.has(e.requestId)) inflight++;
    reqs.set(e.requestId, {
      url: e.request.url,
      type: e.type,
      bytes: 0,
      status: 0,
      done: false,
    });
    lastActivity = Date.now();
  });
  cdp.on("Network.responseReceived", (e) => {
    const r = reqs.get(e.requestId);
    if (r) {
      r.type = e.type;
      r.status = e.response.status;
      r.mime = e.response.mimeType;
      r.cache = e.response.fromDiskCache || e.response.fromMemoryCache;
    }
  });
  const end = (e, failed) => {
    const r = reqs.get(e.requestId);
    if (!r || r.done) return;
    r.done = true;
    r.failed = failed;
    if (!failed) r.bytes = e.encodedDataLength;
    inflight = Math.max(0, inflight - 1);
    lastActivity = Date.now();
  };
  cdp.on("Network.loadingFinished", (e) => end(e, false));
  cdp.on("Network.loadingFailed", (e) => end(e, true));
  return {
    reqs,
    get inflight() {
      return inflight;
    },
    get quietFor() {
      return Date.now() - lastActivity;
    },
    summary() {
      const by = {};
      let total = 0;
      let count = 0;
      for (const r of reqs.values()) {
        if (r.url.startsWith("data:") || r.url.startsWith("blob:")) continue;
        if (/\/api\/rooms\/.+\/ws/.test(r.url)) continue;
        count++;
        total += r.bytes;
        const k = kindOf(r);
        by[k] = (by[k] || 0) + r.bytes;
        by[`${k}#`] = (by[`${k}#`] || 0) + 1;
      }
      return { total, count, by };
    },
  };
}

function kindOf(r) {
  const t = r.type;
  if (t === "Document") return "doc";
  if (t === "Script" || /javascript/.test(r.mime || "")) return "js";
  if (t === "Stylesheet") return "css";
  if (t === "Font" || /\.woff2?($|\?)/.test(r.url)) return "font";
  if (t === "Image") return "img";
  if (t === "Media" || /\/media\/|\.mp3|\.ogg/.test(r.url)) return "media";
  if (t === "Fetch" || t === "XHR") return "api";
  return "other";
}

/** Wait until the network has been quiet for `quiet` ms (or `max` ms passed). */
export async function waitQuiet(net, { quiet = 1500, max = 30000 } = {}) {
  const t0 = Date.now();
  while (Date.now() - t0 < max) {
    if (net.inflight === 0 && net.quietFor >= quiet) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}

export async function cdpMetrics(cdp) {
  const { metrics } = await cdp.send("Performance.getMetrics");
  return Object.fromEntries(metrics.map((m) => [m.name, m.value]));
}

/** CPU seconds (user + system) of the browser and all its child processes. */
export function processTreeCpu(rootPid) {
  const hz = 100; // USER_HZ on Linux
  const children = new Map();
  const stat = new Map();
  for (const d of fs.readdirSync("/proc")) {
    if (!/^\d+$/.test(d)) continue;
    try {
      const s = fs.readFileSync(`/proc/${d}/stat`, "utf8");
      const rest = s.slice(s.lastIndexOf(")") + 2).split(" ");
      const ppid = Number(rest[1]);
      const cpu = (Number(rest[11]) + Number(rest[12])) / hz;
      stat.set(Number(d), cpu);
      if (!children.has(ppid)) children.set(ppid, []);
      children.get(ppid).push(Number(d));
    } catch {}
  }
  let total = 0;
  const walk = (pid) => {
    total += stat.get(pid) || 0;
    for (const c of children.get(pid) || []) walk(c);
  };
  walk(rootPid);
  return total;
}

/** Resident memory (MB) of the browser and all its child processes. */
export function processTreeRss(rootPid) {
  const children = new Map();
  const rss = new Map();
  for (const d of fs.readdirSync("/proc")) {
    if (!/^\d+$/.test(d)) continue;
    try {
      const s = fs.readFileSync(`/proc/${d}/stat`, "utf8");
      const rest = s.slice(s.lastIndexOf(")") + 2).split(" ");
      const ppid = Number(rest[1]);
      rss.set(Number(d), (Number(rest[21]) * 4096) / 1048576);
      if (!children.has(ppid)) children.set(ppid, []);
      children.get(ppid).push(Number(d));
    } catch {}
  }
  let total = 0;
  const walk = (pid) => {
    total += rss.get(pid) || 0;
    for (const c of children.get(pid) || []) walk(c);
  };
  walk(rootPid);
  return total;
}

/** pid of the Chromium browser process launched by this Node process. */
export function browserPid() {
  for (const d of fs.readdirSync("/proc")) {
    if (!/^\d+$/.test(d)) continue;
    try {
      const s = fs.readFileSync(`/proc/${d}/stat`, "utf8");
      const comm = s.slice(s.indexOf("(") + 1, s.lastIndexOf(")"));
      const ppid = Number(s.slice(s.lastIndexOf(")") + 2).split(" ")[1]);
      if (ppid === process.pid && /chrome/.test(comm)) return Number(d);
    } catch {}
  }
  return 0;
}

export const median = (xs) => {
  const a = xs
    .filter((x) => typeof x === "number" && !Number.isNaN(x))
    .sort((x, y) => x - y);
  if (!a.length) return NaN;
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};

export const pct = (xs, p) => {
  const a = [...xs].sort((x, y) => x - y);
  if (!a.length) return NaN;
  return a[Math.min(a.length - 1, Math.floor((p / 100) * a.length))];
};

export function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

export const kb = (b) => (b / 1024).toFixed(0);
export const ms = (x) => (Number.isFinite(x) ? Math.round(x).toString() : "–");

export function arg(name, def) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : def;
}
export const flag = (name) => process.argv.includes(`--${name}`);
