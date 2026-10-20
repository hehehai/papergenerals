// Pictures for the per-page share cards (og-pages.html), taken from the game
// itself on a running build (production preview or dev server):
//   BASE=http://localhost:3044 node docs/design/og/capture-pages.mjs
// Writes into docs/design/og/: learn-xq.jpg / learn-chess.jpg (lesson board),
// teacher-a.png / teacher-b.png (豆豆 / 米粒), robot.png (the computer),
// workshop.jpg / workshop-en.jpg (drawing + 3D preview). Uses the browser setup of the
// performance scripts (apps/web/scripts/perf/lib.mjs: PLAYWRIGHT_CORE, CHROME).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { launch } from "../../../apps/web/scripts/perf/lib.mjs";

const dir = fileURLToPath(new URL(".", import.meta.url));
const BASE = (process.env.BASE || "http://localhost:3044").replace(/\/$/, "");
const b = await launch();

async function page(
  path,
  { lang = "zh", width = 1440, height = 900, scale = 2 } = {}
) {
  const ctx = await b.newContext({
    viewport: { width, height },
    deviceScaleFactor: scale,
    locale: lang === "en" ? "en-US" : "zh-CN",
  });
  const p = await ctx.newPage();
  await p.goto(BASE + path, { waitUntil: "load" });
  return { ctx, p };
}

/** The data-URL picture inside an avatar, saved as a PNG. */
async function saveAvatar(p, selector, file) {
  const src = await p.locator(`${selector} img`).first().getAttribute("src");
  fs.writeFileSync(`${dir}${file}`, Buffer.from(src.split(",")[1], "base64"));
  console.log(file);
}

// lesson boards (中国象棋 for the Chinese card, chess for the English one)
for (const [path, file, lang] of [
  ["/learn/xiangqi", "learn-xq.jpg", "zh"],
  ["/en/learn/chess", "learn-chess.jpg", "en"],
]) {
  const { ctx, p } = await page(path, { lang });
  await p.waitForSelector('[data-testid="lesson-board"] canvas');
  await p.waitForTimeout(9000);
  const box = await p.locator('[data-testid="lesson-board"]').boundingBox();
  await p.screenshot({
    path: `${dir}${file}`,
    type: "jpeg",
    quality: 92,
    clip: {
      x: box.x + 20,
      y: box.y + 40,
      width: box.width - 40,
      height: box.height - 40,
    },
  });
  console.log(file);
  await ctx.close();
}

// the two teachers, the computer
{
  const { ctx, p } = await page("/learn", { scale: 4 });
  await p.waitForTimeout(1500);
  await saveAvatar(p, '[role="img"][aria-label*="豆豆"]', "teacher-a.png");
  await saveAvatar(p, '[role="img"][aria-label*="米粒"]', "teacher-b.png");
  await ctx.close();
}
{
  const { ctx, p } = await page("/ai", { scale: 4 });
  await p.waitForSelector('[data-testid="ai-setup"]');
  await p.waitForTimeout(1500);
  await saveAvatar(p, '[role="img"][aria-label*="电脑"]', "robot.png");
  await ctx.close();
}

// workshop: the sample sketch and its 3D preview, in each language
for (const [path, file, lang, sample] of [
  ["/workshop", "workshop.jpg", "zh", "用示例线稿"],
  ["/en/workshop", "workshop-en.jpg", "en", "Use the sample"],
]) {
  const { ctx, p } = await page(path, { lang });
  await p.getByRole("button", { name: sample }).click();
  await p.waitForTimeout(6000);
  await p.screenshot({
    path: `${dir}${file}`,
    type: "jpeg",
    quality: 92,
    clip: { x: 150, y: 186, width: 1240, height: 604 },
  });
  console.log(file);
  await ctx.close();
}
await b.close();
