import { browserLocale, cookieLocale } from "@papergenerals/common/locale";
import { describe, expect, it } from "vite-plus/test";
import {
  routeLocale,
  withLocaleHeaders,
  withUnknownLessonStatus,
} from "../locale-routing";

const O = "https://papergenerals.com";
const ZH_BROWSER = "zh-CN,zh;q=0.9,en;q=0.8";
const EN_BROWSER = "en-US,en;q=0.9";

function req(
  path: string,
  headers: Record<string, string> = {},
  init: RequestInit = {}
) {
  return new Request(`${O}${path}`, { headers, ...init });
}

/** What the routing does with a request, in short. */
function outcome(r: Request) {
  const result = routeLocale(r);
  if (result.kind === "response") {
    const res = result.response;
    return {
      status: res.status,
      location: res.headers.get("location"),
      cookie: res.headers.get("set-cookie"),
      cache: res.headers.get("cache-control"),
    };
  }
  return {
    status: "next" as const,
    path:
      new URL(result.request.url).pathname + new URL(result.request.url).search,
    cookie: result.headers.get("set-cookie"),
    vary: result.headers.get("vary"),
  };
}

describe("routeLocale · no prefix (English is the default)", () => {
  it("serves English to a browser that doesn't ask for Chinese or Japanese", () => {
    for (const accept of [EN_BROWSER, "fr-FR,fr;q=0.9", "de", "*", ""]) {
      const o = outcome(req("/learn", { "accept-language": accept }));
      expect([accept, o]).toEqual([
        accept,
        {
          status: "next",
          path: "/learn",
          cookie: null,
          vary: "Cookie, Accept-Language",
        },
      ]);
    }
    // crawlers send no Accept-Language at all
    expect(outcome(req("/")).status).toBe("next");
  });

  it("sends a Chinese browser to /zh (302, query kept, not cached)", () => {
    expect(outcome(req("/", { "accept-language": ZH_BROWSER }))).toEqual({
      status: 302,
      location: "/zh",
      cookie: null,
      cache: "private, no-cache",
    });
    expect(
      outcome(req("/learn/xiangqi", { "accept-language": "zh-TW" })).location
    ).toBe("/zh/learn/xiangqi");
    expect(
      outcome(req("/r/7K3P?watch=1", { "accept-language": ZH_BROWSER }))
        .location
    ).toBe("/zh/r/7K3P?watch=1");
    expect(
      outcome(req("/ai?play=chess&x=%E4%B8%AD", { "accept-language": "zh" }))
        .location
    ).toBe("/zh/ai?play=chess&x=%E4%B8%AD");
    // Chinese wanted more than English, whatever comes first
    expect(
      outcome(req("/", { "accept-language": "fr,zh;q=0.8,en;q=0.5" })).location
    ).toBe("/zh");
    expect(
      outcome(req("/", { "accept-language": "en;q=0.5,zh-Hans;q=0.9" }))
        .location
    ).toBe("/zh");
  });

  it("sends a Japanese browser to /ja for supported paths, and avoids loops on untranslated articles", () => {
    // JA-supported page → 302 /ja/...
    expect(
      outcome(req("/", { "accept-language": "ja-JP,ja;q=0.9,en;q=0.8" }))
    ).toEqual({
      status: 302,
      location: "/ja",
      cookie: null,
      cache: "private, no-cache",
    });
    expect(
      outcome(req("/about", { "accept-language": "ja,zh;q=0.8,en;q=0.5" }))
        .location
    ).toBe("/ja/about");
    // Untranslated English article with ja browser or ja cookie → 200 (no redirect loop)
    expect(
      outcome(
        req("/players/paul-morphy", { "accept-language": "ja-JP,ja;q=0.9" })
      ).status
    ).toBe("next");
    expect(
      outcome(req("/players/paul-morphy", { cookie: "INTLAYER_LOCALE=ja" }))
        .status
    ).toBe("next");
    // Direct hit on /ja/<untranslated> → 302 back to English, cookie untouched
    expect(
      outcome(
        req("/ja/players/paul-morphy?ref=1", { cookie: "INTLAYER_LOCALE=ja" })
      )
    ).toEqual({
      status: 302,
      location: "/players/paul-morphy?ref=1",
      cookie: null,
      cache: "private, no-cache",
    });
    // Direct hit on /ja/about → 200 and sets cookie
    const about = outcome(req("/ja/about", { "accept-language": EN_BROWSER }));
    expect(about).toMatchObject({ status: "next", path: "/ja/about" });
    expect(about.cookie).toMatch(
      /^INTLAYER_LOCALE=ja; Path=\/; Max-Age=31536000; SameSite=Lax$/
    );
  });

  it("follows the cookie before the browser", () => {
    // picked English on a Chinese browser
    expect(
      outcome(
        req("/about", {
          "accept-language": ZH_BROWSER,
          cookie: "INTLAYER_LOCALE=en",
        })
      )
    ).toEqual({
      status: "next",
      path: "/about",
      cookie: null,
      vary: "Cookie, Accept-Language",
    });
    // picked Chinese on an English browser
    expect(
      outcome(
        req("/about?a=1", {
          "accept-language": EN_BROWSER,
          cookie: "theme=x; INTLAYER_LOCALE=zh",
        })
      )
    ).toMatchObject({ status: 302, location: "/zh/about?a=1" });
    // a cookie that isn't one of our languages is ignored
    expect(
      outcome(
        req("/", {
          "accept-language": ZH_BROWSER,
          cookie: "INTLAYER_LOCALE=fr",
        })
      ).location
    ).toBe("/zh");
    expect(outcome(req("/", { cookie: "INTLAYER_LOCALE=fr" })).status).toBe(
      "next"
    );
  });
});

describe("routeLocale · /zh", () => {
  it("serves Chinese as is and remembers it", () => {
    for (const path of ["/zh", "/zh/learn", "/zh/r/7K3P?watch=1"]) {
      const o = outcome(req(path, { "accept-language": EN_BROWSER }));
      expect(o).toMatchObject({ status: "next", path });
      expect(o.cookie).toMatch(
        /^INTLAYER_LOCALE=zh; Path=\/; Max-Age=31536000; SameSite=Lax$/
      );
    }
  });

  it("doesn't set the cookie again when it is already zh", () => {
    expect(
      outcome(req("/zh/about", { cookie: "INTLAYER_LOCALE=zh" }))
    ).toMatchObject({ status: "next", cookie: null });
  });

  it("/zhuyin is not a prefix (an English page / 404)", () => {
    expect(outcome(req("/zhuyin")).status).toBe("next");
    expect(outcome(req("/zhuyin")).cookie).toBeNull();
  });
});

describe("routeLocale · doubled slashes (no open redirect)", () => {
  it("answers a plain 404, never a redirect to another site", () => {
    for (const path of [
      "//evil.com/x/",
      "//evil.com/x",
      "//evil.com",
      "///evil.com",
      "/en//evil.com/x",
      "/en//evil.com/x/",
      "/en///evil.com",
      "/zh//evil.com/x",
      "/learn//chess",
      "/api//x",
    ])
      for (const headers of [
        { "accept-language": EN_BROWSER },
        { "accept-language": ZH_BROWSER },
        { cookie: "INTLAYER_LOCALE=zh" },
      ] as Record<string, string>[])
        expect([path, outcome(req(path, headers))]).toMatchObject([
          path,
          { status: 404, location: null, cookie: null },
        ]);
  });
});

describe("routeLocale · embeds (/embed/…)", () => {
  it("are served in their address's language: no redirect, no cookie", () => {
    for (const [path, headers] of [
      ["/embed/puzzle?variant=chess", { "accept-language": ZH_BROWSER }],
      ["/embed/puzzle", { cookie: "INTLAYER_LOCALE=zh" }],
      ["/zh/embed/puzzle?variant=xiangqi", { "accept-language": EN_BROWSER }],
      ["/zh/embed/puzzle", { cookie: "INTLAYER_LOCALE=en" }],
    ] as const) {
      expect(outcome(req(path, headers))).toEqual({
        status: "next",
        path,
        cookie: null,
        vary: null,
      });
    }
  });

  it("an old /en address still redirects, without a cookie", () => {
    expect(outcome(req("/en/embed/puzzle?variant=chess"))).toMatchObject({
      status: 301,
      location: "/embed/puzzle?variant=chess",
      cookie: null,
    });
  });
});

describe("routeLocale · old /en addresses", () => {
  it("301 to the same page without the prefix, remembering English", () => {
    expect(
      outcome(req("/en/learn", { "accept-language": ZH_BROWSER }))
    ).toEqual({
      status: 301,
      location: "/learn",
      cookie: "INTLAYER_LOCALE=en; Path=/; Max-Age=31536000; SameSite=Lax",
      cache: "private, no-cache",
    });
    expect(outcome(req("/en")).location).toBe("/");
    expect(outcome(req("/en/")).location).toBe("/");
    expect(outcome(req("/en?create=room")).location).toBe("/?create=room");
    expect(outcome(req("/en/r/7K3P?watch=1")).location).toBe("/r/7K3P?watch=1");
    expect(outcome(req("/en/learn/chess/?step=castling")).location).toBe(
      "/learn/chess?step=castling"
    );
    // also when the cookie said zh before (the English link wins)
    expect(
      outcome(req("/en/about", { cookie: "INTLAYER_LOCALE=zh" })).cookie
    ).toMatch(/^INTLAYER_LOCALE=en;/);
    // already English: no cookie to write
    expect(
      outcome(req("/en/about", { cookie: "INTLAYER_LOCALE=en" }))
    ).toMatchObject({ status: 301, location: "/about", cookie: null });
    // HEAD too (link checkers)
    expect(outcome(req("/en/faq", {}, { method: "HEAD" }))).toMatchObject({
      status: 301,
      location: "/faq",
    });
  });

  it("/english is not a prefix", () => {
    expect(outcome(req("/english")).status).toBe("next");
  });
});

describe("routeLocale · capitals (one address per page)", () => {
  it("301 a public page in capitals to lowercase, query kept", () => {
    expect(outcome(req("/Rules/Chess?x=1"))).toMatchObject({
      status: 301,
      location: "/rules/chess?x=1",
      cookie: null,
    });
    expect(outcome(req("/LEARN")).location).toBe("/learn");
    expect(outcome(req("/ZH/learn")).location).toBe("/zh/learn");
    expect(outcome(req("/zh/FAQ/")).location).toBe("/zh/faq");
    // (then /en → no prefix, as usual)
    expect(outcome(req("/EN/About")).location).toBe("/en/about");
  });

  it("leaves other paths in capitals to the router (room codes, 404s)", () => {
    for (const path of ["/r/7K3P", "/zh/r/7K3P", "/Nope", "/games/chess/Nope"])
      expect(outcome(req(path)).status).toBe("next");
    expect(outcome(req("/api/rooms/7K3P/ws")).status).toBe("next");
  });
});

describe("routeLocale · not localized", () => {
  const untouched = (r: Request) => {
    const result = routeLocale(r);
    expect(result.kind).toBe("next");
    if (result.kind !== "next") return;
    expect(result.request).toBe(r);
    expect([...result.headers.keys()]).toEqual([]);
  };
  const zh = { "accept-language": ZH_BROWSER };

  it("leaves /api, /panel, /media, internals and dev pages alone", () => {
    for (const path of [
      "/api/rpc/app.game.me",
      "/api/auth/get-session",
      "/api/rooms/7K3P/ws",
      "/panel",
      "/panel/users",
      "/media/tutorial/zh/a.mp3",
      "/media/custom/abc.png",
      "/_serverFn/abc",
      "/__tsr/x",
      "/dev-sw",
    ])
      untouched(req(path, zh));
  });

  it("leaves files alone", () => {
    for (const path of [
      "/sitemap.xml",
      "/robots.txt",
      "/llms.txt",
      "/llms-full.txt",
      "/sw.js",
      "/manifest.webmanifest",
      "/favicon.svg",
      "/assets/index-abc.js",
      "/images/og/home-en.jpg",
    ])
      untouched(req(path, zh));
  });

  it("leaves other methods and WebSockets alone", () => {
    untouched(req("/", zh, { method: "POST", body: "x" }));
    untouched(req("/en/about", zh, { method: "POST", body: "x" }));
    untouched(req("/r/7K3P", { ...zh, upgrade: "websocket" }));
    untouched(req("/en/r/7K3P", { ...zh, upgrade: "WebSocket" }));
  });
});

describe("withLocaleHeaders", () => {
  it("adds the cookie and merges Vary", async () => {
    const headers = new Headers({ vary: "Cookie, Accept-Language" });
    headers.append("set-cookie", "INTLAYER_LOCALE=zh; Path=/");
    const res = withLocaleHeaders(
      new Response("<html>", {
        headers: { vary: "Accept-Encoding", "content-type": "text/html" },
      }),
      headers
    );
    expect(res.headers.get("vary")).toBe(
      "Accept-Encoding, Cookie, Accept-Language"
    );
    expect(res.headers.get("set-cookie")).toBe("INTLAYER_LOCALE=zh; Path=/");
    expect(await res.text()).toBe("<html>");
  });

  it("returns the same response when there is nothing to add", () => {
    const res = new Response("x");
    expect(withLocaleHeaders(res, new Headers())).toBe(res);
  });
});

describe("browser language", () => {
  it("Chinese only when Chinese is wanted more than English", () => {
    expect(browserLocale(ZH_BROWSER)).toBe("zh");
    expect(browserLocale("zh")).toBe("zh");
    expect(browserLocale("zh-HK,en;q=0.9")).toBe("zh");
    expect(browserLocale("en-GB,zh-CN;q=0.9")).toBe("en");
    expect(browserLocale("de,zh;q=0.5")).toBe("zh");
    expect(browserLocale("zh;q=0,en")).toBe("en");
    expect(browserLocale("en;q=0.8,zh;q=0.8")).toBe("en");
    expect(browserLocale("zh;q=0.8,en;q=0.8")).toBe("zh");
    expect(browserLocale("de-DE,fr")).toBe("en");
    expect(browserLocale("")).toBe("en");
    expect(browserLocale(null)).toBe("en");
    expect(browserLocale("garbage;;;q=x")).toBe("en");
  });

  it("reads the language cookie", () => {
    expect(cookieLocale("INTLAYER_LOCALE=zh")).toBe("zh");
    expect(cookieLocale("a=1; INTLAYER_LOCALE=en; b=2")).toBe("en");
    expect(cookieLocale("XINTLAYER_LOCALE=zh")).toBeNull();
    expect(cookieLocale("INTLAYER_LOCALE=de")).toBeNull();
    expect(cookieLocale(null)).toBeNull();
  });
});

describe("routeLocale · trailing slash", () => {
  it("301 to the address without the slash (query kept)", () => {
    expect(outcome(req("/learn/"))).toEqual({
      status: 301,
      location: "/learn",
      cookie: null,
      cache: "private, no-cache",
    });
    expect(outcome(req("/learn/chess/?step=castling")).location).toBe(
      "/learn/chess?step=castling"
    );
    expect(outcome(req("/zh/")).location).toBe("/zh");
    expect(
      outcome(req("/zh/learn/", { cookie: "INTLAYER_LOCALE=zh" })).location
    ).toBe("/zh/learn");
  });

  it("the home page is not a trailing slash", () => {
    expect(outcome(req("/")).status).toBe("next");
  });
});

describe("withUnknownLessonStatus", () => {
  const ok = () => new Response("<html>x</html>", { status: 200 });

  it("answers 404 for a game without a lesson, in both languages", () => {
    for (const p of ["/learn/foo", "/zh/learn/foo", "/learn/%E0%A4%A"]) {
      const r = withUnknownLessonStatus(ok(), p);
      expect([p, r.status]).toEqual([p, 404]);
    }
  });

  it("leaves real lessons, the chooser and other pages alone", () => {
    for (const p of ["/learn/chess", "/zh/learn/xiangqi", "/learn", "/zh/ai"]) {
      expect([p, withUnknownLessonStatus(ok(), p).status]).toEqual([p, 200]);
    }
  });
});
