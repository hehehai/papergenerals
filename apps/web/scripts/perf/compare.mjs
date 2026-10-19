#!/usr/bin/env node
/**
 * Before / after table from result files of load.mjs, game.mjs or nav.mjs
 * (medians over all runs in the files):
 *
 *   node scripts/perf/compare.mjs --a base-*.json --b new-*.json [--kind load|game|nav]
 *
 * Cells read "before → after".
 */
import fs from "node:fs";
import { median } from "./lib.mjs";

const args = process.argv.slice(2);
const files = (flag) => {
  const out = [];
  let on = false;
  for (const a of args) {
    if (a.startsWith("--")) on = a === flag;
    else if (on) out.push(a);
  }
  return out;
};
const kindArg = args[args.indexOf("--kind") + 1];
const load = (fs_) =>
  fs_.flatMap((f) => JSON.parse(fs.readFileSync(f, "utf8")).results);
const A = load(files("--a"));
const B = load(files("--b"));
const kind = args.includes("--kind")
  ? kindArg
  : A[0]?.scenario
    ? "game"
    : A[0]?.href
      ? "nav"
      : "load";

const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toFixed(d) : "–");
const cell = (a, b, d = 0, unit = "") =>
  `${fmt(a, d)}${unit} → **${fmt(b, d)}${unit}**`;
const kb = (x) => x / 1024;

function groups(rows, key) {
  const m = new Map();
  for (const r of rows) {
    const k = key(r);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(r);
  }
  return m;
}

function table(cols, key) {
  const ga = groups(A, key);
  const gb = groups(B, key);
  const lines = [
    `| ${["", ...cols.map((c) => c[0])].join(" | ")} |`,
    `| ${["---", ...cols.map(() => "--:")].join(" | ")} |`,
  ];
  for (const [k, ra] of ga) {
    const rb = gb.get(k) ?? [];
    lines.push(
      `| ${k} | ${cols
        .map(([, f, d, unit]) =>
          cell(median(ra.map(f)), median(rb.map(f)), d, unit)
        )
        .join(" | ")} |`
    );
  }
  return lines.join("\n");
}

if (kind === "load") {
  console.log(
    table(
      [
        ["FCP ms", (r) => r.fcp],
        ["LCP ms", (r) => r.lcp],
        ["CLS", (r) => r.cls, 3],
        ["TBT ms", (r) => r.tbt],
        ["long tasks ms", (r) => r.longTotal],
        ["hydrated ms", (r) => r.hydrated],
        ["3D first frame ms", (r) => r.firstDraw || NaN],
        ["JS KB", (r) => kb(r.by.js || 0)],
        ["CSS KB", (r) => kb(r.by.css || 0)],
        ["font KB", (r) => kb(r.by.font || 0)],
        ["total KB", (r) => kb(r.bytes)],
        ["requests", (r) => r.requests],
      ],
      (r) => `${r.name} · ${r.profile}`
    )
  );
} else if (kind === "game") {
  console.log(
    table(
      [
        ["WebGL frames/s", (r) => r.rendersPerSec, 1],
        ["rAF p95 ms", (r) => r.p95, 1],
        ["frames > 50 ms", (r) => 100 * r.janky, 0, "%"],
        ["main thread busy", (r) => 100 * r.busy, 0, "%"],
        ["long tasks ms", (r) => r.longTotal],
        ["React commits/s", (r) => r.commitsPerSec, 1],
        ["JS heap MB", (r) => r.heap / 1048576, 1],
      ],
      (r) => `${r.scenario} · ${r.profile}`
    )
  );
} else {
  console.log(
    table(
      [
        ["click → page ms", (r) => r.ms],
        ["requests", (r) => r.requests],
      ],
      (r) => `${r.href} · ${r.profile}`
    )
  );
}
