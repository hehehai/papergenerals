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
      requestLocale(h({ "x-pg-locale": "zh", referer: "http://x/en/signup" }))
    ).toBe("zh");
  });

  it("falls back to the referer, then the cookie, then Accept-Language", () => {
    expect(
      requestLocale(h({ referer: "https://papergenerals.com/en/signup" }))
    ).toBe("en");
    expect(
      requestLocale(h({ referer: "https://papergenerals.com/signup" }))
    ).toBe("zh");
    expect(requestLocale(h({ cookie: "a=1; INTLAYER_LOCALE=en" }))).toBe("en");
    expect(requestLocale(h({ "accept-language": "en-US,en;q=0.9" }))).toBe(
      "en"
    );
    expect(
      requestLocale(h({ "accept-language": "zh-CN,zh;q=0.9,en;q=0.8" }))
    ).toBe("zh");
    expect(requestLocale(h({}))).toBe("zh");
  });

  it("accepts a Request, an endpoint context or nothing", () => {
    const req = new Request("https://x/api/auth/sign-up/email", {
      headers: { "x-pg-locale": "en" },
    });
    expect(requestLocale(req)).toBe("en");
    expect(requestLocale({ headers: req.headers })).toBe("en");
    expect(requestLocale(undefined)).toBe("zh");
  });

  it("puts links in the email's language", () => {
    expect(localizedPagePath("/reset-password", "en")).toBe(
      "/en/reset-password"
    );
    expect(localizedPagePath("/reset-password", "zh")).toBe("/reset-password");
  });
});
