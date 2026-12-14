#!/usr/bin/env node
/** Cold production loads: BASE=http://localhost:3036 node scripts/perf/home-board.mjs */
import assert from "node:assert/strict";
import { BASE, launch, newContext } from "./lib.mjs";

process.env.SW = "block";
const three = /\/(?:board-scene|dispose-scene|three)[.-]/;
const sticker = "/images/shogi-stickers/";

async function check(browser, path, variant, kind, reason) {
  const ctx = await newContext(browser, "desktop");
  try {
    await ctx.addInitScript((seed) => {
      if (seed === "choice") localStorage.setItem("pg-board-quality", "2d");
      if (seed === "slow")
        localStorage.setItem(
          "pg-board-quality-auto",
          JSON.stringify({ tier: "2d", reason: seed, at: Date.now() })
        );
    }, reason);
    const page = await ctx.newPage();
    const paths = [];
    page.on("request", (r) => paths.push(new URL(r.url()).pathname));
    await page.goto(BASE + path);
    await page.waitForFunction(() => {
      const root = document.querySelector("[data-board-kind]");
      return (
        window.__pgHomeDemo &&
        window.__perf.draws &&
        root?.querySelector("canvas")?.width &&
        !root.querySelector(":scope > .grid.place-items-center")
      );
    });
    const result = await page.evaluate(() => {
      const { scene } = window.__pgHomeDemo;
      return [
        scene.kind,
        scene.variant,
        scene.stats().pieces,
        window.__pgQuality().reason,
      ];
    });
    assert.deepEqual(result.slice(0, 3), [
      kind,
      variant,
      variant === "shogi" ? 40 : 32,
    ]);
    if (reason) assert.equal(result[3], reason);
    assert.equal(
      paths.some((p) => three.test(p)),
      kind === "3d"
    );
    const art = kind === "3d" && variant === "shogi" ? [..."BGKLNPRS"] : [];
    assert.deepEqual(
      paths.filter((p) => p.startsWith(sticker)).sort(),
      art.map((t) => `${sticker}${t}.webp`)
    );
    console.log(path, ...result, "OK");
  } finally {
    await ctx.close();
  }
}

const gl = await launch();
try {
  await check(gl, "/ja", "shogi", "2d", "choice");
  await check(gl, "/ja", "shogi", "2d", "slow");
  await check(gl, "/ja", "shogi", "3d");
  await check(gl, "/", "chess", "3d");
  await check(gl, "/zh", "xiangqi", "3d");
} finally {
  await gl.close();
}
const flat = await launch(["--disable-webgl"]);
try {
  await check(flat, "/ja", "shogi", "2d", "no-webgl");
} finally {
  await flat.close();
}
