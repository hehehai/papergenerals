import { type Dictionary, t } from "intlayer";

/**
 * /faq 常见问题. Every answer here is also the FAQPage structured data and
 * part of /llms-full.txt: keep them true to what the site does today
 * (docs/SEO.md). `more` links to the page that shows it.
 */
const faqPageContent = {
  key: "faq-page",
  content: {
    meta: {
      title: t({
        zh: "常见问题：免费在线象棋怎么玩",
        en: "FAQ: free chess & xiangqi online for kids",
        ja: "よくある質問（FAQ）",
      }),
      description: t({
        zh: "纸上谈兵常见问题：要不要钱、要不要下载、怎么和朋友下、电脑有多厉害、怎么学规则、能不能装到手机、没网能不能玩、适不适合小朋友。",
        en: "Is Paper Generals free? Do I need to download it? How to play a friend or the computer, learn the rules, play offline, and is it good for kids?",
        ja: "Paper Generals のよくある質問。料金や登録の要否、友だちやAIとの対局方法、ルールの学び方、オフライン対応、お子さま向けの安全性までまとめてご案内します。",
      }),
      ogAlt: t({
        zh: "纸上谈兵：画在笔记本上的中国象棋和国际象棋",
        en: "Paper Generals: chess and xiangqi drawn on notebook paper",
        ja: "Paper Generals：ノート用紙に描かれたチェスとシャンチー",
      }),
    },
    title: t({ zh: "常见问题", en: "Questions & answers", ja: "よくある質問" }),
    subtitle: t({
      zh: "关于纸上谈兵，大家最常问的这些。没找到答案？写张小纸条问我们。",
      en: "What people ask most about Paper Generals. Didn’t find yours? Pass us a note.",
      ja: "Paper Generals についてよく寄せられる質問をまとめました。解決しない場合はメモからお気軽にお尋ねください。",
    }),
    home: t({ zh: "首页", en: "Home", ja: "ホーム" }),
    groups: [
      {
        title: t({
          zh: "纸上谈兵是什么",
          en: "About the site",
          ja: "Paper Generals について",
        }),
        items: [
          {
            question: t({
              zh: "纸上谈兵是什么？",
              en: "What is Paper Generals?",
              ja: "Paper Generals とはどんなサイトですか？",
            }),
            answer: t({
              zh: "纸上谈兵（英文名 Paper Generals）是一个免费的下棋网站，画面像画在笔记本纸上：可以下中国象棋和国际象棋，和朋友对弈、和电脑练习、跟着新手教程学规则，还能亲手画自己的棋子。网站有中文和英文两种语言。",
              en: "Paper Generals (纸上谈兵 in Chinese) is a free website for playing chess and xiangqi (Chinese chess), drawn as if on notebook paper. You can play a friend, practice against the computer, learn the rules with beginner lessons and draw your own pieces. The site is in English and Chinese.",
              ja: "Paper Generals は、ノート用紙に手描きしたような温かいデザインで、チェスとシャンチー（中国将棋）を楽しめる無料サイトです。友だちとの対局、AI対戦、初心者向けレッスン、オリジナル駒の作成に対応しています。",
            }),
            more: "/about",
          },
          {
            question: t({
              zh: "纸上谈兵和手游 Paper Generals: Drawn to War 是一回事吗？",
              en: "Is Paper Generals the same as the mobile game Paper Generals: Drawn to War?",
              ja: "スマホゲーム「Paper Generals: Drawn to War」と同じものですか？",
            }),
            answer: t({
              zh: "不是。我们是在网页上下国际象棋和中国象棋的网站 papergenerals.com，和那款同样叫 Paper Generals 的手机游戏没有任何关系，只是英文名字相同。我们的中文名是「纸上谈兵」。",
              en: "No. We are papergenerals.com, a website for playing and learning chess and xiangqi (Chinese chess) in the browser. We have no connection with that mobile game; the two only share an English name.",
              ja: "いいえ、別のサービスです。当サイト（papergenerals.com）はブラウザでチェスとシャンチーを遊んで学べるWebサイトであり、同名のスマホゲームとは一切関係ありません。",
            }),
          },
          {
            question: t({
              zh: "要花钱吗？",
              en: "Is it free?",
              ja: "無料で使えますか？",
            }),
            answer: t({
              zh: "不用花钱。和朋友下棋、人机对战、新手教程、棋子工坊都是免费的。只有「AI 润色」（让 AI 照着你画的线稿重新画一张彩铅插画）需要登录，并且每天有次数限制。",
              en: "Yes. Playing friends, playing the computer, the lessons and the Workshop are all free. Only “AI touch-up” (AI redraws your sketch as a colored-pencil picture) needs an account and has a daily limit.",
              ja: "はい、無料です。友だちとの対局、AI対戦、入門レッスン、駒アトリエはすべて無料でご利用いただけます。「AI仕上げ」（線画をAIが色鉛筆風イラストに描き直す機能）のみログインが必要で、1日の回数制限があります。",
            }),
          },
          {
            question: t({
              zh: "要下载 App 吗？",
              en: "Do I need to download an app?",
              ja: "アプリのダウンロードは必要ですか？",
            }),
            answer: t({
              zh: "不用。打开浏览器就能玩，手机、平板和电脑都可以。想像 App 一样用，也可以把它装到电脑桌面或手机主屏幕上。",
              en: "No. It runs in your web browser on phones, tablets and computers. If you like, you can also install it on your home screen or desktop like an app.",
              ja: "不要です。スマホ・タブレット・PCのブラウザでそのまま遊べます。アプリのように使いたい場合は、ホーム画面やデスクトップに追加することもできます。",
            }),
          },
          {
            question: t({
              zh: "一定要注册吗？",
              en: "Do I need an account?",
              ja: "アカウント登録は必須ですか？",
            }),
            answer: t({
              zh: "不用。不登录也能当游客开房间、进房间、和电脑下棋、学教程、画棋子（画的棋子存在这台设备上）。用邮箱、Google 或 GitHub 登录以后，战绩和画的棋子会存进账号，换设备也能用，还能用 AI 润色。",
              en: "No. As a guest you can open and join rooms, play the computer, take the lessons and draw pieces (saved on this device). Log in with email, Google or GitHub to keep your record and your pieces in your account, use them on other devices, and use AI touch-up.",
              ja: "不要です。ゲストのままルーム作成・参加、AI対戦、入門レッスン、手描き駒の作成（この端末に保存）ができます。メール・Google・GitHubでログインすると、戦績や自作の駒がアカウントに保存され、別の端末でも使えるほか、AI仕上げも利用できます。",
            }),
          },
        ],
      },
      {
        title: t({ zh: "怎么玩", en: "How to play", ja: "遊び方" }),
        items: [
          {
            question: t({
              zh: "怎么和朋友下一盘？",
              en: "How do I play a friend?",
              ja: "友だちと対局するにはどうすればいいですか？",
            }),
            answer: t({
              zh: "在首页点「创建房间」，选好棋种、计时和执子，再把房间链接、房间号或二维码发给朋友。朋友打开链接就能坐到你对面，对手一坐下棋局就自动开始。也可以把房间公开到房间列表，等别人来下；别人还可以进房间围观。",
              en: "On the home page, tap “New room”, pick the game, the clock and your side, then send your friend the room link, the room code or the QR code. Opening the link puts them in the other seat, and the game starts as soon as they sit down. You can also list the room publicly and wait for someone to join; others can come in to watch.",
              ja: "トップページで「ルームを作成」を押し、ゲーム・持ち時間・先手後手を選んで、ルームのリンク・番号・QRコードを友だちに送るだけです。友だちが参加すると自動的に対局が始まります。ルーム一覧に公開して対戦相手を待ったり、他の人が観戦したりすることもできます。",
            }),
            more: "/",
          },
          {
            question: t({
              zh: "能和电脑下吗？电脑有多厉害？",
              en: "Can I play the computer? How strong is it?",
              ja: "AIと対局できますか？強さはどれくらいですか？",
            }),
            answer: t({
              zh: "能。人机对战有新手、普通、高手、大师四个难度，中国象棋和国际象棋都能下，可以悔棋、要提示。没下完的那一盘会自动保存，下次回来接着下。电脑就在你的浏览器里思考，不用联网。",
              en: "Yes. There are four levels — Beginner, Normal, Expert and Master — for both chess and xiangqi, and you can take back moves and ask for hints. An unfinished game is saved, so you can come back to it later. The computer thinks right inside your browser, without the internet.",
              ja: "はい。チェス・シャンチーともに「初心者・ふつう・上級・マスター」の4段階があり、待ったやヒントも使えます。途中の対局は自動保存され、AIはブラウザ内で動くためオフラインでも対局できます。",
            }),
            more: "/ai",
          },
          {
            question: t({
              zh: "完全不会下棋，能学吗？",
              en: "I’ve never played. Can I learn here?",
              ja: "まったくの初心者でもルールを学べますか？",
            }),
            answer: t({
              zh: "能。「学下棋」里有两门新手教程：中国象棋 19 步、国际象棋 20 步。两位小老师豆豆和米粒一步一步讲，每一步都有配音，中间有练习和小测验，最后和教学电脑下一盘，赢了就拿到毕业证书。",
              en: "Yes. “Learn” has two beginner courses: 19 steps for xiangqi and 20 for chess. Two little teachers, Doudou and Mili, explain each step out loud, with practice moves and quizzes along the way, and finish with a real game against a teaching computer — win it to get your certificate.",
              ja: "はい。「ルールを学ぶ」にシャンチー全19ステップ、チェス全20ステップの入門レッスンがあります。2人の小さな先生・ドウドウとミリが音声付きで1歩ずつ解説し、練習やクイズを経て卒業対局に勝つと修了証がもらえます。",
            }),
            more: "/learn",
          },
          {
            question: t({
              zh: "能自己画棋子吗？",
              en: "Can I draw my own pieces?",
              ja: "オリジナルの駒を自分で描けますか？",
            }),
            answer: t({
              zh: "能。在棋子工坊里可以一笔一笔画出每一种棋子，贴上贴纸、换上叫声，也可以直接挑一套现成的角色棋子（森林、海洋、恐龙、喵喵、太空……）。下棋时，画好的棋子会像纸片立牌一样站在 3D 棋盘上。登录后还可以用 AI 把线稿润色成彩铅插画。",
              en: "Yes. In the Workshop you can draw every piece stroke by stroke, add stickers and pick their sounds — or choose a ready-made character set (forest, ocean, dinosaurs, cats, space…). In games, your pieces stand on the 3D board like paper cut-outs. Logged in, you can also have AI turn your sketch into a colored-pencil picture.",
              ja: "はい。駒アトリエで一筆ずつ手描きしたり、シールや効果音をつけたり、収録キャラセット（森・海・恐竜・にゃんこ・宇宙など）から選んだりできます。描いた駒は3D盤面に紙スタンドとして立ち、ログインすればAIで色鉛筆風イラストに仕上げることもできます。",
            }),
            more: "/workshop",
          },
          {
            question: t({
              zh: "能装到手机上吗？没网能玩吗？",
              en: "Can I install it? Does it work offline?",
              ja: "スマホにインストールできますか？オフラインでも遊べますか？",
            }),
            answer: t({
              zh: "能。点首页或关于页的「安装到桌面」（或者 Chrome、Edge 里的「安装」），在 iPhone、iPad 的 Safari 里点「分享 → 添加到主屏幕」，它就像一个 App。打开过一次以后，人机对战和学过的教程没网也能玩；和朋友对弈的房间需要联网。",
              en: "Yes. Tap “Install the app” on the home or About page (or “Install” in Chrome or Edge), or “Share → Add to Home Screen” in Safari on iPhone and iPad, and it works like an app. After your first visit, games against the computer and the lessons you’ve opened work offline; rooms with friends need the internet.",
              ja: "はい。Chrome・Edgeの「インストール」、または iPhone・iPad の Safari で「共有 → ホーム画面に追加」を選ぶとアプリのように使えます。一度開いた後は、AI対戦と開いたことのあるレッスンはオフラインでも利用できます（オンライン対局ルームは通信が必要です）。",
            }),
            more: "/about",
          },
        ],
      },
      {
        title: t({ zh: "规则", en: "Rules", ja: "ルール" }),
        items: [
          {
            question: t({
              zh: "中国象棋和国际象棋有什么不一样？",
              en: "How are xiangqi and chess different?",
              ja: "シャンチーとチェスはどう違いますか？",
            }),
            answer: t({
              zh: "中国象棋的棋盘是 9 条竖线、10 条横线，棋子走在交叉点上，中间隔着「楚河 汉界」；双方各有帅（将）、仕（士）、相（象）、马、车、炮、兵（卒），把对方的将帅将死或者困毙就赢。国际象棋的棋盘是 8×8 个格子，棋子走在格子里；双方各有王、后、车、象、马、兵，把对方的王将死就赢，无子可动又没被将军叫「逼和」，算和棋。",
              en: "Xiangqi is played on the points of a board with 9 lines by 10, split by a river in the middle; each side has a general, advisors, elephants, horses, chariots, cannons and soldiers, and you win by checkmating the other general or leaving it with no legal move. Chess is played on the 64 squares of an 8×8 board; each side has a king, a queen, rooks, bishops, knights and pawns, and you win by checkmate — a player with no legal move who isn’t in check is stalemated, which is a draw.",
              ja: "シャンチーは縦9本×横10本の線の交点を使い、中央に河があります。7種類の駒で相手の将（帥）を詰ませるか、動けなくすれば（困斃）勝ちです。チェスは8×8の64マスに6種類の駒を置き、相手のキングをチェックメイトすれば勝ちとなります（王手なしで合法手がない場合はステイルメイトで引き分け）。",
            }),
            more: "/xiangqi-vs-chess",
          },
          {
            question: t({
              zh: "网站会帮我判断规则吗？",
              en: "Does the site check the rules for me?",
              ja: "ルール判定はサイトが自動で行ってくれますか？",
            }),
            answer: t({
              zh: "会。不合规则的棋走不出去，将军、将死、困毙（国际象棋是将死和逼和）都由程序判定；国际象棋的三次重复局面和五十回合规则会自动判和。在新手教程里走错了，小老师还会告诉你为什么不能这样走。",
              en: "Yes. Illegal moves can’t be played, and check, checkmate and stalemate are decided by the game; in chess, threefold repetition and the fifty-move rule are drawn automatically. In the lessons, the teachers also explain why a move isn’t allowed.",
              ja: "はい。ルール違反の手は指せず、王手・チェックメイト・ステイルメイト（シャンチーは困斃）やチェスの千日手・50手ルールも自動で判定します。入門レッスンで間違えたときは、先生が理由をやさしく説明します。",
            }),
            more: "/rules/xiangqi",
          },
        ],
      },
      {
        title: t({
          zh: "小朋友和家长",
          en: "Kids & parents",
          ja: "お子さまと保護者の方へ",
        }),
        items: [
          {
            question: t({
              zh: "适合小朋友吗？",
              en: "Is it good for kids?",
              ja: "子どもでも安全に遊べますか？",
            }),
            answer: t({
              zh: "适合。画面是手绘的彩铅小人，教程用简单的话一步一步讲、每一步都有配音，从来没下过棋也能从头学起。和电脑下棋不需要联网，也不用和别人聊天。开房间时「公开到房间列表」默认是打开的，陌生人也能加入；关掉它，就只有拿到链接或房间号的人才能进来。房间里可以发快捷短语和文字（会过滤脏话和联系方式），建议小朋友和认识的人一起下。家长指南里有更多安全说明。",
              en: "Yes. Everything is drawn with colored pencils, and the lessons explain each step in simple words, out loud, so kids can start from zero. Playing the computer needs no internet and no chatting with anyone. A new room is shown in the public room list unless you switch off “Show in the room list”, and then only people with the link or room code can come in. Rooms have quick phrases and text chat (swear words and contact details are filtered), so we suggest kids play with people they know. Our parents' guide has the details.",
              ja: "はい。色鉛筆風のやさしい画面と音声付きレッスンで、初めてのお子さまでも安心して始められます。AI対戦はオフライン・チャットなしで遊べます。ルーム作成時に「ルーム一覧に公開」をオフにすれば、リンクや番号を知る相手だけが入室できます。チャットには不適切な言葉や連絡先のフィルターがありますが、お子さまは身近な方との対局をおすすめしています。",
            }),
            more: "/for-parents",
          },
          {
            question: t({
              zh: "有可以打印的棋盘和棋子吗？",
              en: "Can I print a board and pieces?",
              ja: "印刷して使える盤面や駒はありますか？",
            }),
            answer: t({
              zh: "有。打印资料里有中国象棋和国际象棋的纸棋盘和棋子、春节版纸象棋、涂色页、空白棋子模板和可以写名字的证书，A4 和 Letter 两种尺寸，免费下载。",
              en: "Yes. Our printables include paper boards and pieces for xiangqi and chess, a Lunar New Year set, coloring pages, blank piece templates and certificates with a space for a name, in A4 and US Letter, free to download.",
              ja: "はい。印刷素材ページで、チェスとシャンチーの紙の盤面・駒、春節デザイン、ぬりえ、白紙の駒テンプレート、名前を入れられる修了証（A4・USレター対応）を無料でダウンロードできます。",
            }),
            more: "/printables",
          },
          {
            question: t({
              zh: "支持哪些语言？",
              en: "Which languages does it support?",
              ja: "どの言語に対応していますか？",
            }),
            answer: t({
              zh: "英文和中文。页面右上角可以切换，中文页面的网址在 /zh 下面。英文界面里，象棋棋子上的汉字（帅、车、马……）会保留。",
              en: "English and Chinese. Switch at the top of the page; Chinese pages live under /zh. In English, the Chinese characters on xiangqi pieces (帅, 车, 马…) stay, as on a real set.",
              ja: "日本語・英語・中国語に対応しており、ページ上部から切り替えられます（日本語ページは /ja、中国語ページは /zh）。シャンチーの駒に書かれた漢字（帥・車・馬など）は実物の駒と同様にそのまま表示されます。",
            }),
          },
          {
            question: t({
              zh: "有问题怎么联系你们？",
              en: "How do I contact you?",
              ja: "問い合わせ方法を教えてください。",
            }),
            answer: t({
              zh: "写信到 york@papergenerals.com；或者登录以后，在「意见反馈」里写张小纸条给我们，我们会在那里回复你。也可以在 GitHub（hehehai）或 X（@York_981）上公开联系作者。",
              en: "Email us at york@papergenerals.com, or log in and send us a note from “Feedback”; we reply right there. You can also reach the maker publicly on GitHub (hehehai) or X (@York_981).",
              ja: "york@papergenerals.com までメールでご連絡いただくか、ログイン後に「フィードバック」からメモをお送りください（サイト内で返信いたします）。GitHub（hehehai）や X（@York_981）でもご連絡いただけます。",
            }),
            more: "/feedback",
          },
        ],
      },
    ],
    moreLink: t({ zh: "去看看 →", en: "Take a look →", ja: "詳しく見る →" }),
    noteTitle: t({
      zh: "还有问题？",
      en: "Still wondering?",
      ja: "まだ疑問がありますか？",
    }),
    note: t({
      zh: "写张小纸条告诉我们 ✎",
      en: "Pass us a little note ✎",
      ja: "メモでお気軽にお知らせください ✎",
    }),
    feedback: t({
      zh: "意见反馈",
      en: "Send feedback",
      ja: "フィードバックを送る",
    }),
  },
} satisfies Dictionary;

export default faqPageContent;
