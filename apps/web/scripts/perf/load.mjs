#!/usr/bin/env node
/**
 * Page-load metrics of a production build (see docs/性能.md):
 *
 *   node scripts/perf/load.mjs [--runs 3] [--profiles desktop,mobile]
 *        [--pages home,home-en,…] [--out perf-results/load.json] [--label x]
 *
 * Every run is a fresh browser context (cold HTTP cache). Per page and
 * profile: FCP, LCP, CLS, TBT and long-task total (main thread), TanStack
 * hydration, first WebGL draw (the 3D board's first frame), bytes on the
 * wire by type, request count, JS heap. Prints medians; writes all runs.
 *
 * Paths are written without the language (lib.mjs `langPath`; PATHS=legacy
 * for a build from before English became the default).
 *
 * BASE (default http://localhost:3037) should be the compressing proxy in
 * front of `vite preview` (scripts/perf/cfproxy.mjs) so sizes and throttled
 * timings are what a CDN would serve.
 */
import {
  arg,
  BASE,
  cdpMetrics,
  kb,
  langPath,
  launch,
  median,
  ms,
  netTracker,
  newContext,
  throttle,
  waitQuiet,
  writeJson,
} from "./lib.mjs";
import { GUEST_A, liveRoom } from "./rooms.mjs";

const aiSave = (variant) => ({
  v: 1,
  id: `perf${variant}`,
  variant,
  level: "normal",
  sideChoice: "r",
  human: "r",
  timeControl: { initialMs: 600000, incrementMs: 0 },
  moves: [],
  clocks: { r: 600000, b: 600000 },
  turnStartedAt: Date.now(),
  ended: null,
  hintsUsed: 0,
  undosUsed: 0,
  savedAt: Date.now(),
});

/** name → { path, lang, board: has a 3D board, seed(ctx): local state } */
export const PAGES = {
  home: { path: "/", lang: "zh", board: true },
  "home-en": { path: "/", lang: "en", board: true },
  "ai-setup": { path: "/ai", lang: "zh" },
  "ai-game": {
    path: "/ai?play=xiangqi",
    lang: "zh",
    board: true,
    seed: { "pg-ai-game:xiangqi": JSON.stringify(aiSave("xiangqi")) },
  },
  "ai-chess-en": {
    path: "/ai?play=chess",
    lang: "en",
    board: true,
    seed: { "pg-ai-game:chess": JSON.stringify(aiSave("chess")) },
  },
  room: { path: "/r/{code}", lang: "zh", board: true, room: true },
  workshop: { path: "/workshop", lang: "zh", board: true },
  "learn-xq": { path: "/learn/xiangqi", lang: "zh", board: true },
  "learn-chess-en": { path: "/learn/chess", lang: "en", board: true },
  about: { path: "/about", lang: "zh" },
};

const runs = Number(arg("runs", "3"));
const profiles = arg("profiles", "desktop,mobile").split(",");
const pages = arg("pages", Object.keys(PAGES).join(",")).split(",");
const out = arg("out", "perf-results/load.json");
const label = arg("label", "");

export async function measurePage(browser, name, profile) {
  const page = PAGES[name];
  const ctx = await newContext(browser, profile, { lang: page.lang });
  let room = null;
  // (paths without the language: langPath adds /zh, or /en with PATHS=legacy)
  let path = langPath(page.path, page.lang);
  const seed = { ...page.seed };
  if (page.room) {
    room = await liveRoom("xiangqi", 4);
    path = path.replace("{code}", room.code);
    seed["pg-guest-id"] = GUEST_A.id;
    seed["pg-guest-name"] = GUEST_A.name;
  }
  if (Object.keys(seed).length)
    await ctx.addInitScript((s) => {
      for (const [k, v] of Object.entries(s))
        if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
    }, seed);
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const cdp = await throttle(p, profile);
  const net = netTracker(cdp);
  const max = profile === "mobile" ? 60000 : 25000;
  const t0 = Date.now();
  await p.goto(`${BASE}${path}`, { waitUntil: "load", timeout: max });
  await waitQuiet(net, { quiet: 2000, max });
  if (page.board) {
    await p
      .waitForFunction(() => window.__perf.firstDraw > 0, null, {
        timeout: max,
      })
      .catch(() => errors.push("no WebGL draw"));
    await waitQuiet(net, { quiet: 1500, max: 15000 });
  }
  await p.waitForTimeout(1500);
  const perf = await p.evaluate(() => ({
    ...window.__perf,
    nav: performance.getEntriesByType("navigation")[0]?.toJSON(),
  }));
  const m = await cdpMetrics(cdp);
  const fcp = perf.fcp;
  const long = perf.long;
  const tbt = long
    .filter(([s]) => s >= fcp)
    .reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
  const summary = net.summary();
  const result = {
    name,
    profile,
    path,
    wall: Date.now() - t0,
    ttfb: perf.nav?.responseStart,
    fcp,
    lcp: perf.lcp,
    lcpEl: perf.lcpEl,
    cls: perf.cls,
    tbt,
    longTotal: long.reduce((a, [, d]) => a + d, 0),
    longCount: long.length,
    hydrated: perf.hydrated,
    firstDraw: perf.firstDraw,
    domContentLoaded: perf.nav?.domContentLoadedEventEnd,
    load: perf.nav?.loadEventEnd,
    heap: m.JSHeapUsedSize,
    taskDuration: m.TaskDuration,
    scriptDuration: m.ScriptDuration,
    bytes: summary.total,
    requests: summary.count,
    by: summary.by,
    errors,
  };
  await ctx.close();
  room?.close();
  return result;
}

function table(results) {
  const rows = [];
  rows.push(
    "| page | profile | FCP | LCP | CLS | TBT | long tasks | hydrated | 3D first draw | JS KB | CSS KB | font KB | img KB | total KB | requests |",
    "| --- | --- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |"
  );
  const groups = new Map();
  for (const r of results) {
    const k = `${r.name}|${r.profile}`;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  }
  for (const [k, rs] of groups) {
    const [name, profile] = k.split("|");
    const med = (f) => median(rs.map(f));
    rows.push(
      `| ${name} | ${profile} | ${ms(med((r) => r.fcp))} | ${ms(med((r) => r.lcp))} | ${med((r) => r.cls).toFixed(3)} | ${ms(med((r) => r.tbt))} | ${ms(med((r) => r.longTotal))} | ${ms(med((r) => r.hydrated))} | ${ms(med((r) => r.firstDraw || NaN))} | ${kb(med((r) => r.by.js || 0))} | ${kb(med((r) => r.by.css || 0))} | ${kb(med((r) => r.by.font || 0))} | ${kb(med((r) => r.by.img || 0))} | ${kb(med((r) => r.bytes))} | ${med((r) => r.requests)} |`
    );
  }
  return rows.join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const browser = await launch();
  const results = [];
  for (let run = 0; run < runs; run++)
    for (const profile of profiles)
      for (const name of pages) {
        try {
          const r = await measurePage(browser, name, profile);
          results.push({ ...r, run });
          console.error(
            `${run} ${profile} ${name}: FCP ${ms(r.fcp)} LCP ${ms(r.lcp)} TBT ${ms(r.tbt)} hyd ${ms(r.hydrated)} draw ${ms(r.firstDraw)} ${kb(r.bytes)}KB/${r.requests}${r.errors.length ? " ERR " + r.errors.join("; ").slice(0, 200) : ""}`
          );
        } catch (e) {
          console.error(`${run} ${profile} ${name}: FAILED ${e.message}`);
        }
      }
  await browser.close();
  writeJson(out, { label, base: BASE, at: new Date().toISOString(), results });
  console.log(table(results));
}

export { table };
