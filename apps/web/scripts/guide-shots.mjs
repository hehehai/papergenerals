/**
 * Screenshots on the guide pages (docs/内容页开发.md §9): the 「创建房间」
 * options as a new room starts out, for /for-parents
 * (public/images/guides/create-room-<en|zh>.webp, 400 CSS px wide, 2×).
 * Run again when the room options change.
 *
 *   pnpm --filter web dev
 *   node scripts/guide-shots.mjs [--base http://localhost:3020]
 *
 * Browser: playwright-core + Chromium (PLAYWRIGHT_CORE / CHROME, like
 * scripts/perf/lib.mjs).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHROME, chromium } from "./perf/lib.mjs";

const args = process.argv.slice(2);
const i = args.indexOf("--base");
const BASE = (i >= 0 ? args[i + 1] : "http://localhost:3020").replace(
  /\/$/,
  ""
);
const webDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(webDir, "public/images/guides");
fs.mkdirSync(outDir, { recursive: true });
/** The picture's size on the page (CSS px): for-parents-page.tsx ROOM_SHOT. */
const WIDTH = 400;
const HEIGHT = 560;

const browser = await chromium.launch({ executablePath: CHROME });
for (const locale of ["en", "zh"]) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 2,
    locale: locale === "zh" ? "zh-CN" : "en-US",
  });
  await page.goto(`${BASE}${locale === "zh" ? "/zh" : ""}/`, {
    waitUntil: "load",
    timeout: 120_000,
  });
  const button = page.getByRole("button", {
    name: locale === "zh" ? /创建房间/ : /New room/,
  });
  const panel = page.locator('[data-testid="create-room"]');
  // (a click before the page has hydrated does nothing: try again)
  for (let attempt = 0; ; attempt++) {
    await button.first().click({ timeout: 60_000 });
    try {
      await panel.waitFor({ timeout: 5_000 });
      break;
    } catch (error) {
      if (attempt > 10) throw error;
    }
  }
  await page.waitForTimeout(800);
  const box = await panel.boundingBox();
  const png = await page.screenshot({
    clip: {
      x: box.x - 8,
      y: box.y - 8,
      width: box.width + 16,
      height: box.height + 16,
    },
  });
  // fit into WIDTH × HEIGHT on paper-coloured ground, as WebP (2×)
  const webp = await page.evaluate(
    async ([b64, w, h]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = w * 2;
      c.height = h * 2;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#f6f1e4";
      ctx.fillRect(0, 0, c.width, c.height);
      const k = Math.min(c.width / img.width, c.height / img.height);
      ctx.drawImage(
        img,
        (c.width - img.width * k) / 2,
        (c.height - img.height * k) / 2,
        img.width * k,
        img.height * k
      );
      return c.toDataURL("image/webp", 0.82);
    },
    [png.toString("base64"), WIDTH, HEIGHT]
  );
  const file = path.join(outDir, `create-room-${locale}.webp`);
  fs.writeFileSync(file, Buffer.from(webp.split(",")[1], "base64"));
  console.log(
    `${path.basename(file)} ${(fs.statSync(file).size / 1024).toFixed(0)} KB (${Math.round(box.width)}×${Math.round(box.height)} panel)`
  );
  await page.close();
}
await browser.close();
