/**
 * Export the content pages' diagrams (docs/内容页开发.md): every figure of
 * src/content/figures.ts, drawn by the 2D board on the dev page
 * /dev/diagram, saved as public/images/content/<id>-<en|zh>.webp (xiangqi:
 * the board's numbers and words differ by language) or <id>.webp (chess:
 * the same board in both, drawn from the English page), and
 * src/content/diagrams.json (id → size and a hash of what was drawn, so a
 * test can tell when a picture is out of date).
 *
 *   pnpm --filter web dev                       # the dev server (port 3020)
 *   node scripts/content-diagrams.mjs           # all of them
 *   node scripts/content-diagrams.mjs --base http://localhost:3061 --only ma-hou-pao
 *
 * Browser: playwright-core + Chromium (PLAYWRIGHT_CORE / CHROME, like
 * scripts/perf/lib.mjs).
 */
import { createHash } from "node:crypto";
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
/** Pixels per CSS px of the saved pictures. */
const SCALE = Number(arg("--scale", "1.75"));
const QUALITY = Number(arg("--quality", "0.5"));

const webDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(webDir, "public/images/content");
const manifestPath = path.join(webDir, "src/content/diagrams.json");
fs.mkdirSync(outDir, { recursive: true });

const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
  : {};

const browser = await chromium.launch({ executablePath: CHROME });
let total = 0;
for (const locale of ["en", "zh"]) {
  const page = await browser.newPage({
    viewport: { width: 1400, height: 900 },
    deviceScaleFactor: SCALE,
  });
  const prefix = locale === "zh" ? "/zh" : "";
  const query = ONLY ? `?id=${encodeURIComponent(ONLY)}` : "";
  // The dev server may reload the page once while it optimizes
  // dependencies: try again then.
  let figures = null;
  for (let attempt = 0; attempt < 4 && !figures; attempt++) {
    try {
      await page.goto(`${BASE}${prefix}/dev/diagram${query}`, {
        waitUntil: "load",
        timeout: 120_000,
      });
      await page.waitForFunction(
        () => window.__pgDiagrams?.ids.length > 0,
        null,
        { timeout: 60_000 }
      );
      figures = await page.evaluate(() => window.__pgDiagrams.ids);
    } catch (error) {
      console.warn(`retrying (${error.message.split("\n")[0]})`);
    }
  }
  if (!figures) throw new Error("the diagram page did not load");
  console.log(`${locale}: ${figures.length} diagrams`);
  for (const id of figures) {
    // A board draws only while it is on screen.
    await page.evaluate(async (fid) => {
      document.querySelector(`[data-diagram="${fid}"]`)?.scrollIntoView();
      await window.__pgDiagrams.ready[fid];
    }, id);
    const { url, spec } = await page.evaluate(
      ([fid, q]) => ({
        url: window.__pgDiagrams.image(fid, "image/webp", q),
        spec: window.__pgDiagrams.spec(fid),
      }),
      [id, QUALITY]
    );
    if (!url?.startsWith("data:image/webp"))
      throw new Error(`${id}: no picture`);
    // Chess and Shogi boards are the same across languages: one picture.
    if (
      (spec.variant === "chess" || spec.variant === "shogi") &&
      locale === "zh"
    )
      continue;
    const buf = Buffer.from(url.split(",")[1], "base64");
    const name =
      spec.variant === "xiangqi" ? `${id}-${locale}.webp` : `${id}.webp`;
    const file = path.join(outDir, name);
    fs.writeFileSync(file, buf);
    total += buf.length;
    manifest[id] = {
      variant: spec.variant,
      width: spec.width,
      height: spec.height,
      hash: createHash("sha256").update(spec.key).digest("hex").slice(0, 16),
    };
    console.log(`${name} ${(buf.length / 1024).toFixed(1)} KB`);
  }
  await page.close();
}
await browser.close();
const sorted = Object.fromEntries(
  Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b))
);
fs.writeFileSync(manifestPath, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`done: ${(total / 1024).toFixed(0)} KB`);
