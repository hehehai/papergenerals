/**
 * Make the files of /printables (docs/内容页开发.md §9): every printable of
 * src/content/printables.ts, drawn by the dev page /dev/print, printed by
 * Chromium to public/printables/<id>-<a4|letter>.pdf, plus a preview picture
 * public/images/printables/<id>.webp (the pages listed in `preview`, side by
 * side) and src/content/printables.json (pages, bytes, preview size — the
 * page shows them, the SEO check and the tests read them).
 *
 *   pnpm --filter web dev                        # the dev server (port 3020)
 *   node scripts/printables.mjs                  # all of them
 *   node scripts/printables.mjs --base http://localhost:3061 --only coloring-chess
 *   node scripts/printables.mjs --check          # + the first page of each PDF
 *                                                #   as PNG (ghostscript) in
 *                                                #   node_modules/.cache/pg-print
 *
 * Browser: playwright-core + Chromium (PLAYWRIGHT_CORE / CHROME, like
 * scripts/perf/lib.mjs). Run it again after changing a sheet; commit the
 * PDFs, pictures and printables.json together.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHROME, chromium } from "./perf/lib.mjs";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const BASE = arg("--base", "http://localhost:3020").replace(/\/$/, "");
const ONLY = arg("--only", "");
const CHECK = args.includes("--check");
/** Width (CSS px) of the preview pictures; the files are 2 × as wide. */
const PREVIEW_W = 640;

const webDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const pdfDir = path.join(webDir, "public/printables");
const imgDir = path.join(webDir, "public/images/printables");
const manifestPath = path.join(webDir, "src/content/printables.json");
const checkDir = path.join(webDir, "node_modules/.cache/pg-print");
for (const d of [pdfDir, imgDir, ...(CHECK ? [checkDir] : [])])
  fs.mkdirSync(d, { recursive: true });

// The list (TypeScript, read by Node with its types stripped): ids, sheets,
// languages. Only plain data is used from it.
const source = fs.readFileSync(
  path.join(webDir, "src/content/printables.ts"),
  "utf8"
);
const PAPERS = ["a4", "letter"];
const PAPER_MM = { a4: [210, 297], letter: [215.9, 279.4] };
const ids = [...source.matchAll(/id: "([a-z-]+)"/g)].map((m) => m[1]);
// certificates are made per language from a template id
const all = [
  ...ids.filter((id) => !id.startsWith("certificate")),
  ...["xiangqi", "chess"].flatMap((g) =>
    ["zh", "en"].map((l) => `certificate-${g}-${l}`)
  ),
];
const todo = ONLY ? all.filter((id) => id === ONLY) : all;
if (!todo.length) throw new Error(`nothing to make (${ONLY})`);

const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
  : {};

// The whole Chinese fonts (scripts/fonts.mjs keeps them here): the sheets
// print with them, see print-sheets.tsx.
const fontCache = path.join(webDir, "node_modules/.cache/pg-fonts");
const FONT_FILES = {
  brush: "MaShanZheng-Regular.ttf",
  hand: "LongCang-Regular.ttf",
  cute: "ZCOOLKuaiLe-Regular.ttf",
};
for (const f of Object.values(FONT_FILES))
  if (!fs.existsSync(path.join(fontCache, f)))
    throw new Error(`${f} missing: run pnpm --filter web fonts first`);

const browser = await chromium.launch({ executablePath: CHROME });
const page = await browser.newPage({
  viewport: { width: 1400, height: 1000 },
});
await page.addInitScript(
  (files) => {
    window.__pgPrintFonts = files;
  },
  Object.fromEntries(
    Object.entries(FONT_FILES).map(([role, f]) => [
      role,
      `/@fs${path.join(fontCache, f)}`,
    ])
  )
);

/** Open the dev page and wait until the sheets are drawn. */
async function open(id, paper, preview) {
  const lang = id.endsWith("-en") ? "" : "/zh";
  const url = `${BASE}${lang}/dev/print?id=${id}&paper=${paper}${preview ? "&preview=1" : ""}`;
  for (let attempt = 0; ; attempt++) {
    try {
      await page.goto(url, { waitUntil: "load", timeout: 120_000 });
      await page.waitForFunction(() => window.__pgPrint?.ready === true, null, {
        timeout: 120_000,
      });
      break;
    } catch (error) {
      // the dev server may reload once while it optimizes dependencies
      if (attempt > 3) throw error;
      console.warn(`retrying ${id} (${error.message.split("\n")[0]})`);
    }
  }
  // Only the sheets: no page frame, no paper background. (Hide the rest,
  // don't remove it: styles injected into the body declare fonts too.)
  await page.evaluate(() => {
    const root = document.getElementById("pg-print");
    document.body.appendChild(root);
    for (const el of document.body.children)
      if (el !== root && !/^(STYLE|LINK|SCRIPT)$/.test(el.tagName))
        el.style.display = "none";
    document.body.className = "";
    document.body.style.cssText = "margin:0;background:#fff";
    document.documentElement.style.background = "#fff";
  });
  return page.evaluate(() => window.__pgPrint.pages);
}

const titleOf = (id) =>
  `${id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} · Paper Generals`;

for (const id of todo) {
  const landscape = id.startsWith("certificate");
  const entry = { pages: 0, bytes: {}, preview: null };
  for (const paper of PAPERS) {
    const pages = await open(id, paper, false);
    await page.evaluate((t) => (document.title = t), titleOf(id));
    let [w, h] = PAPER_MM[paper];
    if (landscape) [w, h] = [h, w];
    const file = path.join(pdfDir, `${id}-${paper}.pdf`);
    // On a page's first load, Chromium sometimes prints Chinese with a
    // system face (embedded as Type3) although the web fonts are loaded:
    // check, and load the page again (the faces are cached then).
    let pdf;
    for (let attempt = 0; attempt < 4; attempt++) {
      // (a second load has the faces in the cache from the start)
      if (attempt) await open(id, paper, false);
      await page.waitForTimeout(400);
      pdf = await page.pdf({
        width: `${w}mm`,
        height: `${h}mm`,
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
        printBackground: true,
        tagged: true,
      });
      if (!pdf.includes("/Subtype /Type3")) break;
      fs.mkdirSync(checkDir, { recursive: true });
      fs.writeFileSync(path.join(checkDir, `failed-${id}-${paper}.pdf`), pdf);
      console.warn(`${id}-${paper}: fallback fonts, loading the page again`);
    }
    if (pdf.includes("/Subtype /Type3"))
      throw new Error(`${id}-${paper}: a face is missing (Type3 fallback)`);
    fs.writeFileSync(file, pdf);
    entry.pages = pages;
    entry.bytes[paper] = pdf.length;
    console.log(
      `${id}-${paper}.pdf ${pages} p ${(pdf.length / 1024).toFixed(0)} KB`
    );
    if (CHECK)
      try {
        execFileSync("gs", [
          "-q",
          "-dSAFER",
          "-dBATCH",
          "-dNOPAUSE",
          "-sDEVICE=png16m",
          "-r60",
          "-dFirstPage=1",
          "-dLastPage=1",
          `-sOutputFile=${path.join(checkDir, `${id}-${paper}.png`)}`,
          file,
        ]);
      } catch (error) {
        console.warn(`gs: ${error.message}`);
      }
  }
  // The preview: the chosen pages side by side, PREVIEW_W wide (× 2) —
  // narrower for one or two pages.
  const shown = await open(id, "a4", true);
  const target =
    shown === 1
      ? id.includes("cheat-sheet")
        ? 560 // the cheat sheets' landing page shows a big preview
        : landscape
          ? 480
          : 300
      : shown === 2
        ? 500
        : PREVIEW_W;
  const size = await page.evaluate((target) => {
    const root = document.getElementById("pg-print");
    const natural = root.getBoundingClientRect();
    const zoom = (2 * target) / natural.width;
    root.style.zoom = String(zoom);
    const r = root.getBoundingClientRect();
    return { width: Math.round(r.width), height: Math.round(r.height) };
  }, target);
  await page.setViewportSize({
    width: size.width + 20,
    height: size.height + 20,
  });
  const png = await page.locator("#pg-print").screenshot({ type: "png" });
  const webp = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    c.getContext("2d").drawImage(img, 0, 0);
    return c.toDataURL("image/webp", 0.8);
  }, png.toString("base64"));
  const buf = Buffer.from(webp.split(",")[1], "base64");
  fs.writeFileSync(path.join(imgDir, `${id}.webp`), buf);
  await page.setViewportSize({ width: 1400, height: 1000 });
  entry.preview = {
    width: Math.round(size.width / 2),
    height: Math.round(size.height / 2),
  };
  console.log(
    `${id}.webp ${entry.preview.width}×${entry.preview.height} ${(buf.length / 1024).toFixed(0)} KB`
  );
  manifest[id] = entry;
}
await browser.close();
const sorted = Object.fromEntries(
  Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b))
);
fs.writeFileSync(manifestPath, `${JSON.stringify(sorted, null, 2)}\n`);
console.log("done");
