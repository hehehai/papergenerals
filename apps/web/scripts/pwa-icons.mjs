#!/usr/bin/env node
/**
 * App icons of the PWA (public/icons/): the 兵 paper disc of the logo
 * (public/favicon.svg) taped onto notebook paper.
 *
 *   node scripts/pwa-icons.mjs        → public/icons/*.png (committed)
 *
 * Drawn as SVG here and rasterized by Chromium (playwright-core; the same
 * PLAYWRIGHT_CORE / CHROME variables as scripts/perf/lib.mjs):
 *   icon-192 / icon-512            purpose "any": a rounded paper tile
 *   maskable-192 / maskable-512    purpose "maskable": full-bleed paper, the
 *                                  disc inside the 80 % safe circle
 *   apple-touch-icon (180)         full-bleed (iOS rounds the corners)
 *   shortcut-{ai,room,learn,workshop} (96) the manifest's shortcuts
 *
 * and public/favicon.ico (16, 32 and 48 px of favicon.svg itself, PNG
 * inside an ICO): for the browsers, readers and crawlers (Bing) that ask
 * for /favicon.ico whatever the page says.
 *
 *   node scripts/pwa-icons.mjs --favicon   → only public/favicon.ico
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHROME, chromium } from "./perf/lib.mjs";

const OUT = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../public/icons"
);

const PAPER = "#f4efe3";
const RULE = "rgba(110,140,190,0.22)";
const MARGIN = "rgba(225,110,110,0.45)";

/** The logo disc (favicon.svg, 120×120), centred at (cx, cy) with diameter d. */
function disc(cx, cy, d) {
  const s = d / 106; // the disc spans 106 of the 120 units
  return `<g transform="translate(${cx - 60.5 * s} ${cy - 60 * s}) scale(${s})">
    <path d="M62 11C91 10 116 34 115 63C114 93 92 117 62 117C32 118 9 94 10 64C10 35 33 12 62 11Z" fill="rgba(80,60,30,0.16)"/>
    <path d="M60 7C89 6 114 30 113 59C112 89 90 113 60 113C30 114 7 90 8 60C8 31 31 8 60 7Z" fill="#FBF3DF"/>
    <path d="M60 7C89 6 114 30 113 59C112 89 90 113 60 113C30 114 7 90 8 60C8 31 31 8 60 7Z" stroke="#2B3F8F" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M57 10C86 8 111 33 110 61C109 88 87 111 58 110" stroke="#2B3F8F" stroke-width="2" stroke-linecap="round" opacity=".45" fill="none"/>
    <path d="M61 19C84 18 102 37 102 60C103 83 84 102 60 101C37 102 18 84 19 60C18 37 37 20 61 19Z" stroke="#D9432B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <g stroke="#D9432B" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M71 30Q59 35 46 37"/><path d="M47 37L47.5 70"/><path d="M47.5 50.5L73 49.5"/><path d="M61.5 50.5L61 70"/><path d="M35 70.5Q60 68 85 70"/><path d="M52 78Q47.5 85.5 40 90"/><path d="M68 78Q74 84.5 80.5 89.5"/></g>
  </g>`;
}

/** Notebook paper: grid lines and the red margin, in a size×size box. */
function paper(size, { grid = size / 12, margin = true } = {}) {
  const lines = [];
  for (let x = grid / 2; x < size; x += grid)
    lines.push(
      `<path d="M${x} 0V${size}M0 ${x}H${size}" stroke="${RULE}" stroke-width="${size / 256}"/>`
    );
  return `<rect width="${size}" height="${size}" fill="${PAPER}"/>${lines.join("")}${
    margin
      ? `<path d="M${size * 0.14} 0V${size}" stroke="${MARGIN}" stroke-width="${size / 160}"/>`
      : ""
  }`;
}

/** A strip of masking tape, centred at (cx, cy). */
function tape(cx, cy, w, h, angle) {
  return `<g transform="translate(${cx} ${cy}) rotate(${angle})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="rgba(236,214,160,0.78)"/><path d="M${-w / 2} ${-h / 2}v${h}M${w / 2} ${-h / 2}v${h}" stroke="rgba(255,255,255,0.5)" stroke-width="${h / 8}" stroke-dasharray="${h / 6} ${h / 8}"/></g>`;
}

function mainIcon(size, { rounded }) {
  const r = rounded ? size * 0.22 : 0;
  const d = rounded ? size * 0.66 : size * 0.6;
  const body = `${paper(size)}${disc(size / 2, size * 0.52, d)}${tape(size / 2, size * 0.52 - d / 2 + size * 0.02, size * 0.3, size * 0.075, -4)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs><clipPath id="c"><rect width="${size}" height="${size}" rx="${r}"/></clipPath></defs>
    <g clip-path="url(#c)">${body}</g>
    ${rounded ? `<rect x="${size / 128}" y="${size / 128}" width="${size - size / 64}" height="${size - size / 64}" rx="${r}" fill="none" stroke="rgba(47,43,58,0.35)" stroke-width="${size / 128}"/>` : ""}
  </svg>`;
}

/** Shortcut icons: a pencil doodle on a paper tile (96 px). */
const DOODLES = {
  // the computer: a robot face
  ai: `<rect x="24" y="30" width="48" height="40" rx="10" fill="#e6eafb" stroke="#232b6e" stroke-width="4"/>
       <path d="M48 30V20" stroke="#232b6e" stroke-width="4" stroke-linecap="round"/><circle cx="48" cy="17" r="4.5" fill="#e0572e"/>
       <circle cx="38" cy="47" r="4.5" fill="#232b6e"/><circle cx="58" cy="47" r="4.5" fill="#232b6e"/>
       <path d="M38 59q10 6 20 0" stroke="#232b6e" stroke-width="3.6" stroke-linecap="round" fill="none"/>`,
  // a room: two players (paper pieces with faces) face to face
  room: `<circle cx="33" cy="46" r="16" fill="#fde6d4" stroke="#8f3a20" stroke-width="4"/>
         <circle cx="63" cy="50" r="16" fill="#e6eafb" stroke="#232b6e" stroke-width="4"/>
         <circle cx="31" cy="43" r="2.6" fill="#8f3a20"/><circle cx="39" cy="43" r="2.6" fill="#8f3a20"/>
         <path d="M30 51q5 4 10 0" stroke="#8f3a20" stroke-width="3" stroke-linecap="round" fill="none"/>
         <circle cx="57" cy="47" r="2.6" fill="#232b6e"/><circle cx="65" cy="47" r="2.6" fill="#232b6e"/>
         <path d="M56 55q5 4 10 0" stroke="#232b6e" stroke-width="3" stroke-linecap="round" fill="none"/>
         <path d="M20 77q28-8 56 0" stroke="#5a5560" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/>`,
  // learning: an open book
  learn: `<path d="M48 30C38 24 26 24 18 27v42c8-3 20-3 30 3 10-6 22-6 30-3V27c-8-3-20-3-30 3Z" fill="#e8f5dc" stroke="#3f6a2a" stroke-width="4" stroke-linejoin="round"/>
          <path d="M48 30v42" stroke="#3f6a2a" stroke-width="3.6"/>
          <path d="M25 38q8-2 15 1M25 47q8-2 15 1M56 39q8-3 15-1M56 48q8-3 15-1" stroke="#7fae5a" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  // the workshop: a pencil
  workshop: `<g transform="rotate(-40 48 48)"><rect x="20" y="40" width="48" height="16" rx="2" fill="#ffe27a" stroke="#5a4030" stroke-width="3.6"/>
             <path d="M68 40l14 8-14 8Z" fill="#e3b98a" stroke="#5a4030" stroke-width="3.6" stroke-linejoin="round"/><path d="M77 45.2l5 2.8-5 2.8Z" fill="#e0572e"/>
             <rect x="12" y="40" width="9" height="16" rx="2" fill="#f08ca0" stroke="#5a4030" stroke-width="3.6"/></g>`,
};

function shortcut(name) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <defs><clipPath id="c"><rect width="96" height="96" rx="22"/></clipPath></defs>
    <g clip-path="url(#c)">${paper(96, { grid: 12, margin: false })}</g>
    <rect x="1.5" y="1.5" width="93" height="93" rx="21" fill="none" stroke="rgba(47,43,58,0.35)" stroke-width="2"/>
    ${DOODLES[name]}
  </svg>`;
}

const ICONS = [
  ["icon-192.png", mainIcon(192, { rounded: true })],
  ["icon-512.png", mainIcon(512, { rounded: true })],
  ["maskable-192.png", mainIcon(192, { rounded: false })],
  ["maskable-512.png", mainIcon(512, { rounded: false })],
  ["apple-touch-icon.png", mainIcon(180, { rounded: false })],
  ...Object.keys(DOODLES).map((n) => [`shortcut-${n}.png`, shortcut(n)]),
];

/** An .ico holding PNG images (Vista+ format, read everywhere today). */
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2); // icon
  head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size % 256, at); // 0 = 256
    head.writeUInt8(size % 256, at + 1);
    head.writeUInt16LE(1, at + 4); // planes
    head.writeUInt16LE(32, at + 6); // bits per pixel
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.data)]);
}

const FAVICON_SIZES = [16, 32, 48];
const onlyFavicon = process.argv.includes("--favicon");

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME });
const page = await browser.newPage({ deviceScaleFactor: 1 });

const faviconSvg = fs.readFileSync(path.join(OUT, "../favicon.svg"), "utf8");
const favicons = [];
for (const size of FAVICON_SIZES) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${faviconSvg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body></html>`
  );
  favicons.push({
    size,
    data: await page.screenshot({
      omitBackground: true,
      clip: { x: 0, y: 0, width: size, height: size },
    }),
  });
}
fs.writeFileSync(path.join(OUT, "../favicon.ico"), ico(favicons));
console.log(`public/favicon.ico (${FAVICON_SIZES.join(", ")})`);

for (const [file, svg] of onlyFavicon ? [] : ICONS) {
  const size = Number(/width="(\d+)"/.exec(svg)[1]);
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${svg}</body></html>`
  );
  await page.screenshot({
    path: path.join(OUT, file),
    omitBackground: true,
    clip: { x: 0, y: 0, width: size, height: size },
  });
  console.log(`public/icons/${file} (${size}×${size})`);
}
await browser.close();
