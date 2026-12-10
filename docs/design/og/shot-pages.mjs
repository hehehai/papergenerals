// Renders og-pages.html for every page and language into
// apps/web/public/images/og/<page>-<lang>.jpg (1200×630, JPEG 85).
// Usage: node docs/design/og/shot-pages.mjs   (pictures: capture-pages.mjs)
// Pages must match OG_IMAGES in apps/web/src/lib/seo.ts.
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { launch } from "../../../apps/web/scripts/perf/lib.mjs";

const dir = fileURLToPath(new URL(".", import.meta.url));
const out = fileURLToPath(
  new URL("../../../apps/web/public/images/og/", import.meta.url)
);
mkdirSync(out, { recursive: true });
const PAGES = ["home", "learn", "ai", "workshop", "room"];
const onlyLang = process.argv.includes("--lang")
  ? [process.argv[process.argv.indexOf("--lang") + 1]]
  : ["zh", "en", "ja"];
const b = await launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const page of PAGES)
  for (const lang of onlyLang) {
    await p.goto(`file://${dir}og-pages.html?page=${page}&lang=${lang}`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(1500);
    await p.locator("#og").screenshot({
      path: `${out}${page}-${lang}.jpg`,
      type: "jpeg",
      quality: 85,
    });
    console.log(`${page}-${lang}.jpg`);
  }
await b.close();
