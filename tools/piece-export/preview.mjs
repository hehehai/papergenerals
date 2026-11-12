#!/usr/bin/env node
/**
 * Preview + check of exported piece SVGs (see ./README.md).
 *
 *   node tools/piece-export/preview.mjs --in /tmp/pg-piece-export \
 *     --sets forest,dinos,classic [--all]
 *
 * For each set: <in>/previews/<set>.png — chess start position, the 12
 * pieces on light and on dark squares, a xiangqi start position and the 14
 * pieces on light and dark paper. `--all`: also <in>/previews/all-sets.png,
 * one row per exported set. Every SVG is loaded as an <img> (no external
 * resources possible there) and checked for a non-empty render; the files
 * are grepped for external references, <text>, <image> and fonts.
 *
 * Browser: playwright-core + Chromium, as apps/web/scripts/perf/lib.mjs
 * (PLAYWRIGHT_CORE / CHROME env vars).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium, CHROME } = await import(
  pathToFileURL(path.join(here, "../../apps/web/scripts/perf/lib.mjs")).href
).catch(async (error) => {
  // lib.mjs also looks in the usual places; this fallback is for a
  // playwright-core that only PLAYWRIGHT_CORE knows about
  throw error;
});

const args = process.argv.slice(2);
const opt = (n, d) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};
const IN = path.resolve(opt("in", "/tmp/pg-piece-export"));
const OUT = path.join(IN, "previews");
const sets = opt("sets", "").split(",").filter(Boolean);
const allSets = fs
  .readdirSync(IN)
  .filter((d) => d !== "previews" && fs.existsSync(path.join(IN, d, "chess")));
const SETS = sets.length ? sets : allSets;
fs.mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------- static checks
const problems = [];
let count = 0;
for (const set of allSets)
  for (const f of fs.readdirSync(path.join(IN, set), { recursive: true })) {
    if (!String(f).endsWith(".svg")) continue;
    count++;
    const s = fs.readFileSync(path.join(IN, set, String(f)), "utf8");
    const bad = [
      [/href/i, "href"],
      [/url\((?!#)/i, "external url("],
      [/font-family|font:|@font-face/i, "font"],
      [/<text|<image|<foreignObject|<script|<style/i, "element"],
      [/^<svg[^>]*viewBox="0 0 45 45"/, null],
    ];
    for (const [re, what] of bad) {
      const hit = re.test(s);
      if (what && hit) problems.push(`${set}/${f}: ${what}`);
      if (!what && !hit) problems.push(`${set}/${f}: viewBox not 0 0 45 45`);
    }
  }
console.log(`static check: ${count} files, ${problems.length} problems`);
for (const p of problems) console.log("  " + p);

// ---------------------------------------------------------------- pages
const CHESS_START = [
  "rnbqkbnr",
  "pppppppp",
  "",
  "",
  "",
  "",
  "PPPPPPPP",
  "RNBQKBNR",
];
const XQ_START = [
  "rheakaehr",
  "",
  ".c.....c.",
  "p.p.p.p.p",
  "",
  "",
  "P.P.P.P.P",
  ".C.....C.",
  "",
  "RHEAKAEHR",
];
const XQ_FILE = {
  k: "king",
  a: "advisor",
  e: "elephant",
  h: "horse",
  r: "chariot",
  c: "cannon",
  p: "pawn",
};
const CHESS_ORDER = ["K", "Q", "R", "B", "N", "P"];
const XQ_ORDER = [
  "king",
  "advisor",
  "elephant",
  "horse",
  "chariot",
  "cannon",
  "pawn",
];

const url = (set, sub, file) =>
  pathToFileURL(path.join(IN, set, sub, file)).href;
const exists = (set, sub) => fs.existsSync(path.join(IN, set, sub));

function chessBoard(set, sub, cell) {
  let h = `<div class="cb" style="--c:${cell}px">`;
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const ch = (CHESS_START[r][c] ?? "").trim();
      const light = (r + c) % 2 === 0;
      const img = ch
        ? `<img src="${url(set, sub, `${ch === ch.toUpperCase() ? "w" : "b"}${ch.toUpperCase()}.svg`)}">`
        : "";
      h += `<i class="${light ? "l" : "d"}">${img}</i>`;
    }
  return h + "</div>";
}

function chessRows(set, sub, cell) {
  const row = (cls) =>
    `<div class="row">${["w", "b"]
      .flatMap((c) =>
        CHESS_ORDER.map(
          (t) =>
            `<i class="${cls}" style="--c:${cell}px"><img src="${url(set, sub, `${c}${t}.svg`)}"></i>`
        )
      )
      .join("")}</div>`;
  return row("l") + row("d");
}

function xqBoard(set, sub, cell) {
  const W = cell * 9;
  const H = cell * 10;
  let lines = "";
  const x = (i) => cell / 2 + i * cell;
  for (let r = 0; r < 10; r++)
    lines += `<line x1="${x(0)}" y1="${x(r)}" x2="${x(8)}" y2="${x(r)}"/>`;
  for (let c = 0; c < 9; c++) {
    if (c === 0 || c === 8)
      lines += `<line x1="${x(c)}" y1="${x(0)}" x2="${x(c)}" y2="${x(9)}"/>`;
    else
      lines += `<line x1="${x(c)}" y1="${x(0)}" x2="${x(c)}" y2="${x(4)}"/><line x1="${x(c)}" y1="${x(5)}" x2="${x(c)}" y2="${x(9)}"/>`;
  }
  lines += `<line x1="${x(3)}" y1="${x(0)}" x2="${x(5)}" y2="${x(2)}"/><line x1="${x(5)}" y1="${x(0)}" x2="${x(3)}" y2="${x(2)}"/>`;
  lines += `<line x1="${x(3)}" y1="${x(7)}" x2="${x(5)}" y2="${x(9)}"/><line x1="${x(5)}" y1="${x(7)}" x2="${x(3)}" y2="${x(9)}"/>`;
  let pcs = "";
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 9; c++) {
      const ch = (XQ_START[r][c] ?? ".").replace(".", "");
      if (!ch) continue;
      const side = ch === ch.toUpperCase() ? "red" : "black";
      pcs += `<img style="left:${c * cell}px;top:${r * cell}px;width:${cell}px;height:${cell}px" src="${url(set, sub, `${side}_${XQ_FILE[ch.toLowerCase()]}.svg`)}">`;
    }
  return `<div class="xb" style="width:${W}px;height:${H}px"><svg width="${W}" height="${H}" stroke="#8a6a44" stroke-width="1.5">${lines}</svg>${pcs}</div>`;
}

function xqRows(set, sub, cell) {
  const row = (cls) =>
    `<div class="row">${["red", "black"]
      .flatMap((s) =>
        XQ_ORDER.map(
          (t) =>
            `<i class="${cls}" style="--c:${cell}px"><img src="${url(set, sub, `${s}_${t}.svg`)}"></i>`
        )
      )
      .join("")}</div>`;
  return row("xl") + row("xd");
}

const CSS = `
body{margin:0;padding:24px;background:#fbf8f1;font:16px/1.4 system-ui,sans-serif;color:#333;width:max-content}
h1{font-size:22px;margin:0 0 12px} h2{font-size:15px;margin:14px 0 6px;color:#666;font-weight:600}
.wrap{display:flex;gap:36px;align-items:flex-start}
.cb{display:inline-grid;grid-template-columns:repeat(8,var(--c));border:3px solid #6b4f36}
.cb i,.row i{display:block;width:var(--c);height:var(--c)}
.cb img,.row img{width:100%;height:100%;display:block}
.l{background:#f0d9b5}.d{background:#b58863}
.xl{background:#f2e3c6}.xd{background:#5d4a3a}
.row{display:flex;gap:4px;margin:4px 0}
.xb{position:relative;background:#eed9a8;border:3px solid #8a6a44}
.xb svg{position:absolute;left:0;top:0}.xb img{position:absolute}
.sheet .row i{width:56px;height:56px}
.name{width:130px;font-weight:600;align-self:center}
`;

function setPage(set) {
  const xqSub = exists(set, "xiangqi-hanzi") ? "xiangqi-hanzi" : "xiangqi";
  let h = `<h1>${set}</h1><div class="wrap"><div><h2>chess/ — start position</h2>${chessBoard(set, "chess", 64)}<h2>chess/ — light and dark squares</h2>${chessRows(set, "chess", 64)}`;
  if (exists(set, "chess-disc"))
    h += `<h2>chess-disc/</h2>${chessRows(set, "chess-disc", 64)}`;
  h += `</div><div><h2>${xqSub}/ — start position</h2>${xqBoard(set, xqSub, 60)}<h2>${xqSub}/ — light and dark</h2>${xqRows(set, xqSub, 60)}`;
  if (xqSub !== "xiangqi")
    h += `<h2>xiangqi/ (figures only)</h2>${xqRows(set, "xiangqi", 60)}`;
  return `<!doctype html><meta charset="utf-8"><style>${CSS}</style>${h}</div></div>`;
}

function allPage() {
  let h = `<h1>All exported sets — chess/ wK…wP (light squares) and bK…bP (dark squares)</h1><div class="sheet">`;
  for (const set of allSets) {
    h += `<div class="row"><div class="name">${set}</div>${["w", "b"]
      .flatMap((c) =>
        CHESS_ORDER.map(
          (t) =>
            `<i class="${c === "w" ? "l" : "d"}"><img src="${url(set, "chess", `${c}${t}.svg`)}"></i>`
        )
      )
      .join("")}</div>`;
  }
  return `<!doctype html><meta charset="utf-8"><style>${CSS}</style>${h}</div>`;
}

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ["--allow-file-access-from-files"],
});
const page = await browser.newPage({ deviceScaleFactor: 1 });
async function shoot(html, name) {
  const file = path.join(OUT, `${name}.html`);
  fs.writeFileSync(file, html);
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() =>
    [...document.images].every((i) => i.complete)
  );
  const broken = await page.evaluate(() =>
    [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src)
  );
  for (const b of broken) problems.push(`does not render: ${b}`);
  await page.screenshot({
    path: path.join(OUT, `${name}.png`),
    fullPage: true,
  });
  fs.rmSync(file);
  console.log(`${name}.png (${broken.length} broken images)`);
}
for (const set of SETS) await shoot(setPage(set), set);
if (args.includes("--all")) await shoot(allPage(), "all-sets");

// every SVG rendered alone: not blank
let blank = 0;
await page.setContent(
  "<body style='margin:0;background:#fff'><canvas id=c width=90 height=90></canvas>"
);
for (const set of allSets)
  for (const f of fs.readdirSync(path.join(IN, set), { recursive: true })) {
    if (!String(f).endsWith(".svg")) continue;
    const data =
      "data:image/svg+xml;base64," +
      fs.readFileSync(path.join(IN, set, String(f))).toString("base64");
    const ink = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.getElementById("c");
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 90, 90);
      ctx.drawImage(img, 0, 0, 90, 90);
      const d = ctx.getImageData(0, 0, 90, 90).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++;
      return n / (90 * 90);
    }, data);
    if (ink < 0.05) {
      blank++;
      problems.push(
        `${set}/${f}: nearly empty (${(ink * 100).toFixed(1)}% covered)`
      );
    }
  }
console.log(`standalone render: ${count} files, ${blank} blank`);
await browser.close();
if (problems.length) {
  console.log(problems.join("\n"));
  process.exitCode = 1;
}
