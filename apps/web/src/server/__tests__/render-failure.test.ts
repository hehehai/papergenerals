import { describe, expect, it } from "vite-plus/test";
import { failedRenderAsError, isCrawler } from "../render-failure";

const GOOGLEBOT =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.8010.52 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";

const req = (ua: string) =>
  new Request("https://papergenerals.com/", { headers: { "user-agent": ua } });
const page = (body: string, status = 200) =>
  new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8" },
  });

describe("a component that threw during the server render", () => {
  it("knows crawlers from people", () => {
    for (const ua of [
      GOOGLEBOT,
      "Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)",
      "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
      "Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)",
    ])
      expect(isCrawler(req(ua))).toBe(true);
    expect(isCrawler(req(CHROME))).toBe(false);
  });

  it("answers a crawler 500 when a boundary failed", async () => {
    const res = await failedRenderAsError(
      req(GOOGLEBOT),
      page("<html><body><!--$!--><template></template>…</body></html>")
    );
    expect(res.status).toBe(500);
    expect(res.headers.get("content-type")).toContain("text/html");
  });

  it("leaves a good page, people and other statuses alone", async () => {
    const good = await failedRenderAsError(
      req(GOOGLEBOT),
      page("<html><body><!--$--><h1>Paper Generals</h1><!--/$--></body></html>")
    );
    expect(good.status).toBe(200);
    expect(await good.text()).toContain("<h1>Paper Generals</h1>");
    const person = page("<!--$!-->");
    expect(await failedRenderAsError(req(CHROME), person)).toBe(person);
    const missing = page("<!--$!-->", 404);
    expect(await failedRenderAsError(req(GOOGLEBOT), missing)).toBe(missing);
  });
});
