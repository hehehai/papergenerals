#!/usr/bin/env node
/**
 * Client-side navigation from the home page (see docs/性能.md):
 *
 *   node scripts/perf/nav.mjs [--runs 3] [--profiles desktop,slow]
 *
 * Opens the home page, lets it settle, then for each target hovers the
 * header link (as a mouse would, ~300 ms before the click), clicks and
 * times click → the new page's content on screen. Also counts the
 * requests made (route chunks, server functions) from hover to done.
 */
import {
  arg,
  BASE,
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

const runs = Number(arg("runs", "3"));
// "slow": the desktop window with the mobile profile's 4× CPU and slow 4G.
const profiles = arg("profiles", "desktop,slow").split(",");
const out = arg("out", "perf-results/nav.json");

/** href → something only that page shows. */
const TARGETS = [
  ["/about", "main h1"],
  ["/learn", "[data-testid=learn-course]"],
  ["/workshop", "[data-testid=workshop-variant]"],
  ["/ai", "[data-testid=ai-setup]"],
];

async function navRun(browser, profile) {
  const ctx = await newContext(browser, profile, { lang: "zh" });
  const p = await ctx.newPage();
  const cdp = await throttle(p, profile);
  const net = netTracker(cdp);
  await p.goto(`${BASE}${langPath("/", "zh")}`, {
    waitUntil: "load",
    timeout: 90000,
  });
  await waitQuiet(net, { quiet: 2500, max: 90000 });
  await p.waitForTimeout(1500);
  const rows = [];
  for (const [href, ready] of TARGETS) {
    const link = p.locator(`header a[href="${langPath(href, "zh")}"]`).first();
    const visible = await link.isVisible().catch(() => false);
    const before = net.reqs.size;
    const t0 = Date.now();
    if (visible) {
      await link.hover();
      await p.waitForTimeout(300);
      const t1 = Date.now();
      await link.click();
      await p.waitForSelector(ready, { timeout: 60000 });
      rows.push({
        href,
        ms: Date.now() - t1,
        requests: net.reqs.size - before,
        hovered: t1 - t0,
        urls: [...net.reqs.values()]
          .slice(before)
          .map((r) => r.url.replace(BASE, "").split("?")[0]),
      });
    } else throw new Error(`no header link to ${href}`);
    await waitQuiet(net, { quiet: 1500, max: 30000 });
    // back home for the next one
    await p.goto(`${BASE}${langPath("/", "zh")}`, {
      waitUntil: "load",
      timeout: 90000,
    });
    await waitQuiet(net, { quiet: 2000, max: 90000 });
    await p.waitForTimeout(1000);
  }
  await ctx.close();
  return rows;
}

const browser = await launch();
const all = [];
for (let run = 0; run < runs; run++)
  for (const profile of profiles) {
    const rows = await navRun(browser, profile);
    for (const r of rows) all.push({ ...r, profile, run });
    console.error(
      run,
      profile,
      rows.map((r) => `${r.href} ${r.ms}ms/${r.requests}req`).join("  ")
    );
  }
await browser.close();
writeJson(out, { base: BASE, at: new Date().toISOString(), results: all });
const lines = [
  "| page | profile | click → content (ms) | requests |",
  "| --- | --- | --: | --: |",
];
for (const profile of profiles)
  for (const [href] of TARGETS) {
    const rs = all.filter((r) => r.profile === profile && r.href === href);
    lines.push(
      `| ${href} | ${profile} | ${ms(median(rs.map((r) => r.ms)))} | ${median(rs.map((r) => r.requests))} |`
    );
  }
console.log(lines.join("\n"));
