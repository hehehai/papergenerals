#!/usr/bin/env node
/**
 * The press kit of /press (docs/SEO.md §15): logo files, share images,
 * screenshots and the zip, all in public/press/. Run again when the site
 * looks different (new home page, new board…) or the descriptions change.
 *
 *   NODE_ENV=production pnpm --filter web build
 *   cd apps/web && npx vite preview --port 3044
 *   node scripts/press-kit.mjs [--base http://localhost:3044] [--only logo,shots,zip]
 *
 * - logo/: the 兵 mark (public/favicon.svg) as SVG and transparent PNG
 *   (512, 1024), and the mark with the name (the site header's wordmark,
 *   English and Chinese) as transparent PNG.
 * - og-<en|zh>.jpg: the home page's share images (public/images/og/).
 * - screenshots/<name>.jpg: 8 on a computer (1280×800 CSS px at 2×) and 3
 *   on a phone (390×844 at 3×), JPEG 85 %; <name>.webp: 640 px wide
 *   previews for the page.
 * - about-en.txt / about-zh.txt: the descriptions (dictionary press-page,
 *   read from .intlayer — run `pnpm --filter web check-types` or a build
 *   after changing them), the facts, the maker and how to link.
 * - paper-generals-press-kit.zip: all of the above except the previews.
 *
 * Browser: playwright-core + Chromium with SwiftShader WebGL (the
 * PLAYWRIGHT_CORE / CHROME variables of scripts/perf/lib.mjs). Pictures are
 * encoded by the browser (canvas → JPEG / WebP): no image tools needed.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { launch } from "./perf/lib.mjs";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const BASE = arg("--base", "http://localhost:3044").replace(/\/$/, "");
const ONLY = new Set(arg("--only", "logo,shots,zip").split(","));
const webDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(webDir, "public/press");
const ZIP_NAME = "paper-generals-press-kit.zip";

/** The screenshots: name, page, size, what to do before the picture. */
const DESKTOP = { width: 1280, height: 800, scale: 2 };
const PHONE = { width: 390, height: 844, scale: 3, mobile: true };
/** A chess middlegame to show on the 3D board (Italian game). */
const CHESS_FEN =
  "r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 5 6";
const SHOTS = [
  { name: "home-en", path: "/", size: DESKTOP, wait: 9000 },
  {
    name: "play-3d",
    path: `/ai?play=chess&fen=${encodeURIComponent(CHESS_FEN)}&side=r`,
    size: DESKTOP,
    wait: 14000,
  },
  {
    name: "play-2d",
    path: "/ai?play=xiangqi",
    size: DESKTOP,
    board: "2d",
    start: true,
    wait: 6000,
    // 炮二平五, then the computer answers.
    moves: [
      [
        [7, 2],
        [4, 2],
      ],
    ],
  },
  { name: "learn", path: "/learn/xiangqi", size: DESKTOP, wait: 14000 },
  {
    name: "puzzles",
    path: "/puzzles",
    size: DESKTOP,
    board: "2d",
    scrollTo: "#xiangqi",
    wait: 6000,
  },
  { name: "workshop", path: "/workshop", size: DESKTOP, wait: 14000 },
  { name: "printables", path: "/printables", size: DESKTOP, wait: 3000 },
  { name: "home-zh", path: "/zh", size: DESKTOP, wait: 9000 },
  { name: "m-home", path: "/", size: PHONE, wait: 9000 },
  {
    name: "m-play",
    path: "/ai?play=xiangqi",
    size: PHONE,
    start: true,
    wait: 14000,
    moves: [
      [
        [7, 2],
        [4, 2],
      ],
    ],
  },
  {
    name: "m-puzzles",
    path: "/puzzles",
    size: PHONE,
    board: "2d",
    scrollTo: "#chess",
    wait: 6000,
  },
];

fs.mkdirSync(path.join(OUT, "logo"), { recursive: true });
fs.mkdirSync(path.join(OUT, "screenshots"), { recursive: true });

const browser = await launch();
const log = (...a) => console.log(...a);

/** A page that turns test hooks on and (optionally) picks the 2D board. */
async function newPage({ width, height, scale, mobile = false }, opts = {}) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: scale,
    isMobile: mobile,
    hasTouch: mobile,
    locale: opts.zh ? "zh-CN" : "en-US",
  });
  await ctx.addInitScript((board) => {
    window.__PG_TEST__ = true;
    try {
      // one-time hints that would cover the picture
      localStorage.setItem("pg-board-nudge-hint", "1");
      localStorage.setItem("pg-check-hint-seen", "1");
      if (board) {
        localStorage.setItem("pg-board-quality", "2d");
        localStorage.setItem("pg-content-board", "2d");
      }
    } catch {}
  }, opts.board === "2d");
  const page = await ctx.newPage();
  page.on("pageerror", (e) => log("  pageerror", e.message));
  return { ctx, page };
}

/** Encode PNG bytes in the browser: JPEG (full size) or WebP (`width` wide). */
async function encode(page, png, type, quality, width) {
  const url = await page.evaluate(
    async ([b64, type, quality, width]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const w = width ?? img.naturalWidth;
      const h = Math.round((img.naturalHeight * w) / img.naturalWidth);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      g.imageSmoothingQuality = "high";
      g.drawImage(img, 0, 0, w, h);
      return c.toDataURL(type, quality);
    },
    [png.toString("base64"), type, quality, width]
  );
  return Buffer.from(url.split(",")[1], "base64");
}

// ------------------------------------------------------------------ logo
if (ONLY.has("logo")) {
  const svg = fs.readFileSync(path.join(webDir, "public/favicon.svg"), "utf8");
  fs.writeFileSync(path.join(OUT, "logo/paper-generals-logo.svg"), svg);
  const { ctx, page } = await newPage({ width: 600, height: 600, scale: 1 });
  for (const size of [512, 1024]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(
      `<html><body style="margin:0;background:transparent">${svg.replace(
        "<svg ",
        `<svg width="${size}" height="${size}" `
      )}</body></html>`
    );
    const png = await page.screenshot({ omitBackground: true });
    fs.writeFileSync(
      path.join(OUT, `logo/paper-generals-logo-${size}.png`),
      png
    );
    log(`logo ${size}: ${(png.length / 1024).toFixed(0)} KB`);
  }
  await ctx.close();

  // The mark with the name, as in the site header (its fonts and colors).
  for (const zh of [false, true]) {
    const { ctx: c2, page: p2 } = await newPage(
      { width: 1280, height: 800, scale: 8 },
      { zh }
    );
    await p2.goto(`${BASE}${zh ? "/zh/about" : "/about"}`, {
      waitUntil: "load",
    });
    await p2.evaluate(() => document.fonts.ready);
    await p2.waitForTimeout(1500);
    await p2.addStyleTag({
      content: `html, body { background: transparent !important; }
        .paper-vignette, .paper-grain { display: none !important; }
        body::before, body::after { display: none !important; }
        header, header * { background: transparent !important;
          box-shadow: none !important; backdrop-filter: none !important; }
        header::before, header::after { display: none !important; }`,
    });
    await p2.evaluate(() => document.body.classList.remove("paper-grid"));
    const mark = p2.locator("header a[href] svg").first();
    const box = await mark.evaluate((el) => {
      const a = el.closest("a");
      // the wordmark: the link's first child (logo + name)
      const span = a.querySelector("span") ?? a;
      span.style.padding = "6px 10px";
      span.style.display = "inline-flex";
      span.style.alignItems = "center";
      span.style.gap = "10px";
      return true;
    });
    if (!box) throw new Error("no wordmark");
    const el = p2.locator("header a[href]:has(svg)").first();
    const png = await el.screenshot({ omitBackground: true });
    const name = `paper-generals-wordmark-${zh ? "zh" : "en"}.png`;
    fs.writeFileSync(path.join(OUT, "logo", name), png);
    log(`${name}: ${(png.length / 1024).toFixed(0)} KB`);
    await c2.close();
  }

  for (const l of ["en", "zh"])
    fs.copyFileSync(
      path.join(webDir, `public/images/og/home-${l}.jpg`),
      path.join(OUT, `og-${l}.jpg`)
    );
}

// ------------------------------------------------------------------ shots
if (ONLY.has("shots")) {
  for (const shot of SHOTS) {
    const zh = shot.path.startsWith("/zh");
    const { ctx, page } = await newPage(shot.size, { zh, board: shot.board });
    log(`${shot.name}: ${shot.path}`);
    await page.goto(BASE + shot.path, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    if (shot.scrollTo) {
      await page.waitForTimeout(1000);
      await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        // (below the sticky site header)
        if (el)
          window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 84);
      }, shot.scrollTo);
    }
    if (shot.start) {
      // /ai?play=… opens the setup with the game picked: 「开局！」
      const go = page.getByRole("button", { name: /Let.s play|开局/ }).first();
      await go.waitFor({ timeout: 30000 });
      await go.click();
    }
    await page.waitForTimeout(shot.wait);
    for (const [from, to] of shot.moves ?? []) {
      await page.waitForFunction(() => window.__pg?.click, null, {
        timeout: 30000,
      });
      await page.evaluate(
        ([from, to]) => {
          window.__pg.click(from);
          window.__pg.click(to);
        },
        [from, to]
      );
      // the computer's answer
      await page
        .waitForFunction(
          () => (window.__pg.state().notation?.length ?? 0) >= 2,
          null,
          { timeout: 30000 }
        )
        .catch(() => log("  (no answer from the computer)"));
      await page.waitForTimeout(2500);
    }
    const png = await page.screenshot();
    const jpg = await encode(page, png, "image/jpeg", 0.85);
    const webp = await encode(page, png, "image/webp", 0.8, 640);
    fs.writeFileSync(path.join(OUT, `screenshots/${shot.name}.jpg`), jpg);
    fs.writeFileSync(path.join(OUT, `screenshots/${shot.name}.webp`), webp);
    log(
      `  jpg ${(jpg.length / 1024).toFixed(0)} KB, preview ${(webp.length / 1024).toFixed(0)} KB`
    );
    await ctx.close();
  }
}

await browser.close();

// ------------------------------------------------------------------ texts + zip
if (ONLY.has("zip")) {
  const dict = JSON.parse(
    fs.readFileSync(
      path.join(webDir, ".intlayer/dictionary/press-page.json"),
      "utf8"
    )
  );
  /** The dictionary in one language (t() nodes resolved). */
  const resolve = (node, l) =>
    Array.isArray(node)
      ? node.map((n) => resolve(n, l))
      : node && typeof node === "object"
        ? node.nodeType === "translation"
          ? resolve(node.translation[l], l)
          : node.nodeType === "insertion"
            ? resolve(node.insertion, l)
            : Object.fromEntries(
                Object.entries(node).map(([k, v]) => [k, resolve(v, l)])
              )
        : node;
  const pick = (l) => resolve(dict.content, l);
  const en = pick("en").texts;
  const zh = pick("zh").texts;
  const facts = (l) =>
    pick(l)
      .facts.map((f) => `${f.label}: ${f.value}`)
      .join("\n");
  const site = "https://papergenerals.com";
  const contact = {
    en: `Maker: hehehai\nEmail: york@papergenerals.com\nGitHub: https://github.com/hehehai\nX: https://x.com/York_981\nPress kit: ${site}/press`,
    zh: `作者：hehehai\n邮箱：york@papergenerals.com\nGitHub：https://github.com/hehehai\nX：https://x.com/York_981\n媒体素材：${site}/zh/press`,
  };
  const link = {
    en: `How to link to us\nLink text: Paper Generals\nURL: ${site}\nHTML: <a href="${site}">Paper Generals</a>`,
    zh: `怎么链接我们\n链接文字：纸上谈兵\n网址：${site}/zh\nHTML：<a href="${site}/zh">纸上谈兵</a>`,
  };
  fs.writeFileSync(
    path.join(OUT, "about-en.txt"),
    [
      "Paper Generals (纸上谈兵) — press kit",
      "",
      facts("en"),
      "",
      "About 50 words",
      en.en50,
      "",
      "About 150 words",
      en.en150,
      "",
      "About 300 words",
      en.en300,
      "",
      contact.en,
      "",
      link.en,
      "",
    ].join("\n")
  );
  fs.writeFileSync(
    path.join(OUT, "about-zh.txt"),
    [
      "纸上谈兵（Paper Generals）媒体素材",
      "",
      facts("zh"),
      "",
      "简介（短）",
      zh.zhShort,
      "",
      "简介（长）",
      zh.zhLong,
      "",
      contact.zh,
      "",
      link.zh,
      "",
    ].join("\n")
  );

  const files = [
    "about-en.txt",
    "about-zh.txt",
    "og-en.jpg",
    "og-zh.jpg",
    ...fs.readdirSync(path.join(OUT, "logo")).map((f) => `logo/${f}`),
    ...fs
      .readdirSync(path.join(OUT, "screenshots"))
      .filter((f) => f.endsWith(".jpg"))
      .map((f) => `screenshots/${f}`),
  ].sort();
  const zip = makeZip(
    files.map((f) => ({
      name: `paper-generals-press-kit/${f}`,
      data: fs.readFileSync(path.join(OUT, f)),
    }))
  );
  fs.writeFileSync(path.join(OUT, ZIP_NAME), zip);
  log(
    `${ZIP_NAME}: ${files.length} files, ${(zip.length / 1024).toFixed(0)} KB`
  );
  // The sizes the page shows (press-page.tsx).
  const sizes = Object.fromEntries(
    files.map((f) => [f, fs.statSync(path.join(OUT, f)).size])
  );
  fs.writeFileSync(
    path.join(webDir, "src/components/features/press/press-kit.json"),
    `${JSON.stringify({ zip: zip.length, files: sizes }, null, 2)}\n`
  );
}

/** A plain zip (deflate for text and SVG, stored for pictures). */
function makeZip(entries) {
  const local = [];
  const central = [];
  let offset = 0;
  // A fixed date (2026-01-01): the same files give the same zip.
  const time = 0;
  const date = ((2026 - 1980) << 9) | (1 << 5) | 1;
  for (const { name, data } of entries) {
    const deflate = /\.(txt|svg)$/.test(name);
    const body = deflate ? zlib.deflateRawSync(data, { level: 9 }) : data;
    const crc = zlib.crc32(data);
    const nameBuf = Buffer.from(name, "utf8");
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(20, 4);
    head.writeUInt16LE(0x0800, 6); // UTF-8 names
    head.writeUInt16LE(deflate ? 8 : 0, 8);
    head.writeUInt16LE(time, 10);
    head.writeUInt16LE(date, 12);
    head.writeUInt32LE(crc, 14);
    head.writeUInt32LE(body.length, 18);
    head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(nameBuf.length, 26);
    head.writeUInt16LE(0, 28);
    local.push(head, nameBuf, body);
    const dir = Buffer.alloc(46);
    dir.writeUInt32LE(0x02014b50, 0);
    dir.writeUInt16LE(20, 4);
    dir.writeUInt16LE(20, 6);
    dir.writeUInt16LE(0x0800, 8);
    dir.writeUInt16LE(deflate ? 8 : 0, 10);
    dir.writeUInt16LE(time, 12);
    dir.writeUInt16LE(date, 14);
    dir.writeUInt32LE(crc, 16);
    dir.writeUInt32LE(body.length, 20);
    dir.writeUInt32LE(data.length, 24);
    dir.writeUInt16LE(nameBuf.length, 28);
    dir.writeUInt32LE(offset, 42);
    central.push(dir, nameBuf);
    offset += 30 + nameBuf.length + body.length;
  }
  const dirBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(dirBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, dirBuf, end]);
}
