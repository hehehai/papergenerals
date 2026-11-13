#!/usr/bin/env node
/**
 * The open Forest piece set (CC BY 4.0, docs/套装与贴纸开发.md §开放的森林套装):
 * exports it into apps/web/public/pieces/, renders the preview pictures,
 * checks every SVG and writes pieces.json (file sizes for the /pieces page).
 * The build zips the folder (apps/web/plugins/press-zip.ts → piecesZip).
 *
 *   PLAYWRIGHT_CORE=/path/to/playwright-core node tools/piece-export/forest-pack.mjs
 *
 * Same code, same files: the export is deterministic, so running this again
 * without changing the Forest drawings changes nothing in git.
 * LICENSE.txt and README.md in public/pieces/ are written by hand.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const web = path.join(root, "apps/web");
const OUT = path.join(web, "public/pieces");
const { chromium, CHROME } = await import(
  pathToFileURL(path.join(web, "scripts/perf/lib.mjs")).href
);
const { piecesFiles, piecesZip } = await import(
  pathToFileURL(path.join(web, "plugins/press-zip.ts")).href
);

// ---------------------------------------------------------------- export
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pg-forest-"));
const exportSet = (...extra) =>
  execFileSync(
    "pnpm",
    [
      "exec",
      "tsx",
      "../../tools/piece-export/export.ts",
      "--sets",
      "forest",
      "--out",
      tmp,
      ...extra,
    ],
    { cwd: web, stdio: "inherit" }
  );
exportSet();
exportSet("--palette", "bw");

/** pack folder ← export folder */
const FOLDERS = {
  "chess/forest": "forest/chess",
  "chess/forest-bw": "forest-bw/chess",
  "xiangqi/forest": "forest/xiangqi",
  "xiangqi/forest-hanzi": "forest/xiangqi-hanzi",
};
for (const [to, from] of Object.entries(FOLDERS)) {
  fs.rmSync(path.join(OUT, to), { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, to), { recursive: true });
  for (const f of fs.readdirSync(path.join(tmp, from)).sort())
    fs.copyFileSync(path.join(tmp, from, f), path.join(OUT, to, f));
}
fs.rmSync(tmp, { recursive: true, force: true });

// ---------------------------------------------------------------- checks
const problems = [];
const svgs = [];
for (const dir of Object.keys(FOLDERS))
  for (const f of fs.readdirSync(path.join(OUT, dir)).sort()) {
    const rel = `${dir}/${f}`;
    svgs.push(rel);
    const s = fs.readFileSync(path.join(OUT, rel), "utf8");
    if (!/^<svg[^>]*viewBox="0 0 45 45"/.test(s))
      problems.push(`${rel}: viewBox`);
    if (/href|url\((?!#)/i.test(s)) problems.push(`${rel}: external reference`);
    if (/font-family|font:|@font-face/i.test(s)) problems.push(`${rel}: font`);
    if (/<text|<image|<foreignObject|<script|<style/i.test(s))
      problems.push(`${rel}: element`);
  }
const CHESS = ["K", "Q", "R", "B", "N", "P"];
const XQ = [
  "king",
  "advisor",
  "elephant",
  "horse",
  "chariot",
  "cannon",
  "pawn",
];
for (const d of ["chess/forest", "chess/forest-bw"])
  for (const c of ["w", "b"])
    for (const t of CHESS)
      if (!svgs.includes(`${d}/${c}${t}.svg`))
        problems.push(`missing ${d}/${c}${t}.svg`);
for (const d of ["xiangqi/forest", "xiangqi/forest-hanzi"])
  for (const s of ["red", "black"])
    for (const t of [...XQ, "covered"])
      if (!svgs.includes(`${d}/${s}_${t}.svg`))
        problems.push(`missing ${d}/${s}_${t}.svg`);

// ---------------------------------------------------------------- previews
const src = (rel) =>
  `data:image/svg+xml;base64,${fs.readFileSync(path.join(OUT, rel)).toString("base64")}`;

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

function chessBoard(dir, cell) {
  let h = `<div class="cb" style="--c:${cell}px">`;
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const ch = (CHESS_START[r][c] ?? "").trim();
      const img = ch
        ? `<img src="${src(`${dir}/${ch === ch.toUpperCase() ? "w" : "b"}${ch.toUpperCase()}.svg`)}">`
        : "";
      h += `<i class="${(r + c) % 2 ? "d" : "l"}">${img}</i>`;
    }
  return `${h}</div>`;
}

function xqBoard(dir, cell) {
  const W = cell * 9;
  const H = cell * 10;
  const x = (i) => cell / 2 + i * cell;
  let lines = "";
  for (let r = 0; r < 10; r++)
    lines += `<line x1="${x(0)}" y1="${x(r)}" x2="${x(8)}" y2="${x(r)}"/>`;
  for (let c = 0; c < 9; c++)
    lines +=
      c === 0 || c === 8
        ? `<line x1="${x(c)}" y1="${x(0)}" x2="${x(c)}" y2="${x(9)}"/>`
        : `<line x1="${x(c)}" y1="${x(0)}" x2="${x(c)}" y2="${x(4)}"/><line x1="${x(c)}" y1="${x(5)}" x2="${x(c)}" y2="${x(9)}"/>`;
  lines += `<line x1="${x(3)}" y1="${x(0)}" x2="${x(5)}" y2="${x(2)}"/><line x1="${x(5)}" y1="${x(0)}" x2="${x(3)}" y2="${x(2)}"/>`;
  lines += `<line x1="${x(3)}" y1="${x(7)}" x2="${x(5)}" y2="${x(9)}"/><line x1="${x(5)}" y1="${x(7)}" x2="${x(3)}" y2="${x(9)}"/>`;
  let pcs = "";
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 9; c++) {
      const ch = (XQ_START[r][c] ?? ".").replace(".", "");
      if (!ch) continue;
      const side = ch === ch.toUpperCase() ? "red" : "black";
      pcs += `<img style="left:${c * cell}px;top:${r * cell}px;width:${cell}px;height:${cell}px" src="${src(`${dir}/${side}_${XQ_FILE[ch.toLowerCase()]}.svg`)}">`;
    }
  return `<div class="xb" style="width:${W}px;height:${H}px"><svg width="${W}" height="${H}" stroke="#8a6a44" stroke-width="1.5">${lines}</svg>${pcs}</div>`;
}

/** The pieces in a grid: one row per side. */
function grid(files, cols, cell, cls) {
  return `<div class="grid" style="grid-template-columns:repeat(${cols},${cell}px)">${files
    .map(
      (f) =>
        `<i class="${cls}" style="width:${cell}px;height:${cell}px"><img src="${src(f)}"></i>`
    )
    .join("")}</div>`;
}

const CSS = `
body{margin:0;background:#fbf8f1;font:600 17px/1.3 system-ui,sans-serif;color:#2f2b3a;width:max-content}
.card{padding:28px 32px 22px;display:flex;flex-direction:column;gap:16px}
.row{display:flex;gap:32px;align-items:center}
.cb{display:inline-grid;grid-template-columns:repeat(8,var(--c));border:3px solid #6b4f36}
.cb i{display:block;width:var(--c);height:var(--c)} .cb img,.grid img{width:100%;height:100%;display:block}
.l{background:#f0d9b5}.d{background:#b58863}.p{background:#f2e3c6;border-radius:6px}
.grid{display:grid;gap:6px}
.xb{position:relative;background:#eed9a8;border:3px solid #8a6a44}
.xb svg{position:absolute;left:0;top:0}.xb img{position:absolute}
.cap{font-weight:600;color:#5b5566} .cap b{color:#2f2b3a}
`;
const CREDIT =
  "Forest Friends pieces by Paper Generals (papergenerals.com) · CC BY 4.0";

const pages = {
  "chess-forest": ["Chess · red and blue", "chess/forest", "chess"],
  "chess-forest-bw": ["Chess · ivory and ink", "chess/forest-bw", "chess"],
  "xiangqi-forest": ["Xiangqi · figures only", "xiangqi/forest", "xiangqi"],
  "xiangqi-forest-hanzi": [
    "Xiangqi · with the Chinese character",
    "xiangqi/forest-hanzi",
    "xiangqi",
  ],
};
function pageHtml(title, dir, game) {
  const files =
    game === "chess"
      ? ["w", "b"].flatMap((c) => CHESS.map((t) => `${dir}/${c}${t}.svg`))
      : ["red", "black"].flatMap((s) =>
          [...XQ, "covered"].map((t) => `${dir}/${s}_${t}.svg`)
        );
  const board = game === "chess" ? chessBoard(dir, 60) : xqBoard(dir, 52);
  const pieces =
    game === "chess" ? grid(files, 6, 76, "l") : grid(files, 8, 60, "p");
  return `<!doctype html><meta charset="utf-8"><style>${CSS}</style><div class="card"><div class="row">${board}${pieces}</div><div class="cap"><b>${title}</b> — ${CREDIT}</div></div>`;
}

/** 1200×630 overview (share picture) and 630×500 cover (OpenGameArt, itch.io). */
function overviewHtml() {
  return `<!doctype html><meta charset="utf-8"><style>${CSS}
.ov{width:1200px;height:630px;box-sizing:border-box;padding:20px 0 16px;display:flex;flex-direction:column;align-items:center;justify-content:space-between}
.t{font:700 30px/1.2 system-ui,sans-serif} .s{font:600 18px/1.2 system-ui,sans-serif;color:#5b5566}</style>
<div class="ov"><div class="t">Forest Friends · chess &amp; xiangqi pieces</div>
<div class="row">${chessBoard("chess/forest", 60)}${xqBoard("xiangqi/forest-hanzi", 49)}</div>
<div class="s">Free SVG · CC BY 4.0 · Paper Generals (papergenerals.com)</div></div>`;
}
function coverHtml() {
  const xq = ["red", "black"].flatMap((s) =>
    XQ.map((t) => `xiangqi/forest-hanzi/${s}_${t}.svg`)
  );
  const col = `<div class="grid" style="grid-template-columns:repeat(2,52px);grid-auto-flow:column;grid-template-rows:repeat(7,52px);gap:4px">${xq
    .map(
      (f) =>
        `<i class="p" style="width:52px;height:52px"><img src="${src(f)}"></i>`
    )
    .join("")}</div>`;
  return `<!doctype html><meta charset="utf-8"><style>${CSS}
.ov{width:630px;height:500px;box-sizing:border-box;padding:14px 0 12px;display:flex;flex-direction:column;align-items:center;justify-content:space-between}
.row{gap:18px} .t{font:700 22px/1.2 system-ui,sans-serif} .s{font:600 14px/1.2 system-ui,sans-serif;color:#5b5566}</style>
<div class="ov"><div class="t">Forest Friends · chess &amp; xiangqi pieces</div>
<div class="row">${chessBoard("chess/forest", 50)}${col}</div>
<div class="s">Free SVG · CC BY 4.0 · Paper Generals (papergenerals.com)</div></div>`;
}

const browser = await chromium.launch({ executablePath: CHROME });
const page = await browser.newPage({ deviceScaleFactor: 1 });
fs.rmSync(path.join(OUT, "previews"), { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "previews"), { recursive: true });
async function shoot(html, name, size) {
  await page.setContent(html);
  await page.waitForFunction(() =>
    [...document.images].every((i) => i.complete)
  );
  const broken = await page.evaluate(
    () => [...document.images].filter((i) => !i.naturalWidth).length
  );
  if (broken) problems.push(`${name}: ${broken} pictures do not render`);
  const file = path.join(OUT, `previews/${name}.png`);
  if (size) {
    await page.setViewportSize(size);
    await page.screenshot({ path: file, clip: { x: 0, y: 0, ...size } });
  } else {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.locator(".card").screenshot({ path: file });
  }
}
for (const [name, [title, dir, game]] of Object.entries(pages))
  await shoot(pageHtml(title, dir, game), name);
await shoot(overviewHtml(), "overview-1200x630", { width: 1200, height: 630 });
await shoot(coverHtml(), "cover-630x500", { width: 630, height: 500 });

// every SVG alone, as an <img> on a canvas: not blank
await page.setContent("<canvas id=c width=90 height=90></canvas>");
for (const rel of svgs) {
  const ink = await page.evaluate(async (data) => {
    const img = new Image();
    img.src = data;
    await img.decode();
    const c = document.getElementById("c");
    const g = c.getContext("2d");
    g.clearRect(0, 0, 90, 90);
    g.drawImage(img, 0, 0, 90, 90);
    const px = g.getImageData(0, 0, 90, 90).data;
    let n = 0;
    for (let i = 3; i < px.length; i += 4) if (px[i] > 0) n++;
    return n;
  }, src(rel));
  if (ink < 500) problems.push(`${rel}: blank (${ink} px)`);
}
await browser.close();

// ---------------------------------------------------------------- pieces.json
const sizes = {};
for (const f of piecesFiles(OUT))
  sizes[f] = fs.statSync(path.join(OUT, f)).size;
const json = {
  files: sizes,
  count: svgs.length,
  zip: piecesZip(OUT).length,
};
fs.writeFileSync(
  path.join(web, "src/components/features/pieces/pieces.json"),
  `${JSON.stringify(json, null, 2)}\n`
);
console.log(
  `${svgs.length} SVGs, zip ${(json.zip / 1024).toFixed(0)} KB, ${problems.length} problems`
);
for (const p of problems) console.log(`  ${p}`);
process.exit(problems.length ? 1 : 0);
