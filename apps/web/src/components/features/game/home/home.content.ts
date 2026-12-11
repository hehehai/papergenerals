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
      ja: "初めての方も安心：ルールをやさしく学ぶ →",
    }),
    rules: {
      label: t({ zh: "规则：", en: "Rules:", ja: "ルール：" }),
      xiangqi: t({ zh: "中国象棋", en: "xiangqi", ja: "シャンチー" }),
      chess: t({ zh: "国际象棋", en: "chess", ja: "チェス" }),
      checkmates: t({ zh: "基本杀法", en: "checkmates", ja: "詰み筋" }),
    },
    /** Under the rules line: 每日一题. */
    puzzles: {
      label: t({ zh: "练习：", en: "Practice:", ja: "練習：" }),
      link: t({
        zh: "每日一题（象棋、国际象棋）",
        en: "daily chess & xiangqi puzzles",
        ja: "今日の詰み問題（チェス・シャンチー）",
      }),
    },
    /** Under the rules line: for parents and teachers. */
    families: {
      label: t({
        zh: "家长和老师：",
        en: "Parents & teachers:",
        ja: "保護者・先生向け：",
      }),
      kids: t({ zh: "少儿入门", en: "kids' guide", ja: "子ども入門" }),
      printables: t({
        zh: "打印棋盘",
        en: "printables",
        ja: "無料プリント教材",
      }),
    },
    /** Under the brand, inside the h1: what the site is, in search words. */
    headline: t({
      zh: "免费在线下中国象棋、国际象棋和日本将棋",
      en: "Play chess, xiangqi & shogi online, free",
      ja: "無料で遊べる手描き将棋・チェス・シャンチー（Paper Generals / ペーパー・ジェネラルズ）",
    }),
    tagline: t({
      zh: "在笔记本上，和朋友杀一盘",
      en: "Grab a notebook, beat a friend",
      ja: "ノートを開いて、友達と一局指そう",
    }),
    startPlaying: t({
      zh: "开始下棋",
      en: "Start playing",
      ja: "対局をはじめる",
    }),
    /** 「纸上谈兵是什么？」 (the rest of it: `home-page`). */
    facts: {
      title: t({
        zh: "纸上谈兵是什么？",
        en: "What is Paper Generals?",
        ja: "紙の上の将軍とは？",
      }),
      faq: t({
        zh: "常见问题 →",
        en: "Questions? Read the FAQ →",
        ja: "よくある質問を見る →",
      }),
      about: t({
        zh: "关于纸上谈兵",
        en: "About Paper Generals",
        ja: "紙の上の将軍について",
      }),
    },
    demo: t({ zh: "对局演示", en: "Demo game", ja: "対局デモ" }),
    /** Short label for Shogi in the home demo board's single-row chip bar. */
    demoShogiShort: t({ zh: "将棋", en: "Shogi", ja: "将棋" }),
    /** The note above the demo board, per game on it. */
    demoNote: {
      xiangqi: t({
        zh: "象棋，来吗？",
        en: "Xiangqi, ready?",
        ja: "シャンチー、やってみる？",
      }),
      chess: t({
        zh: "国际象棋也行！",
        en: "Chess? Ready!",
        ja: "チェスも遊べるよ！",
      }),
      shogi: t({
        zh: "将棋也来一盘！",
        en: "Shogi? Ready!",
        ja: "将棋も一局どう？",
      }),
    },
    demoSwitch: t({
      zh: "演示哪种棋",
      en: "Game in the demo",
      ja: "デモの種目を切り替え",
    }),
    menu: {
      ai: t({ zh: "人机对战", en: "vs Computer", ja: "AI対戦" }),
      aiHint: t({
        zh: "国象 · 象棋 · 将棋",
        en: "Chess · Xiangqi · Shogi",
        ja: "チェス・シャンチー・将棋",
      }),
      workshop: t({ zh: "棋子工坊", en: "Workshop", ja: "駒アトリエ" }),
      workshopHint: t({
        zh: "画你的棋子",
        en: "Draw your pieces",
        ja: "駒を自分で描こう",
      }),
    },
    create: {
      button: t({ zh: "创建房间", en: "New room", ja: "ルームを作る" }),
      hint: t({ zh: "邀请好友", en: "Invite a friend", ja: "友達を招待" }),
      title: t({ zh: "创建房间", en: "New room", ja: "ルームを作る" }),
      aside: t({
        zh: "开好房间，把链接发给朋友",
        en: "Open a room, send your friend the link",
        ja: "ルームを作ってリンクを友達に送ろう",
      }),
      variant: t({ zh: "棋种", en: "Game", ja: "種目" }),
      time: t({ zh: "计时", en: "Clock", ja: "持ち時間" }),
      noLimit: t({ zh: "不限时", en: "No clock", ja: "時間制限なし" }),
      side: t({ zh: "执子", en: "You play", ja: "手番" }),
      red: t({ zh: "红方先手", en: "Red (moves first)", ja: "紅（先手）" }),
      white: t({ zh: "白方先手", en: "White (moves first)", ja: "白（先手）" }),
      black: t({ zh: "黑方", en: "Black", ja: "黒（後手）" }),
      random: t({ zh: "随机", en: "Random", ja: "ランダム" }),
      custom: t({
        zh: "允许自绘棋子",
        en: "Allow hand-drawn pieces",
        ja: "手描き駒を許可",
      }),
      customHint: t({
        zh: "关掉则都用经典",
        en: "Off: everyone uses classic pieces",
        ja: "オフにするとクラシック駒で対局します",
      }),
      listed: t({
        zh: "公开到房间列表",
        en: "Show in the room list",
        ja: "ルーム一覧に公開する",
      }),
      listedOn: t({
        zh: "陌生人也能加入",
        en: "Anyone can join",
        ja: "誰でも参加できます",
      }),
      listedOff: t({
        zh: "仅凭链接进入",
        en: "Only people with the link",
        ja: "リンクを知っている人だけ参加できます",
      }),
      spectate: t({
        zh: "允许观战",
        en: "Allow watching",
        ja: "観戦を許可",
      }),
      spectateOn: t({
        zh: "最多 8 人可以来看",
        en: "Up to 8 people can watch",
        ja: "最大 8 人まで観戦できます",
      }),
      spectateOff: t({
        zh: "只有你们两个",
        en: "Just the two of you",
        ja: "対局する 2 人だけ",
      }),
      emotes: t({
        zh: "观众可以发贴图",
        en: "Spectators can send stickers",
        ja: "観戦者のスタンプを許可",
      }),
      emotesOn: t({
        zh: "在观众席上冒出来，也能贴在聊天里",
        en: "They pop up on the audience bench and in the chat",
        ja: "観戦席やチャットにスタンプが出ます",
      }),
      emotesOff: t({
        zh: "观众只能打字聊天",
        en: "Spectators can only type",
        ja: "観戦者は文字チャットのみ",
      }),
      waitingRooms: t({
        zh: "等人的房间：",
        en: "Rooms waiting:",
        ja: "対戦待ちのルーム：",
      }),
      go: t({
        zh: "创建房间并邀请朋友",
        en: "Create room & invite",
        ja: "ルームを作って招待する",
      }),
      going: t({
        zh: "正在铺纸…",
        en: "Laying out the paper…",
        ja: "ノートを広げています…",
      }),
    },
    join: {
      button: t({
        zh: "输入房间号",
        en: "Join with a code",
        ja: "ルーム番号で入る",
      }),
      hint: t({
        zh: "朋友发来的",
        en: "From a friend",
        ja: "友達からもらった番号",
      }),
      title: t({ zh: "加入房间", en: "Join a room", ja: "ルームに入る" }),
      aside: t({
        zh: "链接里 /r/ 后面那几位",
        en: "The letters after /r/ in the link",
        ja: "リンクの /r/ の後ろにある英数字",
      }),
      code: t({ zh: "房间号", en: "Room code", ja: "ルーム番号" }),
      placeholder: t({ zh: "如 7K3P", en: "e.g. 7K3P", ja: "例：7K3P" }),
      go: t({ zh: "加入", en: "Join", ja: "入る" }),
      invalid: t({
        zh: "房间号不对哦：4～8 位字母数字（没有 0、1、I、O），例如 7K3P",
        en: "Hmm, that’s not a room code: 4–8 letters and numbers (no 0, 1, I or O), like 7K3P",
        ja: "ルーム番号が正しくありません。0・1・I・O を除く 4〜8 桁の英数字（例：7K3P）を入力してください",
      }),
    },
    player: {
      changeAvatar: t({
        zh: "换头像",
        en: "Change avatar",
        ja: "アバター変更",
      }),
      changeAvatarLink: t({
        zh: "换个头像 ✎",
        en: "New avatar ✎",
        ja: "アバターを変える ✎",
      }),
      wins: t({ zh: "胜", en: "W", ja: "勝" }),
      losses: t({ zh: "负", en: "L", ja: "敗" }),
      draws: t({ zh: "和", en: "D", ja: "分" }),
      total: t({
        // zh has no singular form; `one` only keeps `intlayer test` happy
        zh: plural({ one: "共 {{count}} 局", other: "共 {{count}} 局" }),
        en: plural({ one: "{{count}} game", other: "{{count}} games" }),
        ja: plural({ one: "全 {{count}} 局", other: "全 {{count}} 局" }),
      }),
      noGames: t({
        zh: "还没下过棋，开一盘吧！",
        en: "No games yet — start one!",
        ja: "まだ対局がありません。一局指してみましょう！",
      }),
      loading: t({
        zh: "读取战绩中…",
        en: "Loading your record…",
        ja: "戦績を読み込み中…",
      }),
      none: t({ zh: "还没下过", en: "no games yet", ja: "対局なし" }),
    },
    guest: {
      label: t({ zh: "游客", en: "Guest", ja: "ゲスト" }),
      nickname: t({
        zh: "游客昵称",
        en: "Guest nickname",
        ja: "ゲストニックネーム",
      }),
      saveRecord: t({
        zh: "登录后保存战绩",
        en: "Log in to keep your record",
        ja: "ログインして戦績を保存",
      }),
      signIn: t({ zh: "登录", en: "Log in", ja: "ログイン" }),
      nameBlocked: t({
        zh: "这个名字不太合适，换一个吧",
        en: "That name isn’t quite right — try another one?",
        ja: "この名前は使用できません。別の名前にしてください",
      }),
    },
    login: {
      title: t({
        zh: "登录 / 注册",
        en: "Log in / Sign up",
        ja: "ログイン / 無料登録",
      }),
      description: t({
        zh: "登录后，你的战绩和亲手画的棋子都会保存下来。",
        en: "Log in and your game record and hand-drawn pieces are saved.",
        ja: "ログインすると、対局の戦績や自分で描いた駒セットが保存されます。",
      }),
      email: t({
        zh: "邮箱登录",
        en: "Log in with email",
        ja: "メールログイン",
      }),
      google: t({ zh: "Google 登录", en: "Google", ja: "Google" }),
      github: t({ zh: "GitHub 登录", en: "GitHub", ja: "GitHub" }),
      failed: insert(
        t({
          zh: "{{provider}} 登录失败，请稍后再试",
          en: "Couldn’t log in with {{provider}}. Please try again later.",
          ja: "{{provider}} でのログインに失敗しました。しばらくしてからもう一度お試しください。",
        })
      ),
      or: t({ zh: "或者", en: "or", ja: "または" }),
      guest: t({
        zh: "先当游客玩一盘 →",
        en: "Play a game as a guest first →",
        ja: "登録せずにゲストで遊ぶ →",
      }),
      noAccount: t({
        zh: "还没有账号？",
        en: "No account yet? ",
        ja: "アカウントをお持ちでないですか？ ",
      }),
      signUp: t({
        zh: "用邮箱注册",
        en: "Sign up with email",
        ja: "メールで新規登録",
      }),
    },
    rooms: {
      title: t({
        zh: "房间列表 · 等人来下",
        en: "Open rooms · waiting for you",
        ja: "公開ルーム · 対戦相手を待っています",
      }),
      hint: t({
        zh: "开房间时勾上「公开到房间列表」，就会出现在这里",
        en: "Turn on “Show in the room list” when you open a room and it shows up here",
        ja: "ルーム作成時に「ルーム一覧に公開する」をオンにするとここに表示されます",
      }),
      noLimit: t({ zh: "不限时", en: "No clock", ja: "時間制限なし" }),
      youPlayRed: t({ zh: "你执红", en: "You play red", ja: "あなたは紅" }),
      youPlayBlack: t({ zh: "你执黑", en: "You play black", ja: "あなたは黒" }),
      youPlayWhite: t({ zh: "你执白", en: "You play white", ja: "あなたは白" }),
      youPlaySente: t({
        zh: "你执先手",
        en: "You play sente",
        ja: "あなたは先手",
      }),
      youPlayGote: t({
        zh: "你执后手",
        en: "You play gote",
        ja: "あなたは後手",
      }),
      all: t({ zh: "全部", en: "All", ja: "すべて" }),
      filter: t({
        zh: "按棋种筛选",
        en: "Filter by game",
        ja: "種目で絞り込み",
      }),
      emptyVariant: t({
        zh: "这个棋种暂时没有等人的房间",
        en: "No rooms of this game right now",
        ja: "この種目で対戦待ちのルームはありません",
      }),
      custom: t({
        zh: "允许自绘棋子",
        en: "Hand-drawn pieces allowed",
        ja: "手描き駒 OK",
      }),
      join: t({ zh: "加入", en: "Join", ja: "参加" }),
      empty: t({
        zh: "暂时没有等人的房间，自己开一个吧",
        en: "No one is waiting right now — open a room yourself!",
        ja: "対戦待ちのルームはありません。自分で作ってみましょう！",
      }),
      /** The card's title above the two tabs. */
      heading: t({ zh: "房间列表", en: "Rooms", ja: "ルーム一覧" }),
      tabWaiting: t({ zh: "等人中", en: "Waiting", ja: "対戦待ち" }),
      tabLive: t({ zh: "正在对局", en: "Live games", ja: "対局中" }),
      /** The waiting list is empty but games are on. */
      liveInstead: insert(
        t({
          zh: "不过有 {{n}} 局正在下，去看看？",
          en: "But {{n}} games are on right now — take a look?",
          ja: "現在 {{n}} 局が対局中です。観戦してみますか？",
        })
      ),
      liveInsteadOne: t({
        zh: "不过有一局正在下，去看看？",
        en: "But a game is on right now — take a look?",
        ja: "現在 1 局が対局中です。観戦してみますか？",
      }),
    },
    /** 「正在对局」 tab hint (the list's words: live-games.content.ts). */
    live: {
      hint: t({
        zh: "公开的房间开局后会出现在这里，点进去就是观战",
        en: "Public games show up here once they start — open one to watch",
        ja: "公開ルームで対局が始まるとここに表示され、クリックで観戦できます",
      }),
    },
  },
} satisfies Dictionary;

export default homeContent;
