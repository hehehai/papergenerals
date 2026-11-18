import { type Dictionary, insert, t } from "intlayer";

/**
 * Header, nav (desktop + phone sheet), user menu and footer: one dictionary,
 * they always render together.
 */
const siteLayoutContent = {
  key: "site-layout",
  content: {
    siteName: t({ zh: "纸上谈兵", en: "Paper Generals" }),
    description: t({
      zh: "画在笔记本上的中国象棋和国际象棋——亲手画棋子，发个链接就能和朋友对弈。",
      en: "Chinese chess and chess, doodled on notebook paper — draw your own pieces and play friends with a link.",
    }),
    nav: {
      play: t({ zh: "对局", en: "Play" }),
      ai: t({ zh: "人机对战", en: "vs Computer" }),
      learn: t({ zh: "学下棋", en: "Learn" }),
      workshop: t({ zh: "棋子工坊", en: "Workshop" }),
      about: t({ zh: "关于", en: "About" }),
      pricing: t({ zh: "会员与价格", en: "Plans & pricing" }),
      account: t({ zh: "我的账户", en: "My account" }),
      feedback: t({ zh: "意见反馈", en: "Feedback" }),
    },
    signIn: t({ zh: "登录", en: "Log in" }),
    signUp: t({ zh: "免费注册", en: "Sign up" }),
    mainNav: t({ zh: "主导航", en: "Main navigation" }),
    mobile: {
      open: t({ zh: "打开导航", en: "Open menu" }),
      nav: t({ zh: "移动端导航", en: "Menu" }),
      start: t({ zh: "开始", en: "Let’s play" }),
      mine: t({ zh: "我的", en: "Me" }),
      language: t({ zh: "语言", en: "Language" }),
    },
    userMenu: {
      label: insert(
        t({ zh: "{{name}} 的账户菜单", en: "Account menu for {{name}}" })
      ),
      admin: t({ zh: "管理后台", en: "Admin panel" }),
      account: t({ zh: "我的账户", en: "My account" }),
      profile: t({ zh: "个人资料", en: "Profile" }),
      avatar: t({ zh: "换头像", en: "Change avatar" }),
      subscription: t({ zh: "订阅", en: "Subscription" }),
      settings: t({ zh: "设置", en: "Settings" }),
      feedback: t({ zh: "意见反馈", en: "Feedback" }),
      signOut: t({ zh: "退出登录", en: "Log out" }),
    },
    footer: {
      start: t({ zh: "开始", en: "Start" }),
      about: t({ zh: "关于", en: "About" }),
      aboutSite: t({ zh: "关于纸上谈兵", en: "About Paper Generals" }),
      faq: t({ zh: "常见问题", en: "FAQ" }),
      learn: t({ zh: "学下棋", en: "Learn" }),
      rulesXiangqi: t({ zh: "中国象棋规则", en: "Xiangqi rules" }),
      rulesChess: t({ zh: "国际象棋规则", en: "Chess rules" }),
      checkmates: t({ zh: "象棋基本杀法", en: "Xiangqi checkmates" }),
      chessCheckmates: t({ zh: "国际象棋杀法", en: "Chess checkmates" }),
      chessTactics: t({ zh: "国际象棋战术", en: "Chess tactics" }),
      puzzles: t({ zh: "每日一题", en: "Daily puzzles" }),
      vs: t({ zh: "象棋和国际象棋的区别", en: "Xiangqi vs chess" }),
      games: t({ zh: "名局", en: "Famous games" }),
      historyChess: t({ zh: "国际象棋的历史", en: "History of chess" }),
      historyXiangqi: t({ zh: "象棋的历史", en: "History of xiangqi" }),
      families: t({ zh: "家长与老师", en: "Parents & teachers" }),
      kids: t({ zh: "少儿象棋入门", en: "Xiangqi for kids" }),
      chessKids: t({ zh: "少儿国际象棋入门", en: "Chess for kids" }),
      parents: t({ zh: "家长指南与安全", en: "Parents' guide & safety" }),
      benefits: t({ zh: "下棋对孩子的好处", en: "Benefits of chess" }),
      printables: t({ zh: "免费打印资料", en: "Free printables" }),
      lunarNewYear: t({
        zh: "春节和孩子下象棋",
        en: "Lunar New Year activities",
      }),
      privacy: t({ zh: "隐私政策", en: "Privacy" }),
      terms: t({ zh: "服务条款", en: "Terms" }),
      press: t({ zh: "媒体素材", en: "Press kit" }),
      pieces: t({ zh: "免费棋子素材", en: "Free piece set" }),
      madeBy: t({ zh: "作者", en: "Made by" }),
      motto: t({
        zh: "落子无悔，纸上谈兵。",
        en: "No take-backs — it’s all on paper.",
      }),
    },
  },
} satisfies Dictionary;

export default siteLayoutContent;
