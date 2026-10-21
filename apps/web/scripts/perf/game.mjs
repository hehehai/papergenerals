#!/usr/bin/env node
/**
 * Runtime metrics of the 3D board in a production build (see docs/性能.md):
 *
 *   node scripts/perf/game.mjs [--runs 3] [--profiles desktop,mobile]
 *        [--scenarios idle-home,idle-ai,…] [--out perf-results/game.json]
 *
 * Scenarios (each in a fresh page, after the board is up and settled):
 *   idle-home    home page demo board, nothing touched (it plays by itself)
 *   idle-ai      人机 game waiting for the player's move
 *   idle-room    room game waiting for the player's move
 *   idle-learn   新手课 step waiting for the learner
 *   move-ai      the player moves, the computer thinks and answers
 *   capture-ai   the player's cannon takes a horse (capture effect)
 *   orbit-ai     drag the camera around for 2 s
 *   hidden-ai    the tab is hidden (should not render)
 *   speak-learn  新手课 step while a teacher's line is spoken (subtitles)
 *   draw-workshop  draw a stroke on the workshop canvas (after 12 others)
 *   soak-home    home demo for 90 s: JS heap and WebGL objects over time
 *
 * Per window: WebGL frames rendered per second, rAF interval distribution
 * (p50 / p95 / max, share of frames > 50 ms), main-thread busy share (CDP
 * TaskDuration), CPU of the whole browser (all processes, incl. the GPU
 * process doing SwiftShader rendering), long tasks.
 */
import {
  arg,
  BASE,
  browserPid,
  cdpMetrics,
  langPath,
  launch,
  median,
  newContext,
  pct,
  processTreeCpu,
  processTreeRss,
  throttle,
  writeJson,
} from "./lib.mjs";
import { GUEST_A, liveRoom } from "./rooms.mjs";

const runs = Number(arg("runs", "3"));
const profiles = arg("profiles", "desktop,mobile").split(",");
const ALL = [
  "idle-home",
  "idle-ai",
  "idle-room",
  "idle-learn",
  "move-ai",
  "capture-ai",
  "orbit-ai",
  "hidden-ai",
  "speak-learn",
  "draw-workshop",
];
const scenarios = arg("scenarios", ALL.join(",")).split(",");
const out = arg("out", "perf-results/game.json");
const label = arg("label", "");
const WINDOW = Number(arg("window", "6000"));
/**
 * Window size (e.g. 800x500): SwiftShader renders a full 1440×900 board at
 * only ~15 frames/s, so a smaller window shows whether a page *wants* to
 * draw 60 frames a second or fewer. Default: the profile's.
 */
const SIZE = arg("size", "");
const VIEWPORT = SIZE
  ? { width: Number(SIZE.split("x")[0]), height: Number(SIZE.split("x")[1]) }
  : undefined;

const aiSave = () => ({
  v: 1,
  id: "perfgame",
  variant: "xiangqi",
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

async function open(
  browser,
  profile,
  path,
  { seed = {}, hook, lang = "zh", board = true } = {}
) {
  const ctx = await newContext(browser, profile, { lang, viewport: VIEWPORT });
  if (Object.keys(seed).length)
    await ctx.addInitScript((s) => {
      for (const [k, v] of Object.entries(s))
        if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
    }, seed);
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  // Load unthrottled (we measure the game, not the network), then slow the CPU.
  await p.goto(`${BASE}${langPath(path, lang)}`, { waitUntil: "load" });
  if (board) {
    // The board must be on screen to draw (small windows: scroll to it).
    await p.waitForSelector("canvas:not([hidden])", { timeout: 60000 });
    await p.evaluate(() =>
      document
        .querySelector("canvas:not([hidden])")
        ?.scrollIntoView({ block: "center" })
    );
    await p.waitForFunction(() => window.__perf.firstDraw > 0, null, {
      timeout: 60000,
    });
  }
  if (hook) await p.waitForFunction(hook, null, { timeout: 60000 });
  const cdp = await throttle(
    p,
    profile === "mobile" || profile === "lowend" ? `${profile}-cpu` : profile
  );
  await p.waitForTimeout(3000); // let textures, sets and fonts settle
  return { ctx, p, cdp, errors };
}

/** Measure a window while `action` runs (or for WINDOW ms when it is null). */
async function measure(browser, page, cdp, action, ms = WINDOW) {
  // Idle windows: no rAF recorder of our own (it would keep the page
  // producing frames); WebGL frames are still counted.
  const raf = !!action;
  const pid = browser.__pid;
  const m0 = await cdpMetrics(cdp);
  const c0 = pid ? processTreeCpu(pid) : 0;
  const long0 = await page.evaluate(() => window.__perf.long.length);
  const commits0 = await page.evaluate(() => window.__perf.commits);
  await page.evaluate((r) => window.__perf.startFrames(r), raf);
  const t0 = Date.now();
  if (action) await action();
  const left = ms - (Date.now() - t0);
  if (left > 0) await page.waitForTimeout(left);
  const wall = Date.now() - t0;
  const { frames, renders } = await page.evaluate(() =>
    window.__perf.stopFrames()
  );
  const m1 = await cdpMetrics(cdp);
  const c1 = pid ? processTreeCpu(pid) : 0;
  const long = await page.evaluate((n) => window.__perf.long.slice(n), long0);
  const commits = (await page.evaluate(() => window.__perf.commits)) - commits0;
  return {
    wall,
    rendersPerSec: (renders.length * 1000) / wall,
    commitsPerSec: (commits * 1000) / wall,
    rafPerSec: (frames.length * 1000) / wall,
    p50: pct(frames, 50),
    p95: pct(frames, 95),
    max: frames.length ? Math.max(...frames) : NaN,
    janky: frames.length
      ? frames.filter((f) => f > 50).length / frames.length
      : NaN,
    busy: (m1.TaskDuration - m0.TaskDuration) / (wall / 1000),
    script: (m1.ScriptDuration - m0.ScriptDuration) / (wall / 1000),
    cpu: pid ? (c1 - c0) / (wall / 1000) : NaN,
    longCount: long.length,
    longTotal: long.reduce((a, [, d]) => a + d, 0),
    heap: m1.JSHeapUsedSize,
    rss: pid ? processTreeRss(pid) : NaN,
    quality: await page.evaluate(() => window.__pgQuality?.() ?? null),
  };
}

const sceneStats = (p, getter) =>
  p.evaluate((g) => {
    const s = eval(g)();
    return s?.stats?.() ?? null;
  }, getter);

const AI = {
  path: "/ai?play=xiangqi",
  seed: { "pg-ai-game:xiangqi": JSON.stringify(aiSave()) },
  hook: () => !!window.__pg?.scene?.(),
};
const humanTurn = () => {
  const s = window.__pg.state();
  return s.turn === s.human && !window.__pg.engine().busy;
};

async function runScenario(browser, scenario, profile) {
  if (scenario === "idle-home") {
    const o = await open(browser, profile, "/", {
      hook: () => !!window.__pgHomeDemo,
    });
    const r = await measure(browser, o.p, o.cdp, null);
    r.stats = await sceneStats(o.p, "() => window.__pgHomeDemo.scene");
    await o.ctx.close();
    return { ...r, errors: o.errors };
  }
  if (scenario === "idle-learn") {
    const o = await open(browser, profile, "/learn/xiangqi?step=horse", {
      hook: () => !!window.__pgLesson?.scene?.(),
    });
    const r = await measure(browser, o.p, o.cdp, null);
    r.stats = await sceneStats(o.p, "() => window.__pgLesson.scene()");
    await o.ctx.close();
    return { ...r, errors: o.errors };
  }
  if (scenario === "speak-learn") {
    const o = await open(browser, profile, "/learn/xiangqi?step=horse", {
      hook: () => !!window.__pgLesson?.scene?.(),
    });
    const play = o.p
      .locator(
        "[data-testid=lesson-tap], [data-testid=lesson-play], [data-testid=lesson-replay]"
      )
      .first();
    const r = await measure(browser, o.p, o.cdp, async () => {
      await play.click();
      await o.p.waitForSelector("[data-speaking]", { timeout: 10000 });
    });
    r.spoke = await o.p.evaluate(
      () => !!document.querySelector("[data-speaking]")
    );
    await o.ctx.close();
    return { ...r, errors: o.errors };
  }
  if (scenario === "draw-workshop") {
    // The 3D preview may be off screen: wait for the drawing canvas only.
    const o = await open(browser, profile, "/workshop", {
      board: false,
      hook: () => !!document.querySelector("canvas[aria-label]"),
    });
    const canvas = o.p.locator("canvas[aria-label]").first();
    await canvas.scrollIntoViewIfNeeded();
    const box = await canvas.boundingBox();
    const stroke = async (k, steps = 40) => {
      const y0 = box.y + box.height * (0.2 + 0.05 * (k % 12));
      await o.p.mouse.move(box.x + box.width * 0.15, y0);
      await o.p.mouse.down();
      for (let i = 1; i <= steps; i++)
        await o.p.mouse.move(
          box.x + box.width * (0.15 + (0.7 * i) / steps),
          y0 + Math.sin(i / 4) * 30
        );
      await o.p.mouse.up();
    };
    for (let k = 0; k < 12; k++) await stroke(k, 20);
    await o.p.waitForTimeout(1500);
    const r = await measure(browser, o.p, o.cdp, () => stroke(12, 80), 3000);
    await o.ctx.close();
    return { ...r, errors: o.errors };
  }
  if (scenario === "idle-room") {
    const room = await liveRoom("xiangqi", 4);
    const o = await open(browser, profile, `/r/${room.code}`, {
      seed: { "pg-guest-id": GUEST_A.id, "pg-guest-name": GUEST_A.name },
      hook: () =>
        !!window.__pg?.scene?.() && window.__pg.state()?.status === "playing",
    });
    const r = await measure(browser, o.p, o.cdp, null);
    r.stats = await sceneStats(o.p, "() => window.__pg.scene()");
    await o.ctx.close();
    room.close();
    return { ...r, errors: o.errors };
  }
  const o = await open(browser, profile, AI.path, {
    seed: AI.seed,
    hook: AI.hook,
  });
  const { p, cdp } = o;
  await p.waitForFunction(humanTurn, null, { timeout: 30000 });
  let r;
  if (scenario === "idle-ai") r = await measure(browser, p, cdp, null);
  else if (scenario === "move-ai")
    // 炮二平五, then the computer thinks and answers (its move animates).
    r = await measure(
      browser,
      p,
      cdp,
      async () => {
        await p.evaluate(() => window.__pg.click([7, 2]));
        await p.waitForTimeout(150);
        await p.evaluate(() => window.__pg.click([4, 2]));
        await p.waitForFunction(
          () => window.__pg.state().moves.length >= 2,
          null,
          { timeout: 30000 }
        );
      },
      8000
    );
  else if (scenario === "capture-ai")
    // 炮二进七: the cannon jumps the black cannon and takes the horse.
    r = await measure(
      browser,
      p,
      cdp,
      async () => {
        await p.evaluate(() => window.__pg.click([7, 2]));
        await p.waitForTimeout(150);
        await p.evaluate(() => window.__pg.click([7, 9]));
      },
      4000
    );
  else if (scenario === "orbit-ai") {
    const box = await p.locator("canvas").first().boundingBox();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    r = await measure(
      browser,
      p,
      cdp,
      async () => {
        await p.mouse.move(cx, cy);
        await p.mouse.down();
        for (let i = 0; i < 60; i++) {
          await p.mouse.move(
            cx + Math.sin(i / 8) * 200,
            cy + Math.cos(i / 10) * 60
          );
          await p.waitForTimeout(30);
        }
        await p.mouse.up();
      },
      4000
    );
  } else if (scenario === "hidden-ai") {
    // Emulate a hidden tab: open another tab in front isn't "hidden" in
    // headless; use the page lifecycle instead.
    await cdp.send("Page.enable");
    await cdp.send("Emulation.setFocusEmulationEnabled", { enabled: false });
    await p.evaluate(() => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        get: () => true,
      });
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => "hidden",
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    r = await measure(browser, p, cdp, null);
  } else throw new Error(`unknown scenario ${scenario}`);
  r.stats = await sceneStats(p, "() => window.__pg.scene()");
  await o.ctx.close();
  return { ...r, errors: o.errors };
}

async function soak(browser, profile, seconds = 90) {
  const o = await open(browser, profile, "/", {
    hook: () => !!window.__pgHomeDemo,
  });
  const samples = [];
  const t0 = Date.now();
  while (Date.now() - t0 < seconds * 1000) {
    await o.p.evaluate(() => window.gc?.());
    const m = await cdpMetrics(o.cdp);
    const stats = await sceneStats(o.p, "() => window.__pgHomeDemo.scene");
    const switches = await o.p.evaluate(() => window.__pgHomeDemo.switches);
    samples.push({
      t: Math.round((Date.now() - t0) / 1000),
      heap: m.JSHeapUsedSize,
      nodes: m.Nodes,
      switches,
      ...stats,
    });
    await o.p.waitForTimeout(10000);
  }
  await o.ctx.close();
  return samples;
}

function table(results) {
  const rows = [
    "| scenario | profile | WebGL frames/s | rAF/s | rAF p50 | p95 | max | >50ms | main busy | browser CPU | long tasks (ms) | React commits/s | heap MB | browser RSS MB | quality |",
    "| --- | --- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --- |",
  ];
  const groups = new Map();
  for (const r of results) {
    const k = `${r.scenario}|${r.profile}`;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  }
  const f = (x, d = 0) => (Number.isFinite(x) ? x.toFixed(d) : "–");
  for (const [k, rs] of groups) {
    const [scenario, profile] = k.split("|");
    const med = (fn) => median(rs.map(fn));
    rows.push(
      `| ${scenario} | ${profile} | ${f(
        med((r) => r.rendersPerSec),
        1
      )} | ${f(
        med((r) => r.rafPerSec),
        1
      )} | ${f(
        med((r) => r.p50),
        1
      )} | ${f(
        med((r) => r.p95),
        1
      )} | ${f(med((r) => r.max))} | ${f(100 * med((r) => r.janky))}% | ${f(100 * med((r) => r.busy))}% | ${f(100 * med((r) => r.cpu))}% | ${f(med((r) => r.longTotal))} | ${f(
        med((r) => r.commitsPerSec),
        1
      )} | ${f(med((r) => r.heap) / 1048576, 1)} | ${f(med((r) => r.rss))} | ${rs.map((r) => r.quality?.tier ?? r.quality ?? "–").join(" ")} |`
    );
  }
  return rows.join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const browser = await launch(["--js-flags=--expose-gc"]);
  browser.__pid = browserPid();
  const results = [];
  let soakSamples = null;
  for (let run = 0; run < runs; run++)
    for (const profile of profiles)
      for (const scenario of scenarios) {
        if (scenario === "soak-home") {
          if (run === 0 && profile === profiles[0])
            soakSamples = await soak(browser, profile);
          continue;
        }
        try {
          const r = await runScenario(browser, scenario, profile);
          results.push({ scenario, profile, run, ...r });
          console.error(
            `${run} ${profile} ${scenario}: frames/s ${r.rendersPerSec.toFixed(1)} busy ${(100 * r.busy).toFixed(0)}% cpu ${(100 * r.cpu).toFixed(0)}% p95 ${r.p95?.toFixed?.(1)} long ${r.longTotal}${r.errors.length ? " ERR " + r.errors.join("; ").slice(0, 200) : ""}`
          );
        } catch (e) {
          console.error(
            `${run} ${profile} ${scenario}: FAILED ${e.message.split("\n")[0]}`
          );
        }
      }
  await browser.close();
  writeJson(out, {
    label,
    base: BASE,
    at: new Date().toISOString(),
    results,
    soak: soakSamples,
  });
  console.log(table(results));
  if (soakSamples) console.log(JSON.stringify(soakSamples));
}

export { table };
