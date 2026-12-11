import { type Dictionary, t } from "intlayer";

/**
 * Home page meta and the 「纸上谈兵是什么？」 section at the bottom of the
 * home page (components/features/game/home/home-facts.tsx), which is also
 * the VideoGame structured data and part of /llms.txt. Its words drawn in
 * the handwriting fonts (title, links) are in the `home` dictionary, whose
 * characters are in the fonts' small "core" subset (docs/性能.md §3.1);
 * these are set in the reading font.
 */
const homePageContent = {
  key: "home-page",
  content: {
    meta: {
      title: t({
        zh: "纸上谈兵 · 手绘中国象棋和国际象棋，免费在线玩",
        en: "Paper Generals · Hand-drawn chess & xiangqi, free online",
        ja: "紙の上の将軍 · 無料の手描き将棋・チェス・シャンチー",
      }),
      description: t({
        zh: "画在笔记本上的中国象棋和国际象棋，免费、打开浏览器就能玩：和电脑练、发个链接约朋友对弈、跟小老师一步一步学规则、亲手画棋子。",
        en: "Chess and xiangqi (Chinese chess) on notebook paper. Free in your browser: play the computer or a friend, learn step by step, draw your own pieces.",
        ja: "ノートに描いた手描き風の将棋・チェス・シャンチー（中国将棋）。ブラウザで無料：AI対戦、友達との対局、ルール学習、オリジナル駒づくりまで楽しめます。",
      }),
      ogAlt: t({
        zh: "纸上谈兵：笔记本纸上的中国象棋和国际象棋棋盘，旁边贴着手绘的棋子小人",
        en: "Paper Generals: chess and xiangqi boards on notebook paper, with hand-drawn piece characters",
        ja: "紙の上の将軍：ノート用紙の上に描かれた将棋・チェス・シャンチーの盤面と手描きの駒キャラクター",
      }),
    },
    facts: {
      intro: t({
        zh: "一个画在笔记本纸上的下棋网站：中国象棋和国际象棋都能下，棋子是彩色铅笔涂出来的小人。",
        en: "A place to play chess and xiangqi (Chinese chess), drawn on notebook paper, with little colored-pencil characters as pieces.",
        ja: "紙の上の将軍（Paper Generals / ペーパー・ジェネラルズ）は、ノート用紙の上に描かれた将棋・チェス・シャンチー（中国将棋）の無料対局サイトです。色鉛筆で描いたような小さなキャラクター駒で楽しく遊べます。",
      }),
      items: [
        {
          title: t({
            zh: "免费，不用下载",
            en: "Free, nothing to install",
            ja: "無料・インストール不要",
          }),
          text: t({
            zh: "打开浏览器就能玩，手机、平板、电脑都行；不注册也能当游客下。",
            en: "Play in any browser on a phone, tablet or computer. No account needed — play as a guest.",
            ja: "スマホ・タブレット・PC のブラウザですぐ遊べます。アカウント登録なしでもゲスト対局 OK です。",
          }),
        },
        {
          title: t({
            zh: "和朋友，或者和电脑",
            en: "A friend or the computer",
            ja: "友達とも、AI とも対局",
          }),
          text: t({
            zh: "开个房间把链接发给朋友就能对弈；没人陪就和四个难度的电脑练练，能悔棋、要提示。",
            en: "Open a room and send the link to a friend. Or play the computer at four levels, with take-backs and hints.",
            ja: "ルームを作ってリンクを送るだけで友達と対局できます。1 人でも 4 段階の強さの AI と「待った」「ヒント」付きで練習できます。",
          }),
        },
        {
          title: t({
            zh: "不会下也没关系",
            en: "Never played? No problem",
            ja: "初めてでも安心のガイド",
          }),
          text: t({
            zh: "两位小老师带配音一步一步教：象棋 19 步、国际象棋 20 步，最后下一盘拿毕业证书。",
            en: "Two little teachers explain every rule out loud: 19 steps for xiangqi, 20 for chess, then a game for your certificate.",
            ja: "ルール一覧や毎日の詰み問題で、チェスもシャンチーも基礎から楽しく覚えられます。",
          }),
        },
        {
          title: t({
            zh: "装到桌面，没网也能玩",
            en: "Install it, play offline",
            ja: "ホーム画面に追加・オフライン対応",
          }),
          text: t({
            zh: "可以像 App 一样装到手机桌面；打开过一次以后，人机对战和学过的课没网也能玩。",
            en: "Add it to your home screen like an app. After your first visit, computer games and lessons you’ve opened work offline.",
            ja: "アプリのようにホーム画面に追加可能。一度開いておけば、オフライン環境でも AI 対戦を楽しめます。",
          }),
        },
      ],
    },
    /** VideoGame structured data (not shown as such). */
    game: {
      genre: t({
        zh: "棋类游戏, 中国象棋, 国际象棋, 益智游戏",
        en: "Board game, Xiangqi, Chess, Puzzle",
        ja: "ボードゲーム, チェス, シャンチー, パズル",
      }),
      audience: t({
        zh: "小朋友、家长和刚开始学下棋的人",
        en: "Kids, parents and beginners",
        ja: "子ども、保護者、チェス・シャンチー初心者",
      }),
      features: [
        t({
          zh: "中国象棋和国际象棋",
          en: "Chess and xiangqi (Chinese chess)",
          ja: "チェスとシャンチー（中国将棋）の両方に対応",
        }),
        t({
          zh: "发链接、房间号或二维码约朋友对弈，可以围观",
          en: "Play friends with a link, a room code or a QR code; spectators welcome",
          ja: "リンク・ルーム番号・QR コードで友達と対局、観戦にも対応",
        }),
        t({
          zh: "人机对战：四个难度，可以悔棋和提示，电脑在浏览器里运行",
          en: "Play the computer at four levels, with take-backs and hints; the engine runs in the browser",
          ja: "AI 対戦：4 段階の強さ、待った・ヒント付き、ブラウザ内で動作",
        }),
        t({
          zh: "新手教程：象棋 19 步、国际象棋 20 步，每一步都有配音",
          en: "Beginner lessons with voice: 19 steps for xiangqi, 20 for chess",
          ja: "初心者向けルールガイドと毎日の詰み問題",
        }),
        t({
          zh: "棋子工坊：亲手画棋子、贴贴纸，AI 润色成彩铅插画",
          en: "Workshop: draw your own pieces, add stickers, AI colored-pencil touch-up",
          ja: "駒アトリエ：自分で描いた駒やスタンプを AI で色鉛筆風に仕上げ",
        }),
        t({
          zh: "手绘 3D 棋盘和纸片棋子",
          en: "Hand-drawn 3D board with paper cut-out pieces",
          ja: "手描き風 3D 盤面と切り抜き紙駒",
        }),
        t({
          zh: "可以安装（PWA），人机对战和教程能离线玩",
          en: "Installable (PWA); computer games and lessons work offline",
          ja: "PWA インストール対応、AI 対戦はオフラインでも動作",
        }),
        t({
          zh: "中文和英文",
          en: "English and Chinese",
          ja: "日本語・英語・中国語に対応",
        }),
        t({
          zh: "免费，不注册也能玩",
          en: "Free, no account needed",
          ja: "無料・アカウント登録不要でプレイ可能",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default homePageContent;
