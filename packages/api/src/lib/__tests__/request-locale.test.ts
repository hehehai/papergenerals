import { localizedPagePath, requestLocale } from "@papergenerals/auth/locale";
import { describe, expect, it } from "vite-plus/test";

/** Account emails go out in the language of the page that asked for them. */
describe("requestLocale (email language)", () => {
  const h = (init: Record<string, string>) => new Headers(init);

  it("prefers the page's x-pg-locale header", () => {
    expect(
      requestLocale(h({ "x-pg-locale": "en", "accept-language": "zh-CN" }))
    ).toBe("en");
    expect(
      requestLocale(h({ "x-pg-locale": "zh", referer: "http://x/signup" }))
    ).toBe("zh");
    // not a language: ignored
    expect(
      requestLocale(h({ "x-pg-locale": "fr", referer: "http://x/zh/signup" }))
    ).toBe("zh");
  });

  it("falls back to the referer, then the cookie, then Accept-Language", () => {
    expect(
      requestLocale(h({ referer: "https://papergenerals.com/zh/signup" }))
    ).toBe("zh");
    expect(requestLocale(h({ referer: "https://papergenerals.com/zh" }))).toBe(
      "zh"
    );
    // an old English address
    expect(
      requestLocale(h({ referer: "https://papergenerals.com/en/signup" }))
    ).toBe("en");
    // no prefix: English page, unless the cookie / browser says Chinese
    expect(
      requestLocale(h({ referer: "https://papergenerals.com/signup" }))
    ).toBe("en");
    expect(
      requestLocale(
        h({
          referer: "https://papergenerals.com/zhuyin",
          cookie: "INTLAYER_LOCALE=zh",
        })
      )
    ).toBe("zh");
    expect(requestLocale(h({ cookie: "a=1; INTLAYER_LOCALE=en" }))).toBe("en");
    expect(requestLocale(h({ cookie: "a=1; INTLAYER_LOCALE=zh; b=2" }))).toBe(
      "zh"
    );
    expect(requestLocale(h({ "accept-language": "en-US,en;q=0.9" }))).toBe(
      "en"
    );
    expect(
      requestLocale(h({ "accept-language": "zh-CN,zh;q=0.9,en;q=0.8" }))
    ).toBe("zh");
    expect(requestLocale(h({ "accept-language": "ja,fr;q=0.8" }))).toBe("ja");
    expect(requestLocale(h({ "accept-language": "de,fr;q=0.8" }))).toBe("en");
    expect(
      requestLocale(h({ referer: "https://papergenerals.com/ja/signup" }))
    ).toBe("ja");
  });

  it("is English when nothing says otherwise", () => {
    expect(requestLocale(h({}))).toBe("en");
    expect(requestLocale(h({ cookie: "INTLAYER_LOCALE=fr" }))).toBe("en");
    expect(requestLocale(h({ referer: "not a url" }))).toBe("en");
  });

  it("accepts a Request, an endpoint context or nothing", () => {
    const req = new Request("https://x/api/auth/sign-up/email", {
      headers: { "x-pg-locale": "zh" },
    });
    expect(requestLocale(req)).toBe("zh");
    expect(requestLocale({ headers: req.headers })).toBe("zh");
    expect(requestLocale({ headers: null })).toBe("en");
    expect(requestLocale(undefined)).toBe("en");
  });

  it("puts links in the email's language", () => {
    expect(localizedPagePath("/reset-password", "zh")).toBe(
      "/zh/reset-password"
    );
    expect(localizedPagePath("/reset-password", "ja")).toBe(
      "/ja/reset-password"
    );
    expect(localizedPagePath("/reset-password", "en")).toBe("/reset-password");
  });
});
