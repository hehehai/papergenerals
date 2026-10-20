#!/usr/bin/env node
/**
 * Where the layout shifts of a page come from (CLS attribution):
 *
 *   node scripts/perf/cls.mjs /learn/xiangqi [--profile mobile] [--lang zh]
 *
 * Prints every layout-shift entry (time, value) with the elements that
 * moved and their rectangles before → after.
 */
import { arg, BASE, langPath, launch, newContext, throttle } from "./lib.mjs";

const path = process.argv[2] ?? "/";
const profile = arg("profile", "mobile");
const lang = arg("lang", "zh");
const browser = await launch();
const ctx = await newContext(browser, profile, { lang });
await ctx.addInitScript(() => {
  window.__shifts = [];
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      if (e.hadRecentInput) continue;
      window.__shifts.push({
        t: Math.round(e.startTime),
        value: +e.value.toFixed(4),
        sources: (e.sources || []).map((s) => {
          const n = s.node;
          const el = n && (n.nodeType === 1 ? n : n.parentElement);
          const name = el
            ? `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.dataset?.testid ? `[${el.dataset.testid}]` : ""}.${String(el.className).split(" ").slice(0, 3).join(".")}`
            : "?";
          const r = (q) =>
            `${Math.round(q.x)},${Math.round(q.y)} ${Math.round(q.width)}×${Math.round(q.height)}`;
          return `${name}: ${r(s.previousRect)} → ${r(s.currentRect)}`;
        }),
      });
    }
  }).observe({ type: "layout-shift", buffered: true });
});
const p = await ctx.newPage();
await throttle(p, profile);
await p.goto(`${BASE}${langPath(path, lang)}`, {
  waitUntil: "load",
  timeout: 90000,
});
await p.waitForTimeout(profile === "mobile" ? 25000 : 8000);
const shifts = await p.evaluate(() => window.__shifts);
let total = 0;
for (const s of shifts) {
  total += s.value;
  console.log(`${s.t}ms +${s.value}`);
  for (const src of s.sources) console.log(`   ${src}`);
}
console.log("CLS", total.toFixed(3));
await browser.close();
