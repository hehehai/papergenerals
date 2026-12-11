export const site = {
  url: "https://papergenerals.com",
  name: "Paper Generals",
  nameZh: "纸上谈兵",
  nameJa: "紙の上の将軍",
  siteName: "Paper Generals",
  description:
    "Chess and xiangqi (Chinese chess) on notebook paper. Free in your browser: play the computer or a friend, learn step by step, draw your own pieces.",
  descriptionZh:
    "画在笔记本上的中国象棋和国际象棋，免费、打开浏览器就能玩：和电脑练、发个链接约朋友对弈、跟小老师一步一步学规则、亲手画棋子。",
  descriptionJa:
    "ノートに描いた手描き風の将棋・チェス・シャンチー（中国将棋）。ブラウザで無料：AI対戦、友達との対局、ルール学習、オリジナル駒づくりまで楽しめます。",
  /**
   * One sentence: what the site is (Organization / WebSite `description` in
   * the structured data). Brand name + "chess and xiangqi" together, so
   * search engines and AI assistants don't mix us up with other things
   * called Paper Generals.
   */
  summary:
    "Paper Generals is a free website for playing and learning chess and xiangqi (Chinese chess), made for kids and families.",
  summaryZh:
    "纸上谈兵（Paper Generals）是一个免费的下棋、学棋网站，可以下国际象棋和中国象棋，做给小朋友和家人。",
  summaryJa:
    "紙の上の将軍（Paper Generals / ペーパー・ジェネラルズ）は、子どもと家族向けに作られた無料の将棋・チェス・シャンチー対局・学習サイトです。",
  /**
   * `disambiguatingDescription` (structured data): a mobile game with the
   * same English name (Paper Generals: Drawn to War, Google Play and the App
   * Store, from October 2026). Neutral: we only say we are
   * not related (same words as the FAQ answer).
   */
  disambiguation:
    "A free website for playing and learning chess and xiangqi (Chinese chess). Not related to the mobile game Paper Generals: Drawn to War.",
  disambiguationZh:
    "免费的国际象棋和中国象棋网站，可以在网页上下棋、学棋。和手机游戏 Paper Generals: Drawn to War 没有关系。",
  disambiguationJa:
    "ブラウザで無料で将棋・チェス・シャンチーを遊んで学べるウェブサイトです。モバイルゲーム『Paper Generals: Drawn to War』とは無関係です。",
  /**
   * The site's own accounts elsewhere (Organization `sameAs`). The maker's
   * personal pages are `authorLinks` (they belong to the Person).
   */
  officialLinks: [{ name: "itch.io", url: "https://papergenerals.itch.io/" }],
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
  keywordsJa: [
    "紙の上の将軍",
    "Paper Generals",
    "将棋",
    "無料将棋",
    "チェス",
    "無料チェス",
    "シャンチー",
    "中国将棋",
    "子ども 将棋",
    "手描き 駒",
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
   * the Organization's founder). `url`: the about page's 「作者」 section,
   * where the content pages' byline links. Their pages are `authorLinks`.
   */
  maker: { name: "hehehai", url: "https://papergenerals.com/about#maker" },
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
