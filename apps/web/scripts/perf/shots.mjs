#!/usr/bin/env node
/**
 * Before / after screenshots of the key screens (docs/性能.md): the same
 * page from two servers, side by side in one image per case.
 *
 *   node scripts/perf/shots.mjs --a https://localhost:3039 --b https://localhost:3037 \
 *        [--out /tmp/p1/shots] [--only home,ai…]
 *
 * Pages: home, 人机 (both games), a room in play, the workshop (draw and
 * decorate), lessons, about — Chinese and English, desktop and phone.
 * Motion is reduced (fewer differences from the home demo's timing); 3D
 * boards still boil, so look for differences in style, not pixels.
 * Needs python3 with Pillow for the side-by-side images.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { arg, langPath, launch, PROFILES } from "./lib.mjs";
import { GUEST_A, liveRoom } from "./rooms.mjs";

const A = arg("a", "https://localhost:3039").replace(/\/$/, "");
const B = arg("b", "https://localhost:3037").replace(/\/$/, "");
const ORIGIN_A = arg("origin-a", "http://localhost:3038");
const ORIGIN_B = arg("origin-b", "http://localhost:3036");
const OUT = arg("out", "/tmp/p1/shots");
const ONLY = arg("only", "");
fs.mkdirSync(OUT, { recursive: true });

const xqMoves = [
  { from: [7, 2], to: [4, 2] },
  { from: [7, 7], to: [4, 7] },
  { from: [1, 0], to: [2, 2] },
  { from: [1, 9], to: [2, 7] },
];
const chessMoves = [
  { from: [4, 1], to: [4, 3] },
  { from: [4, 6], to: [4, 4] },
  { from: [6, 0], to: [5, 2] },
  { from: [1, 7], to: [2, 5] },
];
const save = (variant, moves) =>
  JSON.stringify({
    v: 1,
    id: `shot${variant}`,
    variant,
    level: "normal",
    sideChoice: "r",
    human: "r",
    timeControl: null,
    moves,
    clocks: null,
    turnStartedAt: Date.now(),
    ended: null,
    hintsUsed: 0,
    undosUsed: 0,
    savedAt: Date.now(),
  });

/** [name, path, lang, profile, extra] */
const CASES = [
  ["home-d-zh", "/", "zh", "desktop"],
  ["home-m-zh", "/", "zh", "mobile"],
  ["home-d-en", "/", "en", "desktop"],
  [
    "ai-xq-d-zh",
    "/ai?play=xiangqi",
    "zh",
    "desktop",
    { seed: { "pg-ai-game:xiangqi": save("xiangqi", xqMoves) } },
  ],
  [
    "ai-xq-m-zh",
    "/ai?play=xiangqi",
    "zh",
    "mobile",
    { seed: { "pg-ai-game:xiangqi": save("xiangqi", xqMoves) } },
  ],
  [
    "ai-chess-d-en",
    "/ai?play=chess",
    "en",
    "desktop",
    { seed: { "pg-ai-game:chess": save("chess", chessMoves) } },
  ],
  ["ai-setup-d-zh", "/ai", "zh", "desktop"],
  ["room-d-zh", "room", "zh", "desktop"],
  ["workshop-d-zh", "/workshop", "zh", "desktop"],
  [
    "workshop-decorate-d-zh",
    "/workshop",
    "zh",
    "desktop",
    { click: "decorate" },
  ],
  ["workshop-m-en", "/workshop", "en", "mobile"],
  ["learn-d-zh", "/learn", "zh", "desktop"],
  ["learn-horse-d-zh", "/learn/xiangqi?step=horse", "zh", "desktop"],
  ["learn-horse-m-zh", "/learn/xiangqi?step=horse", "zh", "mobile"],
  ["learn-castling-d-en", "/learn/chess?step=castling", "en", "desktop"],
  ["about-d-zh", "/about", "zh", "desktop"],
  ["about-m-en", "/about", "en", "mobile"],
];

async function shot(
  browser,
  base,
  origin,
  [name, p, lang, profile, extra = {}]
) {
  const pr = PROFILES[profile];
  const ctx = await browser.newContext({
    viewport: pr.viewport,
    deviceScaleFactor: pr.deviceScaleFactor,
    isMobile: pr.mobile,
    hasTouch: pr.mobile,
    locale: lang === "en" ? "en-US" : "zh-CN",
    reducedMotion: "reduce",
  });
  await ctx.addCookies([{ name: "INTLAYER_LOCALE", value: lang, url: base }]);
  const seed = {
    "pg-board-nudge-hint": "1",
    "pg-check-hint-seen": "1",
    ...(extra.seed ?? {}),
  };
  let room = null;
  if (p === "room") {
    room = await liveRoom("xiangqi", 4, origin);
    p = `/r/${room.code}`;
    seed["pg-guest-id"] = GUEST_A.id;
    seed["pg-guest-name"] = GUEST_A.name;
  }
  await ctx.addInitScript((s) => {
    for (const [k, v] of Object.entries(s))
      if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
  }, seed);
  const page = await ctx.newPage();
  // PATHS_A / PATHS_B=legacy: that build is from before English became the default
  const scheme = base === A ? process.env.PATHS_A : process.env.PATHS_B;
  await page.goto(`${base}${langPath(p, lang, scheme)}`, {
    waitUntil: "load",
    timeout: 90000,
  });
  await page
    .waitForLoadState("networkidle", { timeout: 30000 })
    .catch(() => {});
  if (extra.click === "decorate")
    await page
      .locator(
        "[data-mode=decorate], button:has-text('装饰'), button:has-text('Decorate')"
      )
      .first()
      .click()
      .catch(() => {});
  await page.waitForTimeout(5000);
  const file = path.join(OUT, `${name}-${base === A ? "a" : "b"}.jpg`);
  await page.screenshot({ path: file, type: "jpeg", quality: 80 });
  await ctx.close();
  room?.close();
  return file;
}

const browser = await launch();
for (const c of CASES) {
  if (ONLY && !ONLY.split(",").some((o) => c[0].startsWith(o))) continue;
  const fa = await shot(browser, A, ORIGIN_A, c);
  const fb = await shot(browser, B, ORIGIN_B, c);
  const out = path.join(OUT, `${c[0]}.jpg`);
  execFileSync("python3", [
    "-c",
    `import sys
from PIL import Image, ImageDraw
a, b = Image.open(sys.argv[1]), Image.open(sys.argv[2])
w, h = a.width + b.width + 12, max(a.height, b.height) + 34
im = Image.new("RGB", (w, h), "white")
im.paste(a, (0, 34)); im.paste(b, (a.width + 12, 34))
d = ImageDraw.Draw(im)
d.text((8, 8), "before: " + sys.argv[4], fill="black")
d.text((a.width + 20, 8), "after: " + sys.argv[4], fill="black")
im.save(sys.argv[3], quality=80)`,
    fa,
    fb,
    out,
    c[0],
  ]);
  console.log(out);
}
await browser.close();
