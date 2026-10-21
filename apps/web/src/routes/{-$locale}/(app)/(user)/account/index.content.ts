import { type Dictionary, insert, plural, t } from "intlayer";

const accountOverviewContent = {
  key: "account-overview-page",
  content: {
    meta: {
      title: t({ zh: "我的账户", en: "My account" }),
    },
    eyebrow: t({ zh: "我的账户", en: "My account" }),
    welcome: insert(
      t({ zh: "欢迎回来，{{name}}", en: "Welcome back, {{name}}" })
    ),
    fallbackName: t({ zh: "棋友", en: "friend" }),
    description: t({
      zh: "在这里管理你的个人资料和账号设置。",
      en: "Manage your profile and account settings here.",
    }),
    admin: t({ zh: "管理后台", en: "Admin panel" }),
    overview: t({ zh: "总览", en: "Overview" }),
    joined: t({ zh: "注册时间", en: "Joined" }),
    email: t({ zh: "邮箱", en: "Email" }),
    verified: t({ zh: "已验证 ✓", en: "Verified ✓" }),
    unverified: t({ zh: "未验证", en: "Not verified" }),
    plan: t({ zh: "会员方案", en: "Plan" }),
    account: t({ zh: "账号", en: "Account" }),
    records: {
      title: t({ zh: "我的战绩", en: "My record" }),
      line: insert(
        t({
          zh: "{{wins}} 胜 · {{losses}} 负 · {{draws}} 和",
          en: "{{wins}} W · {{losses}} L · {{draws}} D",
        })
      ),
      total: t({
        zh: plural({ one: "共 {{count}} 局", other: "共 {{count}} 局" }),
        en: plural({ one: "{{count}} game", other: "{{count}} games" }),
      }),
      none: t({ zh: "还没下过，去开一盘吧", en: "No games yet — go play one" }),
      loading: t({ zh: "读取中…", en: "Loading…" }),
      recent: t({ zh: "最近几局", en: "Recent games" }),
      vs: insert(t({ zh: "对 {{name}}", en: "vs {{name}}" })),
      win: t({ zh: "胜", en: "Won" }),
      lose: t({ zh: "负", en: "Lost" }),
      draw: t({ zh: "和", en: "Draw" }),
      plies: insert(t({ zh: "{{count}} 步", en: "{{count}} moves" })),
      /** 防刷胜率 (G1 phase 3): what the win rate is made of. */
      winRate: insert(t({ zh: "胜率 {{rate}}", en: "Win rate {{rate}}" })),
      uncounted: insert(
        t({
          zh: "{{count}} 局不计入胜率",
          en: "{{count}} not counted",
        })
      ),
      guest: insert(
        t({
          zh: "和游客的对局（不计入胜率）：{{wins}} 胜 · {{losses}} 负 · {{draws}} 和",
          en: "Against guests (not counted): {{wins}} W · {{losses}} L · {{draws}} D",
        })
      ),
      void: t({ zh: "作废", en: "Void" }),
      notCounted: t({ zh: "不计胜", en: "not counted" }),
      why: {
        void: t({ zh: "作废", en: "void" }),
        guest: t({ zh: "对手是游客", en: "vs a guest" }),
        left: t({ zh: "对手离开", en: "opponent left" }),
        stalled: t({ zh: "对手不走棋", en: "opponent stopped moving" }),
        short: t({ zh: "对局太短", en: "too short" }),
        same_network: t({ zh: "同一个网络", en: "same network" }),
        same_device: t({ zh: "同一个浏览器", en: "same browser" }),
        pair_limit: t({
          zh: "同一对手 24 小时第 4 盘起",
          en: "4th+ game vs the same opponent in 24 h",
        }),
      },
      how: t({
        zh: "胜率只算计入的对局：对手离开、对局太短、同一网络或同一浏览器、和同一对手 24 小时内第 4 盘起赢的不计胜；输的照常计负。",
        en: "The win rate only counts fair games: wins when the opponent left, very short games, the same network or browser, or a 4th game against the same opponent in 24 hours don’t count; losses always do.",
      }),
    },
    editProfile: t({ zh: "编辑个人资料", en: "Edit profile" }),
    editProfileHint: t({
      zh: "修改昵称、头像和个人资料。",
      en: "Change your nickname, avatar and profile.",
    }),
  },
} satisfies Dictionary;

export default accountOverviewContent;
