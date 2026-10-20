// Renders og.html → og.png (1200×630). Usage: node docs/design/og/shot.mjs
// Needs playwright-core and a Chromium (see docs/性能.md for the paths used here).
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
const dir = fileURLToPath(new URL(".", import.meta.url));
const b = await chromium.launch({ executablePath: process.env.CHROME });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto(`file://${dir}og.html`);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(2500);
await p.locator("#og").screenshot({ path: `${dir}og.png` });
await b.close();
