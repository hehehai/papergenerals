import { type Dictionary, insert, plural, t } from "intlayer";

/**
 * Home page: title + menu (create / join room popovers), player / guest /
 * login cards and the open room list.
 */
const homeContent = {
  key: "home",
  content: {
    learnLink: t({
      zh: "不会下棋？跟小老师一步一步学 →",
      en: "New to the game? Learn step by step →",
    }),
    rules: {
      label: t({ zh: "规则：", en: "Rules:" }),
      xiangqi: t({ zh: "中国象棋", en: "xiangqi" }),
      chess: t({ zh: "国际象棋", en: "chess" }),
      checkmates: t({ zh: "基本杀法", en: "checkmates" }),
    },
    /** Under the rules line: 每日一题. */
    puzzles: {
      label: t({ zh: "练习：", en: "Practice:" }),
      link: t({
        zh: "每日一题（象棋、国际象棋）",
        en: "daily chess & xiangqi puzzles",
      }),
    },
    /** Under the rules line: for parents and teachers. */
    families: {
      label: t({ zh: "家长和老师：", en: "Parents & teachers:" }),
      kids: t({ zh: "少儿入门", en: "kids' guide" }),
      printables: t({ zh: "打印棋盘", en: "printables" }),
    },
    /** Under the brand, inside the h1: what the site is, in search words. */
    headline: t({
      zh: "免费在线下中国象棋和国际象棋",
      en: "Play chess & xiangqi online, free",
    }),
    tagline: t({
      zh: "在笔记本上，和朋友杀一盘",
      en: "Grab a notebook, beat a friend",
    }),
    startPlaying: t({ zh: "开始下棋", en: "Start playing" }),
    /** 「纸上谈兵是什么？」 (the rest of it: `home-page`). */
    facts: {
      title: t({ zh: "纸上谈兵是什么？", en: "What is Paper Generals?" }),
      faq: t({ zh: "常见问题 →", en: "Questions? Read the FAQ →" }),
      about: t({ zh: "关于纸上谈兵", en: "About Paper Generals" }),
    },
    demo: t({ zh: "对局演示", en: "Demo game" }),
    /** The note above the demo board, per game on it. */
    demoNote: {
      xiangqi: t({ zh: "象棋，来吗？", en: "Xiangqi, ready?" }),
      chess: t({ zh: "国际象棋也行！", en: "Chess? Ready!" }),
      shogi: t({ zh: "将棋也来一盘！", en: "Shogi? Ready!" }),
    },
    demoSwitch: t({ zh: "演示哪种棋", en: "Game in the demo" }),
    menu: {
      ai: t({ zh: "人机对战", en: "vs Computer" }),
      aiHint: t({ zh: "国象 / 象棋 / 将棋", en: "Chess, xiangqi or shogi" }),
      workshop: t({ zh: "棋子工坊", en: "Workshop" }),
      workshopHint: t({ zh: "画你的棋子", en: "Draw your pieces" }),
    },
    create: {
      button: t({ zh: "创建房间", en: "New room" }),
      hint: t({ zh: "邀请好友", en: "Invite a friend" }),
      title: t({ zh: "创建房间", en: "New room" }),
      aside: t({
        zh: "开好房间，把链接发给朋友",
        en: "Open a room, send your friend the link",
      }),
      variant: t({ zh: "棋种", en: "Game" }),
      time: t({ zh: "计时", en: "Clock" }),
      noLimit: t({ zh: "不限时", en: "No clock" }),
      side: t({ zh: "执子", en: "You play" }),
      red: t({ zh: "红方先手", en: "Red (moves first)" }),
      white: t({ zh: "白方先手", en: "White (moves first)" }),
      black: t({ zh: "黑方", en: "Black" }),
      random: t({ zh: "随机", en: "Random" }),
      custom: t({ zh: "允许自绘棋子", en: "Allow hand-drawn pieces" }),
      customHint: t({
        zh: "关掉则都用经典",
        en: "Off: everyone uses classic pieces",
      }),
      listed: t({ zh: "公开到房间列表", en: "Show in the room list" }),
      listedOn: t({ zh: "陌生人也能加入", en: "Anyone can join" }),
      listedOff: t({ zh: "仅凭链接进入", en: "Only people with the link" }),
      spectate: t({ zh: "允许观战", en: "Allow watching" }),
      spectateOn: t({
        zh: "最多 8 人可以来看",
        en: "Up to 8 people can watch",
      }),
      spectateOff: t({
        zh: "只有你们两个",
        en: "Just the two of you",
      }),
      emotes: t({ zh: "观众可以发贴图", en: "Spectators can send stickers" }),
      emotesOn: t({
        zh: "在观众席上冒出来，也能贴在聊天里",
        en: "They pop up on the audience bench and in the chat",
      }),
      emotesOff: t({
        zh: "观众只能打字聊天",
        en: "Spectators can only type",
      }),
      waitingRooms: t({
        zh: "等人的房间：",
        en: "Rooms waiting:",
      }),
      go: t({ zh: "创建房间并邀请朋友", en: "Create room & invite" }),
      going: t({ zh: "正在铺纸…", en: "Laying out the paper…" }),
    },
    join: {
      button: t({ zh: "输入房间号", en: "Join with a code" }),
      hint: t({ zh: "朋友发来的", en: "From a friend" }),
      title: t({ zh: "加入房间", en: "Join a room" }),
      aside: t({
        zh: "链接里 /r/ 后面那几位",
        en: "The letters after /r/ in the link",
      }),
      code: t({ zh: "房间号", en: "Room code" }),
      placeholder: t({ zh: "如 7K3P", en: "e.g. 7K3P" }),
      go: t({ zh: "加入", en: "Join" }),
      invalid: t({
        zh: "房间号不对哦：4～8 位字母数字（没有 0、1、I、O），例如 7K3P",
        en: "Hmm, that’s not a room code: 4–8 letters and numbers (no 0, 1, I or O), like 7K3P",
      }),
    },
    player: {
      changeAvatar: t({ zh: "换头像", en: "Change avatar" }),
      changeAvatarLink: t({ zh: "换个头像 ✎", en: "New avatar ✎" }),
      wins: t({ zh: "胜", en: "W" }),
      losses: t({ zh: "负", en: "L" }),
      draws: t({ zh: "和", en: "D" }),
      total: t({
        // zh has no singular form; `one` only keeps `intlayer test` happy
        zh: plural({ one: "共 {{count}} 局", other: "共 {{count}} 局" }),
        en: plural({ one: "{{count}} game", other: "{{count}} games" }),
      }),
      noGames: t({
        zh: "还没下过棋，开一盘吧！",
        en: "No games yet — start one!",
      }),
      loading: t({ zh: "读取战绩中…", en: "Loading your record…" }),
      none: t({ zh: "还没下过", en: "no games yet" }),
    },
    guest: {
      label: t({ zh: "游客", en: "Guest" }),
      nickname: t({ zh: "游客昵称", en: "Guest nickname" }),
      saveRecord: t({
        zh: "登录后保存战绩",
        en: "Log in to keep your record",
      }),
      signIn: t({ zh: "登录", en: "Log in" }),
      nameBlocked: t({
        zh: "这个名字不太合适，换一个吧",
        en: "That name isn’t quite right — try another one?",
      }),
    },
    login: {
      title: t({ zh: "登录 / 注册", en: "Log in / Sign up" }),
      description: t({
        zh: "登录后，你的战绩和亲手画的棋子都会保存下来。",
        en: "Log in and your game record and hand-drawn pieces are saved.",
      }),
      email: t({ zh: "邮箱登录", en: "Log in with email" }),
      google: t({ zh: "Google 登录", en: "Google" }),
      github: t({ zh: "GitHub 登录", en: "GitHub" }),
      failed: insert(
        t({
          zh: "{{provider}} 登录失败，请稍后再试",
          en: "Couldn’t log in with {{provider}}. Please try again later.",
        })
      ),
      or: t({ zh: "或者", en: "or" }),
      guest: t({
        zh: "先当游客玩一盘 →",
        en: "Play a game as a guest first →",
      }),
      noAccount: t({ zh: "还没有账号？", en: "No account yet? " }),
      signUp: t({ zh: "用邮箱注册", en: "Sign up with email" }),
    },
    rooms: {
      title: t({
        zh: "房间列表 · 等人来下",
        en: "Open rooms · waiting for you",
      }),
      hint: t({
        zh: "开房间时勾上「公开到房间列表」，就会出现在这里",
        en: "Turn on “Show in the room list” when you open a room and it shows up here",
      }),
      noLimit: t({ zh: "不限时", en: "No clock" }),
      youPlayRed: t({ zh: "你执红", en: "You play red" }),
      youPlayBlack: t({ zh: "你执黑", en: "You play black" }),
      youPlayWhite: t({ zh: "你执白", en: "You play white" }),
      youPlaySente: t({ zh: "你执先手", en: "You play sente" }),
      youPlayGote: t({ zh: "你执后手", en: "You play gote" }),
      all: t({ zh: "全部", en: "All" }),
      filter: t({ zh: "按棋种筛选", en: "Filter by game" }),
      emptyVariant: t({
        zh: "这个棋种暂时没有等人的房间",
        en: "No rooms of this game right now",
      }),
      custom: t({ zh: "允许自绘棋子", en: "Hand-drawn pieces allowed" }),
      join: t({ zh: "加入", en: "Join" }),
      empty: t({
        zh: "暂时没有等人的房间，自己开一个吧",
        en: "No one is waiting right now — open a room yourself!",
      }),
      /** The card's title above the two tabs. */
      heading: t({ zh: "房间列表", en: "Rooms" }),
      tabWaiting: t({ zh: "等人中", en: "Waiting" }),
      tabLive: t({ zh: "正在对局", en: "Live games" }),
      /** The waiting list is empty but games are on. */
      liveInstead: insert(
        t({
          zh: "不过有 {{n}} 局正在下，去看看？",
          en: "But {{n}} games are on right now — take a look?",
        })
      ),
      liveInsteadOne: t({
        zh: "不过有一局正在下，去看看？",
        en: "But a game is on right now — take a look?",
      }),
    },
    /** 「正在对局」 tab hint (the list's words: live-games.content.ts). */
    live: {
      hint: t({
        zh: "公开的房间开局后会出现在这里，点进去就是观战",
        en: "Public games show up here once they start — open one to watch",
      }),
    },
  },
} satisfies Dictionary;

export default homeContent;
