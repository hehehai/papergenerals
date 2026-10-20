import { describe, expect, it } from "vite-plus/test";
import { isJunkPath } from "../junk-paths";

describe("junk paths (plain 404, no page rendering)", () => {
  it("scanners and missing built files", () => {
    for (const p of [
      "/.env",
      "/.git/HEAD",
      "/x/.DS_Store",
      "/root/.env",
      "/wp-login.php",
      "/wp-admin/",
      "/wp-content/plugins/x/readme.txt",
      "/cgi-bin/luci",
      "/captcha.php",
      "/config.json",
      "/AGENTS.md",
      "/favicon.ico",
      "/js/raif_ch.js",
      "/assets/use-localized-navigate-QxlkRuoN.js",
      "/assets/js/telegram_redirect.js",
      "/images/missing.png",
      "/backup.zip",
      "/config.php.env",
    ])
      expect(isJunkPath(p), p).toBe(true);
  });

  it("never a page, a localized page or a route with a dot", () => {
    for (const p of [
      "/",
      "/zh",
      "/learn/chess",
      "/zh/learn/xiangqi",
      "/r/ABCD",
      "/r/ABCD/",
      "/ai",
      "/faq",
      "/about",
      "/workshop",
      "/panel/users",
      "/no-such-page",
      "/llms.txt",
      "/llms-full.txt",
      "/sitemap.xml",
      "/robots.txt",
      "/.well-known/security.txt",
      "/signin",
      "/u/some.name",
    ])
      expect(isJunkPath(p), p).toBe(false);
  });
});
