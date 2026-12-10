import { type Dictionary, insert, plural, t } from "intlayer";

const accountOverviewContent = {
  key: "account-overview-page",
  content: {
    meta: {
      title: t({ zh: "我的账户", en: "My account", ja: "マイアカウント" }),
    },
    eyebrow: t({ zh: "我的账户", en: "My account", ja: "マイアカウント" }),
    welcome: insert(
      t({
        zh: "欢迎回来，{{name}}",
        en: "Welcome back, {{name}}",
        ja: "おかえりなさい、{{name}}さん",
      })
    ),
    fallbackName: t({ zh: "棋友", en: "friend", ja: "プレイヤー" }),
    description: t({
      zh: "在这里管理你的个人资料和账号设置。",
      en: "Manage your profile and account settings here.",
      ja: "プロフィールやアカウント設定を管理できます。",
    }),
    admin: t({ zh: "管理后台", en: "Admin panel", ja: "管理画面" }),
    overview: t({ zh: "总览", en: "Overview", ja: "概要" }),
    joined: t({ zh: "注册时间", en: "Joined", ja: "登録日" }),
    email: t({ zh: "邮箱", en: "Email", ja: "メールアドレス" }),
    verified: t({ zh: "已验证 ✓", en: "Verified ✓", ja: "確認済み ✓" }),
    unverified: t({ zh: "未验证", en: "Not verified", ja: "未確認" }),
    plan: t({ zh: "会员方案", en: "Plan", ja: "プラン" }),
    account: t({ zh: "账号", en: "Account", ja: "アカウント" }),
    records: {
      title: t({ zh: "我的战绩", en: "My record", ja: "対局成績" }),
      line: insert(
        t({
          zh: "{{wins}} 胜 · {{losses}} 负 · {{draws}} 和",
          en: "{{wins}} W · {{losses}} L · {{draws}} D",
          ja: "{{wins}}勝・{{losses}}敗・{{draws}}分",
        })
      ),
      total: t({
        zh: plural({ one: "共 {{count}} 局", other: "共 {{count}} 局" }),
        en: plural({ one: "{{count}} game", other: "{{count}} games" }),
        ja: plural({ one: "全{{count}}局", other: "全{{count}}局" }),
      }),
      none: t({
        zh: "还没下过，去开一盘吧",
        en: "No games yet — go play one",
        ja: "まだ対局がありません。1局遊んでみましょう",
      }),
      loading: t({ zh: "读取中…", en: "Loading…", ja: "読み込み中…" }),
      recent: t({ zh: "最近几局", en: "Recent games", ja: "最近の対局" }),
      vs: insert(
        t({ zh: "对 {{name}}", en: "vs {{name}}", ja: "対 {{name}}" })
      ),
      win: t({ zh: "胜", en: "Won", ja: "勝" }),
      lose: t({ zh: "负", en: "Lost", ja: "敗" }),
      draw: t({ zh: "和", en: "Draw", ja: "分" }),
      plies: insert(
        t({ zh: "{{count}} 步", en: "{{count}} moves", ja: "{{count}}手" })
      ),
      /** 防刷胜率 (G1 phase 3): what the win rate is made of. */
      winRate: insert(
        t({
          zh: "胜率 {{rate}}",
          en: "Win rate {{rate}}",
          ja: "勝率 {{rate}}",
        })
      ),
      uncounted: insert(
        t({
          zh: "{{count}} 局不计入胜率",
          en: "{{count}} not counted",
          ja: "{{count}}局は勝率対象外",
        })
      ),
      guest: insert(
        t({
          zh: "和游客的对局（不计入胜率）：{{wins}} 胜 · {{losses}} 负 · {{draws}} 和",
          en: "Against guests (not counted): {{wins}} W · {{losses}} L · {{draws}} D",
          ja: "ゲストとの対局（勝率対象外）：{{wins}}勝・{{losses}}敗・{{draws}}分",
        })
      ),
      void: t({ zh: "作废", en: "Void", ja: "無効" }),
      notCounted: t({ zh: "不计胜", en: "not counted", ja: "勝率対象外" }),
      why: {
        void: t({ zh: "作废", en: "void", ja: "無効" }),
        guest: t({ zh: "对手是游客", en: "vs a guest", ja: "相手がゲスト" }),
        left: t({ zh: "对手离开", en: "opponent left", ja: "相手が離席" }),
        stalled: t({
          zh: "对手不走棋",
          en: "opponent stopped moving",
          ja: "相手の着手停止",
        }),
        short: t({ zh: "对局太短", en: "too short", ja: "対局が短すぎる" }),
        same_network: t({
          zh: "同一个网络",
          en: "same network",
          ja: "同じネットワーク",
        }),
        same_device: t({
          zh: "同一个浏览器",
          en: "same browser",
          ja: "同じブラウザ",
        }),
        pair_limit: t({
          zh: "同一对手 24 小时第 4 盘起",
          en: "4th+ game vs the same opponent in 24 h",
          ja: "同じ相手と24時間以内に4局目以降",
        }),
      },
      how: t({
        zh: "胜率只算计入的对局：对手离开、对局太短、同一网络或同一浏览器、和同一对手 24 小时内第 4 盘起赢的不计胜；输的照常计负。",
        en: "The win rate only counts fair games: wins when the opponent left, very short games, the same network or browser, or a 4th game against the same opponent in 24 hours don’t count; losses always do.",
        ja: "勝率は対象となる対局のみで計算されます。相手の離席、極端に短い対局、同じネットワーク・ブラウザ、同じ相手との24時間以内4局目以降の勝利は勝率に計上されません（敗戦は通常通り計上されます）。",
      }),
    },
    editProfile: t({
      zh: "编辑个人资料",
      en: "Edit profile",
      ja: "プロフィールを編集",
    }),
    editProfileHint: t({
      zh: "修改昵称、头像和个人资料。",
      en: "Change your nickname, avatar and profile.",
      ja: "ニックネーム・アバター・プロフィールを変更できます。",
    }),
  },
} satisfies Dictionary;

export default accountOverviewContent;
