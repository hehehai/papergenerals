// Cuts the pictures of the account emails out of assets.html into
// apps/web/public/images/email/*.png (2× unless data-scale says otherwise).
//
//   CHROME=<chromium path> node docs/design/email/make-assets.mjs
//
// Needs playwright-core (see docs/性能.md for the paths used here) and
// network access for the Google Fonts of the wordmark.
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const dir = fileURLToPath(new URL(".", import.meta.url));
const out = fileURLToPath(
  new URL("../../../apps/web/public/images/email/", import.meta.url)
);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROME });
for (const scale of [1, 2]) {
  const page = await browser.newPage({ deviceScaleFactor: scale });
  await page.goto(`file://${dir}assets.html`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  for (const el of await page.locator("[data-asset]").all()) {
    const name = await el.getAttribute("data-asset");
    const want = Number((await el.getAttribute("data-scale")) ?? 2);
    if (want !== scale) continue;
    await el.screenshot({ path: `${out}${name}.png`, omitBackground: true });
    console.log(`${name}.png @${scale}x`);
  }
  await page.close();
}
await browser.close();
