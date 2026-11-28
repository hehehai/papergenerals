import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
const b = await chromium.launch({
  executablePath:
    process.env.HOME +
    "/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome",
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});
for (const v of ["中国象棋", "国际象棋"]) {
  const ctx = await b.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    locale: "zh-CN",
  });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("pageerror", e.message));
  await p.goto("http://localhost:3020/ai", { waitUntil: "load" });
  await p.waitForSelector("[data-testid=variant-cards]", { timeout: 120000 });
  await p.waitForTimeout(1500);
  await p.locator("[data-testid=variant-cards]").getByText(v).first().click();
  await p
    .getByRole("button", { name: /开局/ })
    .first()
    .click();
  await p.waitForSelector("canvas", { timeout: 60000 });
  await p.waitForTimeout(15000);
  await p.evaluate(() => {
    const c = [...document.querySelectorAll("canvas")].sort(
      (a, b) => b.width * b.height - a.width * a.height
    )[0];
    let el = c;
    while (el && el !== document.body) {
      for (const s of el.parentElement.children)
        if (s !== el) s.style.visibility = "hidden";
      el = el.parentElement;
    }
    document.body.style.background = "#f6f0e2";
  });
  await p.waitForTimeout(3000);
  await p.screenshot({
    path: `/tmp/og/full-${v === "中国象棋" ? "xq" : "chess"}.png`,
  });
  await ctx.close();
}
await b.close();
