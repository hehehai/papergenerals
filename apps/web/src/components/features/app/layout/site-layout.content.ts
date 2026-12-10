import { type Dictionary, insert, t } from "intlayer";

/**
 * Header, nav (desktop + phone sheet), user menu and footer: one dictionary,
 * they always render together.
 */
const siteLayoutContent = {
  key: "site-layout",
  content: {
    siteName: t({ zh: "纸上谈兵", en: "Paper Generals", ja: "Paper Generals" }),
    description: t({
      zh: "画在笔记本上的中国象棋和国际象棋——亲手画棋子，发个链接就能和朋友对弈。",
      en: "Chinese chess and chess, doodled on notebook paper — draw your own pieces and play friends with a link.",
      ja: "ノートに描いた手描き風のチェスとシャンチー（中国将棋）。駒を自分で描いて、リンクひとつで友達と対局できます。",
    }),
    nav: {
      play: t({ zh: "对局", en: "Play", ja: "対局" }),
      ai: t({ zh: "人机对战", en: "vs Computer", ja: "AI対戦" }),
      learn: t({ zh: "学下棋", en: "Learn", ja: "学ぶ" }),
      workshop: t({ zh: "棋子工坊", en: "Workshop", ja: "駒アトリエ" }),
      about: t({ zh: "关于", en: "About", ja: "サイトについて" }),
      pricing: t({ zh: "会员与价格", en: "Plans & pricing", ja: "料金プラン" }),
      account: t({ zh: "我的账户", en: "My account", ja: "アカウント" }),
      feedback: t({ zh: "意见反馈", en: "Feedback", ja: "ご意見" }),
    },
    signIn: t({ zh: "登录", en: "Log in", ja: "ログイン" }),
    signUp: t({ zh: "免费注册", en: "Sign up", ja: "無料登録" }),
    mainNav: t({
      zh: "主导航",
      en: "Main navigation",
      ja: "メインナビゲーション",
    }),
    mobile: {
      open: t({ zh: "打开导航", en: "Open menu", ja: "メニューを開く" }),
      nav: t({ zh: "移动端导航", en: "Menu", ja: "メニュー" }),
      start: t({ zh: "开始", en: "Let’s play", ja: "あそぶ" }),
      mine: t({ zh: "我的", en: "Me", ja: "マイページ" }),
      language: t({ zh: "语言", en: "Language", ja: "言語" }),
    },
    userMenu: {
      label: insert(
        t({
          zh: "{{name}} 的账户菜单",
          en: "Account menu for {{name}}",
          ja: "{{name}} のアカウントメニュー",
        })
      ),
      admin: t({ zh: "管理后台", en: "Admin panel", ja: "管理パネル" }),
      account: t({ zh: "我的账户", en: "My account", ja: "マイアカウント" }),
      profile: t({ zh: "个人资料", en: "Profile", ja: "プロフィール" }),
      avatar: t({ zh: "换头像", en: "Change avatar", ja: "アバター変更" }),
      subscription: t({ zh: "订阅", en: "Subscription", ja: "プラン" }),
      settings: t({ zh: "设置", en: "Settings", ja: "設定" }),
      feedback: t({ zh: "意见反馈", en: "Feedback", ja: "ご意見・ご要望" }),
      signOut: t({ zh: "退出登录", en: "Log out", ja: "ログアウト" }),
    },
    footer: {
      start: t({ zh: "开始", en: "Start", ja: "はじめる" }),
      about: t({ zh: "关于", en: "About", ja: "ご案内" }),
      aboutSite: t({
        zh: "关于纸上谈兵",
        en: "About Paper Generals",
        ja: "Paper Generals について",
      }),
      faq: t({ zh: "常见问题", en: "FAQ", ja: "よくある質問" }),
      learn: t({ zh: "学下棋", en: "Learn", ja: "学ぶ" }),
      rulesXiangqi: t({
        zh: "中国象棋规则",
        en: "Xiangqi rules",
        ja: "シャンチーのルール",
      }),
      rulesChess: t({
        zh: "国际象棋规则",
        en: "Chess rules",
        ja: "チェスのルール",
      }),
      rulesShogi: t({
        zh: "日本将棋规则",
        en: "Shogi rules",
        ja: "将棋のルール",
      }),
      shogiVsChess: t({
        zh: "将棋 vs 国际象棋",
        en: "Shogi vs chess",
        ja: "将棋とチェスの違い",
      }),
      checkmates: t({
        zh: "象棋基本杀法",
        en: "Xiangqi checkmates",
        ja: "シャンチーの詰み筋",
      }),
      chessCheckmates: t({
        zh: "国际象棋杀法",
        en: "Chess checkmates",
        ja: "チェスのチェックメイト",
      }),
      chessTactics: t({
        zh: "国际象棋战术",
        en: "Chess tactics",
        ja: "チェスの戦術",
      }),
      puzzles: t({
        zh: "每日一题",
        en: "Daily puzzles",
        ja: "今日の詰み問題",
      }),
      vs: t({
        zh: "象棋和国际象棋的区别",
        en: "Xiangqi vs chess",
        ja: "シャンチーとチェスの違い",
      }),
      games: t({ zh: "名局", en: "Famous games", ja: "名局選" }),
      historyChess: t({
        zh: "国际象棋的历史",
        en: "History of chess",
        ja: "チェスの歴史",
      }),
      historyXiangqi: t({
        zh: "象棋的历史",
        en: "History of xiangqi",
        ja: "シャンチーの歴史",
      }),
      families: t({
        zh: "家长与老师",
        en: "Parents & teachers",
        ja: "保護者・先生の方へ",
      }),
      kids: t({
        zh: "少儿象棋入门",
        en: "Xiangqi for kids",
        ja: "子ども向けシャンチー入門",
      }),
      chessKids: t({
        zh: "少儿国际象棋入门",
        en: "Chess for kids",
        ja: "子ども向けチェス入門",
      }),
      parents: t({
        zh: "家长指南与安全",
        en: "Parents' guide & safety",
        ja: "保護者ガイドと安全性",
      }),
      benefits: t({
        zh: "下棋对孩子的好处",
        en: "Benefits of chess",
        ja: "チェスが子どもに良い理由",
      }),
      printables: t({
        zh: "免费打印资料",
        en: "Free printables",
        ja: "無料プリント教材",
      }),
      lunarNewYear: t({
        zh: "春节和孩子下象棋",
        en: "Lunar New Year activities",
        ja: "春節の親子ボード遊び",
      }),
      privacy: t({ zh: "隐私政策", en: "Privacy", ja: "プライバシーポリシー" }),
      terms: t({ zh: "服务条款", en: "Terms", ja: "利用規約" }),
      press: t({ zh: "媒体素材", en: "Press kit", ja: "プレスキット" }),
      pieces: t({ zh: "免费棋子素材", en: "Free piece set", ja: "無料駒素材" }),
      madeBy: t({ zh: "作者", en: "Made by", ja: "制作" }),
      motto: t({
        zh: "落子无悔，纸上谈兵。",
        en: "No take-backs — it’s all on paper.",
        ja: "ノートの上で、楽しく真剣勝負。",
      }),
    },
  },
} satisfies Dictionary;

export default siteLayoutContent;
