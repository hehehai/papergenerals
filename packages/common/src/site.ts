export const site = {
  url: "https://papergenerals.com",
  name: "Paper Generals",
  nameZh: "纸上谈兵",
  siteName: "Paper Generals",
  description:
    "Chess and xiangqi (Chinese chess) on notebook paper. Free in your browser: play the computer or a friend, learn step by step, draw your own pieces.",
  descriptionZh:
    "画在笔记本上的中国象棋和国际象棋，免费、打开浏览器就能玩：和电脑练、发个链接约朋友对弈、跟小老师一步一步学规则、亲手画棋子。",
  tagline: [
    "Chess and Chinese chess, doodled on notebook paper",
    "纸上谈兵，落子无悔",
  ],
  /** `<meta name="keywords">` (Baidu / Bing read it; Google ignores it). */
  keywordsZh: [
    "纸上谈兵",
    "中国象棋",
    "象棋",
    "国际象棋",
    "在线象棋",
    "象棋人机对战",
    "象棋入门",
    "少儿象棋",
    "手绘棋子",
  ],
  keywordsEn: [
    "Paper Generals",
    "chess",
    "play chess online",
    "learn chess",
    "chess for kids",
    "hand-drawn chess pieces",
    "xiangqi",
    "Chinese chess",
  ],
  author: "Paper Generals",
  authorUrl: "https://papergenerals.com",
  /**
   * The author's pages: 「作者 / Made by」 in the footer and on the about
   * page, the Organization's `sameAs` (structured data) and /llms.txt. (The
   * source repository is private: don't link it.)
   */
  authorLinks: [
    { name: "X", handle: "@York_981", url: "https://x.com/York_981" },
    { name: "GitHub", handle: "hehehai", url: "https://github.com/hehehai" },
  ],
  /**
   * The person who makes the site (the `Person` of the structured data,
   * the Organization's founder; the about page's 「谁做的」). Their pages
   * are `authorLinks`.
   */
  maker: { name: "hehehai", url: "https://github.com/hehehai" },
  /**
   * The public contact address (privacy, terms, FAQ, parents' guide,
   * printables, about, footer, structured data, /llms.txt). Written out in
   * full as a `mailto:` link: no obfuscation.
   */
  email: "york@papergenerals.com",
  icons: [{ rel: "icon", url: "/favicon.svg", type: "image/svg+xml" }],
  /**
   * Paid plans (会员 / 订阅 / 价格) are hidden while this is false: no price
   * or upgrade links anywhere on the user site, no 订阅 tab under 我的账户,
   * `/prices` and `/account/subscription` answer with the site 404, and the
   * checkout / customer-portal endpoints (oRPC billing procedures and the
   * Better Auth Polar `/checkout`, `/customer/*` routes) refuse politely.
   * The code, the database columns, the Polar webhook and the admin panel
   * (/panel) are untouched.
   *
   * To turn paid plans back on: set this to `true`, and configure Polar —
   * `POLAR_ACCESS_TOKEN`, `POLAR_WEBHOOK_SECRET` and the four
   * `POLAR_PRODUCT_*_ID` secrets in `.env` / `.env.production`, plus
   * `POLAR_ENVIRONMENT` in `apps/web/wrangler.toml` (see docs/部署指南.md).
   */
  billingEnabled: false as boolean,
};
