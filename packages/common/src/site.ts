export const site = {
  url: "https://papergenerals.com",
  name: "Paper Generals",
  nameZh: "纸上谈兵",
  siteName: "Paper Generals",
  description:
    "Chinese chess and chess, doodled on notebook paper — draw your own pieces and play friends with a link.",
  descriptionZh:
    "画在笔记本上的中国象棋和国际象棋——亲手画棋子，发个链接就能和朋友对弈。",
  tagline: [
    "Chinese chess and chess, doodled on notebook paper",
    "纸上谈兵，落子无悔",
  ],
  keywords: [
    "Paper Generals",
    "纸上谈兵",
    "xiangqi",
    "Chinese chess",
    "中国象棋",
    "象棋",
    "online xiangqi",
    "在线象棋",
    "chess",
    "国际象棋",
    "play with friends",
    "custom chess pieces",
    "hand-drawn",
    "手绘棋子",
  ],
  author: "Paper Generals",
  authorUrl: "https://papergenerals.com",
  // Placeholder until the public repository exists.
  githubUrl: "https://github.com/hehehai/papergenerals",
  ogImage: "https://papergenerals.com/images/og.jpg",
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
