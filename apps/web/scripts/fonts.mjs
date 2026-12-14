#!/usr/bin/env node
/**
 * 中文手写字体子集 (docs/性能.md §字体). The three Chinese faces (马善政 Ma Shan
 * Zheng, 龙藏体 Long Cang, 站酷快乐体 ZCOOL KuaiLe) are cut down to the
 * characters the site actually writes, in three files each:
 *
 *   <font>-glyphs.woff2  汉字 that English pages show too (piece names,
 *                        纸上谈兵, 中文, the board's 楚河 漢界 / file numbers);
 *                        English pages use it as "<Face> Glyphs"
 *   <font>-core.woff2    the rest of what the home page and the frame around
 *                        every page say (CORE_FIELDS) + ASCII
 *   <font>-site.woff2    every other character of the Chinese pages (all
 *                        dictionaries + code marked i18n-keep)
 *
 * src/assets/fonts/cjk-fonts.css declares them with exact unicode-ranges, so
 * an English page downloads only the tiny glyph files, the Chinese home page
 * glyphs + core, other Chinese pages the site files too (cached for the whole
 * site) — instead of a dozen fontsource slices of ~85 KB each for scattered
 * characters.
 *
 * Anything else (player names, chat) falls back to "<Face> Ext": the full
 * fontsource slices, renamed, in src/assets/fonts/cjk-fonts-ext.css, which
 * the page loads after start-up (src/lib/ext-fonts.ts).
 *
 *   pnpm --filter web fonts          # regenerate after changing text
 *   pnpm --filter web fonts:check    # report characters missing from the subsets
 *
 * Source fonts: the Google Fonts TTFs (OFL-1.1, same outlines and metrics as
 * the @fontsource packages), pinned by commit, cached in
 * node_modules/.cache/pg-fonts.
 */
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const web = fileURLToPath(new URL("../", import.meta.url));
const outDir = path.join(web, "src/assets/fonts");
const cacheDir = path.join(web, "node_modules/.cache/pg-fonts");
const check = process.argv.includes("--check");

const FONTS = [
  {
    family: "Ma Shan Zheng",
    file: "ma-shan-zheng",
    fontsource: "@fontsource/ma-shan-zheng",
    url: "https://raw.githubusercontent.com/google/fonts/406197b91ff39a93061c2c2eeaee67ddf2ae1f0d/ofl/mashanzheng/MaShanZheng-Regular.ttf",
    sha256: "6d2546bb189c732a8ca29af9e22457b152387d158aa459e4ac2ce1e51788b7fb",
  },
  {
    family: "Long Cang",
    file: "long-cang",
    fontsource: "@fontsource/long-cang",
    url: "https://raw.githubusercontent.com/google/fonts/20da2e7644bac5325abbc9f30848ae3162bfc974/ofl/longcang/LongCang-Regular.ttf",
    sha256: "e5bf2c3f24ef2327c6f136d8f73e2f9dfdf44896fdbeb35a9515f44777bb91bc",
  },
  {
    family: "ZCOOL KuaiLe",
    file: "zcool-kuaile",
    fontsource: "@fontsource/zcool-kuaile",
    url: "https://raw.githubusercontent.com/google/fonts/a606d6f3181c62b792c8c1463d309c6a8abb8a12/ofl/zcoolkuaile/ZCOOLKuaiLe-Regular.ttf",
    sha256: "812a6fc1fe54b6d73a419245c32dfeba8aa33104d5be90d1cf6af082007cb71d",
  },
];

const JA_FONTS = [
  {
    family: "Mochiy Pop One",
    file: "mochiy-pop-one",
    fontsource: "@fontsource/mochiy-pop-one",
    css: "index.css",
    url: "https://raw.githubusercontent.com/google/fonts/63082b6587710953689e74734d9af6ea1ca649b8/ofl/mochiypopone/MochiyPopOne-Regular.ttf",
    sha256: "9e009430e1316c271a5f34759c6b65fc343c4e806f193042528887e7235a92c6",
  },
  {
    family: "Klee One",
    file: "klee-one",
    fontsource: "@fontsource/klee-one",
    css: "600.css",
    url: "https://raw.githubusercontent.com/google/fonts/a881eac792f94326957e5796541b99ac9e434a52/ofl/kleeone/KleeOne-SemiBold.ttf",
    sha256: "b031ec426c23ca1143ef1f7d58bee7a79efe119ed654152f121c922202b303fd",
  },
  {
    family: "Zen Maru Gothic",
    file: "zen-maru-gothic",
    fontsource: "@fontsource/zen-maru-gothic",
    css: "500.css",
    url: "https://raw.githubusercontent.com/google/fonts/ef3b6f8df2d299a7a82c68cd8743c8f9c11e1c8f/ofl/zenmarugothic/ZenMaruGothic-Medium.ttf",
    sha256: "3cfdb98a13571ede17fcc769f5093a97c38b80a7b9b2ab754a26b4d822092b3b",
  },
];

/** Chinese characters and CJK / full-width punctuation. */
const CJK = /[⺀-⿿　-〿㐀-䶿一-鿿豈-﫿︰-﹏＀-￯]/gu;
/** Japanese characters (hiragana, katakana, kanji, CJK / full-width punctuation). */
const JA_CHARS = /[ぁ-ゟ゠-ヿ㐀-䶿一-鿿　-〿︰-﹏＀-￯ー・]/gu;
/** Punctuation typeset in the Chinese faces on Chinese pages. */
const EXTRA = "…—–“”‘’·•×÷°→←↑↓★☆○●◎✓✔✗✘♪";
const ASCII = Array.from({ length: 95 }, (_, i) =>
  String.fromCharCode(32 + i)
).join("");

// ---------------------------------------------------------------- the text

/**
 * Handwriting on the home page, including text that appears after hydration
 * (the random guest name and the PWA install link). Keep the three demo
 * boards' labels here, but not e.g. every game result or media upload dialog.
 * Every dictionary is still scanned for the site tier.
 */
const CORE_FIELDS = new Set([
  "home",
  "site-layout",
  "guest-names",
  "pwa.install.button",
  "pwa.install.buttonPhone",
  "pwa.install.hint",
  "board.paper",
  "board.paperChess",
  "board.paperShogi",
  "game-words.variant",
  // Room list query toasts: both the message and the retry button.
  "app-errors.http.INTERNAL_SERVER_ERROR",
  "app-errors.loadFailed",
  "app-errors.retry",
  "ui-common.close",
  "ui-common.loading",
  "ui-common.pageLoading",
]);

function dictionaries() {
  const dir = path.join(web, ".intlayer/dictionary");
  // Fresh dictionaries from the *.content.ts files (fast, cached by intlayer).
  execSync("npx intlayer build", { cwd: web, stdio: "ignore" });
  const zh = new Set();
  const en = new Set();
  const core = new Set();
  const ja = new Set();
  const jaCore = new Set();
  /** Characters of a dictionary node into strict per-language buckets. */
  const walk = (node, lang, field) => {
    const onHome = CORE_FIELDS.has(field);
    if (typeof node === "string") {
      if (lang === "ja") {
        for (const ch of node.match(JA_CHARS) ?? []) {
          ja.add(ch);
          if (onHome) jaCore.add(ch);
        }
      } else {
        for (const ch of node.match(CJK) ?? []) {
          if (lang === "zh" || lang === null) {
            zh.add(ch);
            if (onHome) core.add(ch);
          }
          if (lang === "en" || lang === null) en.add(ch);
        }
      }
    } else if (Array.isArray(node)) node.forEach((n) => walk(n, lang, field));
    else if (node && typeof node === "object") {
      if (node.nodeType === "translation" && node.translation) {
        for (const [l, v] of Object.entries(node.translation))
          walk(v, l, field);
      } else {
        for (const [key, v] of Object.entries(node)) {
          walk(v, lang, onHome ? field : `${field}.${key}`);
        }
      }
    }
  };
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const { content } = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    walk(content, null, path.basename(f, ".json"));
  }
  return { zh, en, core, ja, jaCore };
}

/** Chinese in code (outside comments): i18n-keep lines, piece names, notation. */
function codeChars() {
  const roots = [
    path.join(web, "src"),
    path.join(web, "../../packages/game/src"),
  ];
  const skip =
    /(\/routes\/\(admin\)|\/features\/panel|\/__tests__\/|\.test\.|\.content\.ts$|\/shared\/data-table)/;
  const out = new Set();
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(e.name) && !skip.test(p)) {
        const code = fs
          .readFileSync(p, "utf8")
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .replace(/(^|[^:"'`\\])\/\/.*$/gm, (m, pre) =>
            /i18n-keep/.test(m) ? m : pre
          );
        for (const ch of code.match(CJK) ?? []) out.add(ch);
      }
    }
  };
  roots.forEach(walk);
  return out;
}

// Xiangqi files and (in reverse) shogi ranks; see game/art/boards.ts.
const CN_FILES = "九八七六五四三二一";

/** 汉字 that stay on English pages (check-i18n's ALLOWED + the board's words). */
const ENGLISH_PAGE_GLYPHS =
  "纸上谈兵中文帅仕相马车炮兵将士象卒楚河漢界汉" + CN_FILES; // i18n-keep: glyphs English pages draw

function charSets() {
  const { zh, en, core: coreText, ja, jaCore: jaCoreText } = dictionaries();
  const code = codeChars();
  // + the digits and "z" (zzz of sleeping pieces) the board writes in
  // 站酷快乐体, and the space (「楚 河」).
  const glyphs = new Set([...ENGLISH_PAGE_GLYPHS, ...en, ..."0123456789z "]);
  const core = new Set([...coreText, ...EXTRA, ...ASCII]);
  const site = new Set([...zh, ...code]);
  for (const ch of glyphs) {
    core.delete(ch);
    site.delete(ch);
  }
  for (const ch of core) site.delete(ch);
  // Japanese buckets: completely isolated from EN/ZH.
  const jaCore = new Set([
    ..."日本語先手後手兵", // Includes the page loader’s pawn.
    ...CN_FILES, // Shogi draws these in Klee One on the first canvas frame.
    ...jaCoreText,
    ...EXTRA,
    ...ASCII,
  ]);
  const jaSite = new Set(ja);
  for (const ch of jaCore) jaSite.delete(ch);
  const sort = (s) =>
    [...s].sort((a, b) => a.codePointAt(0) - b.codePointAt(0)).join("");
  return {
    glyphs: sort(glyphs),
    core: sort(core),
    site: sort(site),
    ja: {
      core: sort(jaCore),
      site: sort(jaSite),
    },
  };
}

// ---------------------------------------------------------------- output

function unicodeRange(chars) {
  const cps = [...new Set([...chars].map((c) => c.codePointAt(0)))].sort(
    (a, b) => a - b
  );
  const out = [];
  for (let i = 0; i < cps.length;) {
    let j = i;
    while (j + 1 < cps.length && cps[j + 1] === cps[j] + 1) j++;
    const hex = (n) => n.toString(16);
    out.push(i === j ? `U+${hex(cps[i])}` : `U+${hex(cps[i])}-${hex(cps[j])}`);
    i = j + 1;
  }
  return out.join(",");
}

async function sourceFont(font) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const file = path.join(cacheDir, path.basename(font.url));
  if (!fs.existsSync(file)) {
    console.log(`download ${font.url}`);
    const r = await fetch(font.url);
    if (!r.ok) throw new Error(`${font.url}: ${r.status}`);
    fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  }
  const buf = fs.readFileSync(file);
  const sha = createHash("sha256").update(buf).digest("hex");
  if (sha !== font.sha256)
    throw new Error(`${file}: sha256 ${sha} ≠ ${font.sha256}`);
  return buf;
}

/** Code points a TrueType font has glyphs for (its cmap, formats 4 and 12). */
function cmapOf(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const numTables = dv.getUint16(4);
  let cmap = -1;
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16;
    if (buf.toString("latin1", rec, rec + 4) === "cmap")
      cmap = dv.getUint32(rec + 8);
  }
  if (cmap < 0) throw new Error("no cmap");
  const out = new Set();
  const n = dv.getUint16(cmap + 2);
  for (let i = 0; i < n; i++) {
    const off = cmap + dv.getUint32(cmap + 4 + i * 8 + 4);
    const format = dv.getUint16(off);
    if (format === 4) {
      const segX2 = dv.getUint16(off + 6);
      const ends = off + 14;
      const starts = ends + segX2 + 2;
      const deltas = starts + segX2;
      const ranges = deltas + segX2;
      for (let s = 0; s < segX2 / 2; s++) {
        const end = dv.getUint16(ends + s * 2);
        const start = dv.getUint16(starts + s * 2);
        const delta = dv.getInt16(deltas + s * 2);
        const ro = dv.getUint16(ranges + s * 2);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          let g;
          if (ro === 0) g = (c + delta) & 0xffff;
          else {
            g = dv.getUint16(ranges + s * 2 + ro + (c - start) * 2);
            if (g) g = (g + delta) & 0xffff;
          }
          if (g) out.add(c);
        }
      }
    } else if (format === 12) {
      const groups = dv.getUint32(off + 12);
      for (let g = 0; g < groups; g++) {
        const start = dv.getUint32(off + 16 + g * 12);
        const end = dv.getUint32(off + 20 + g * 12);
        for (let c = start; c <= end; c++) out.add(c);
      }
    }
  }
  return out;
}

function faceCss(family, file, chars) {
  return `@font-face {
  font-family: "${family}";
  font-display: swap;
  src: url(${file}) format("woff2");
  unicode-range: ${unicodeRange(chars)};
}`;
}

/**
 * The fontsource faces renamed "<Face> Ext", woff2 only, for the characters
 * the subsets don't have: each slice's unicode-range keeps only what the
 * face can draw (`has`, fontsource's ranges list arrows and stars it lacks),
 * minus the subsets' characters and anything below U+2000 (Latin…) — so a
 * page never fetches an Ext file for text it already has a face for, nor
 * for the space Chrome probes when it picks a line's primary font while the
 * first face of the stack is still loading.
 */
function extCss(font, has, subset) {
  const dir = path.join(web, "node_modules", font.fontsource);
  const css = fs.readFileSync(path.join(dir, font.css ?? "index.css"), "utf8");
  const rel = path
    .relative(outDir, path.join(dir, "files"))
    .split(path.sep)
    .join("/");
  const faces = [];
  for (const m of css.matchAll(/@font-face \{[^}]*\}/g)) {
    const face = m[0];
    const file = /url\(\.\/files\/([^)]+\.woff2)\)/.exec(face)?.[1];
    const range = /unicode-range: ([^;]+);/.exec(face)?.[1];
    if (!file || !range) continue;
    let kept = "";
    for (const r of range.split(",")) {
      const [a, b = a] = r
        .trim()
        .replace(/^U\+/i, "")
        .split("-")
        .map((h) => parseInt(h, 16));
      for (let cp = Math.max(a, 0x2000); cp <= b; cp++)
        if (has.has(cp) && !subset.has(cp)) kept += String.fromCodePoint(cp);
    }
    if (!kept) continue;
    faces.push(faceCss(`${font.family} Ext`, `${rel}/${file}`, kept));
  }
  return faces;
}

const HEADER = `/* Generated by scripts/fonts.mjs — do not edit (pnpm --filter web fonts). */\n`;

/** Also flag characters that are present, but only in a slower tier. */
function checkCoverage(file, sets) {
  const old = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf8"))
    : {};
  const available = new Set();
  for (const [tier, chars] of Object.entries(sets)) {
    // Tiers are in load order: glyphs (Chinese faces only), core, site.
    for (const c of old[tier] ?? "") available.add(c);
    const missing = [...chars].filter((c) => !available.has(c));
    if (missing.length) {
      console.warn(
        `fonts: ${path.basename(file)} missing ${missing.length} character(s) at ${tier}: ${missing.join("")}` +
          `\n  These can trigger larger downloads. Run \`pnpm --filter web fonts\` to update.`
      );
    }
  }
  console.log(
    `fonts: ${path.basename(file)} contains ${available.size} characters`
  );
}

async function generate(fonts, sets, locale) {
  const ja = locale === "ja";
  const manifest = path.join(outDir, ja ? "ja-chars.json" : "chars.json");
  if (check) return checkCoverage(manifest, sets);

  const { default: subsetFont } = await import("subset-font");
  fs.mkdirSync(outDir, { recursive: true });
  const faces = [];
  const ext = [];
  const subset = new Set(
    [...Object.values(sets).join("")].map((c) => c.codePointAt(0))
  );
  for (const font of fonts) {
    const src = await sourceFont(font);
    const has = cmapOf(src);
    for (const [tier, chars] of Object.entries(sets)) {
      // Only what the face can draw: other characters fall through to the
      // next family of the stack without downloading this file.
      const text = [...chars].filter((c) => has.has(c.codePointAt(0))).join("");
      if (!text) continue;
      const out = await subsetFont(src, text, { targetFormat: "woff2" });
      const name = `${font.file}${ja ? "-ja" : ""}-${tier}.woff2`;
      fs.writeFileSync(path.join(outDir, name), out);
      console.log(
        `${name}: ${[...text].length} chars, ${(out.length / 1024).toFixed(0)} KB`
      );
      faces.push(faceCss(font.family, `./${name}`, text));
      // English pages put "<Face> Glyphs" behind their Latin fonts: the same
      // file, without exposing core or site via that family name.
      if (tier === "glyphs")
        faces.push(faceCss(`${font.family} Glyphs`, `./${name}`, text));
    }
    ext.push(extCss(font, has, subset));
  }
  const css = path.join(outDir, `${locale}-fonts`);
  fs.writeFileSync(`${css}.css`, HEADER + faces.join("\n") + "\n");
  // Nearby slices share most of their unicode-ranges across families. Keep
  // them within gzip's 32 KiB window, in runs for Brotli and in source order
  // within each family (overlapping ranges must keep their precedence).
  const slices = [HEADER];
  const run = 16;
  for (let i = 0; ext.some((family) => i < family.length); i += run) {
    for (const family of ext) slices.push(...family.slice(i, i + run));
  }
  fs.writeFileSync(`${css}-ext.css`, slices.join("\n"));
  fs.writeFileSync(manifest, JSON.stringify(sets, null, 1) + "\n");
}

const { ja, ...cjk } = charSets();
await generate(FONTS, cjk, "cjk");
await generate(JA_FONTS, ja, "ja");
