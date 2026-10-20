#!/usr/bin/env node
/**
 * The emote sprite sheet (贴图表情, src/game/emotes/): the drawings are
 * code (src/game/emotes/*.ts); the site only loads the finished WebP sheet.
 * Run against the dev server after changing a drawing and commit the result:
 *
 *   pnpm --filter web emotes [--base http://localhost:3020] [--overview]
 *
 *   src/game/emotes/emotes-{0,1,2}.webp    one sheet per flipbook frame (6 × 5
 *                                          cells of 128 px each)
 *   docs/screenshots/stickers/overview.jpg with --overview: all 30 with
 *                                          their Chinese / English names
 *
 * Browser: playwright-core + Chromium (PLAYWRIGHT_CORE / CHROME, see
 * scripts/perf/lib.mjs). The page /dev/stickers draws the sheet
 * (`window.__emoteSheet()`) with the same code as its previews.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHROME, chromium } from "./perf/lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : def;
};
const base = arg("base", "http://localhost:3020").replace(/\/$/, "");
const sheetFile = (f) => path.join(here, `../src/game/emotes/emotes-${f}.webp`);
const OVERVIEW = path.join(
  here,
  "../../../docs/screenshots/stickers/overview.jpg"
);

const browser = await chromium.launch({ executablePath: CHROME });
try {
  const page = await browser.newPage({
    viewport: { width: 1100, height: 1400 },
  });
  page.on("pageerror", (e) => console.error("page error:", e.message));
  await page.goto(`${base}/dev/stickers`, {
    waitUntil: "load",
    timeout: 120_000,
  });
  await page.waitForFunction(
    () => typeof window.__emoteSheet === "function",
    null,
    {
      timeout: 60_000,
    }
  );
  for (const f of [0, 1, 2]) {
    const url = await page.evaluate((f) => window.__emoteSheet(f, 0.8), f);
    const buf = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
    fs.writeFileSync(sheetFile(f), buf);
    console.log(
      `${path.relative(process.cwd(), sheetFile(f))}  ${(buf.length / 1024).toFixed(1)} KB`
    );
  }

  if (process.argv.includes("--overview")) {
    const shot = await browser.newPage({
      viewport: { width: 1100, height: 2600 },
      deviceScaleFactor: 2,
    });
    await shot.goto(`${base}/zh/dev/stickers?sheet=1`, { waitUntil: "load" });
    const grid = shot.locator('[data-testid="emote-overview"]');
    await shot.waitForSelector(
      '[data-testid="emote-overview"] canvas[data-emote="sleepy"]'
    );
    await shot.waitForTimeout(1500);
    fs.mkdirSync(path.dirname(OVERVIEW), { recursive: true });
    await grid.screenshot({ path: OVERVIEW, type: "jpeg", quality: 82 });
    console.log(path.relative(process.cwd(), OVERVIEW));
  }
} finally {
  await browser.close();
}
