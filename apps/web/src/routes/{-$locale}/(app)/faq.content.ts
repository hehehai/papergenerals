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
      }),
      description: t({
        zh: "纸上谈兵常见问题：要不要钱、要不要下载、怎么和朋友下、电脑有多厉害、怎么学规则、能不能装到手机、没网能不能玩、适不适合小朋友。",
        en: "Is Paper Generals free? Do I need to download it? How to play a friend or the computer, learn the rules, play offline, and is it good for kids?",
      }),
      ogAlt: t({
        zh: "纸上谈兵：画在笔记本上的中国象棋和国际象棋",
        en: "Paper Generals: chess and xiangqi drawn on notebook paper",
      }),
    },
    title: t({ zh: "常见问题", en: "Questions & answers" }),
    subtitle: t({
      zh: "关于纸上谈兵，大家最常问的这些。没找到答案？写张小纸条问我们。",
      en: "What people ask most about Paper Generals. Didn’t find yours? Pass us a note.",
    }),
    home: t({ zh: "首页", en: "Home" }),
    groups: [
      {
        title: t({ zh: "纸上谈兵是什么", en: "About the site" }),
        items: [
          {
            question: t({
              zh: "纸上谈兵是什么？",
              en: "What is Paper Generals?",
            }),
            answer: t({
              zh: "纸上谈兵（英文名 Paper Generals）是一个免费的下棋网站，画面像画在笔记本纸上：可以下中国象棋和国际象棋，和朋友对弈、和电脑练习、跟着新手教程学规则，还能亲手画自己的棋子。网站有中文和英文两种语言。",
              en: "Paper Generals (纸上谈兵 in Chinese) is a free website for playing chess and xiangqi (Chinese chess), drawn as if on notebook paper. You can play a friend, practice against the computer, learn the rules with beginner lessons and draw your own pieces. The site is in English and Chinese.",
            }),
            more: "/about",
          },
          {
            question: t({
              zh: "纸上谈兵和手游 Paper Generals: Drawn to War 是一回事吗？",
              en: "Is Paper Generals the same as the mobile game Paper Generals: Drawn to War?",
            }),
            answer: t({
              zh: "不是。我们是在网页上下国际象棋和中国象棋的网站 papergenerals.com，和那款同样叫 Paper Generals 的手机游戏没有任何关系，只是英文名字相同。我们的中文名是「纸上谈兵」。",
              en: "No. We are papergenerals.com, a website for playing and learning chess and xiangqi (Chinese chess) in the browser. We have no connection with that mobile game; the two only share an English name.",
            }),
          },
          {
            question: t({ zh: "要花钱吗？", en: "Is it free?" }),
            answer: t({
              zh: "不用花钱。和朋友下棋、人机对战、新手教程、棋子工坊都是免费的。只有「AI 润色」（让 AI 照着你画的线稿重新画一张彩铅插画）需要登录，并且每天有次数限制。",
              en: "Yes. Playing friends, playing the computer, the lessons and the Workshop are all free. Only “AI touch-up” (AI redraws your sketch as a colored-pencil picture) needs an account and has a daily limit.",
            }),
          },
          {
            question: t({
              zh: "要下载 App 吗？",
              en: "Do I need to download an app?",
            }),
            answer: t({
              zh: "不用。打开浏览器就能玩，手机、平板和电脑都可以。想像 App 一样用，也可以把它装到电脑桌面或手机主屏幕上。",
              en: "No. It runs in your web browser on phones, tablets and computers. If you like, you can also install it on your home screen or desktop like an app.",
            }),
          },
          {
            question: t({
              zh: "一定要注册吗？",
              en: "Do I need an account?",
            }),
            answer: t({
              zh: "不用。不登录也能当游客开房间、进房间、和电脑下棋、学教程、画棋子（画的棋子存在这台设备上）。用邮箱、Google 或 GitHub 登录以后，战绩和画的棋子会存进账号，换设备也能用，还能用 AI 润色。",
              en: "No. As a guest you can open and join rooms, play the computer, take the lessons and draw pieces (saved on this device). Log in with email, Google or GitHub to keep your record and your pieces in your account, use them on other devices, and use AI touch-up.",
            }),
          },
        ],
      },
      {
        title: t({ zh: "怎么玩", en: "How to play" }),
        items: [
          {
            question: t({
              zh: "怎么和朋友下一盘？",
              en: "How do I play a friend?",
            }),
            answer: t({
              zh: "在首页点「创建房间」，选好棋种、计时和执子，再把房间链接、房间号或二维码发给朋友。朋友打开链接就能坐到你对面，对手一坐下棋局就自动开始。也可以把房间公开到房间列表，等别人来下；别人还可以进房间围观。",
              en: "On the home page, tap “New room”, pick the game, the clock and your side, then send your friend the room link, the room code or the QR code. Opening the link puts them in the other seat, and the game starts as soon as they sit down. You can also list the room publicly and wait for someone to join; others can come in to watch.",
            }),
            more: "/",
          },
          {
            question: t({
              zh: "能和电脑下吗？电脑有多厉害？",
              en: "Can I play the computer? How strong is it?",
            }),
            answer: t({
              zh: "能。人机对战有新手、普通、高手、大师四个难度，中国象棋和国际象棋都能下，可以悔棋、要提示。没下完的那一盘会自动保存，下次回来接着下。电脑就在你的浏览器里思考，不用联网。",
              en: "Yes. There are four levels — Beginner, Normal, Expert and Master — for both chess and xiangqi, and you can take back moves and ask for hints. An unfinished game is saved, so you can come back to it later. The computer thinks right inside your browser, without the internet.",
            }),
            more: "/ai",
          },
          {
            question: t({
              zh: "完全不会下棋，能学吗？",
              en: "I’ve never played. Can I learn here?",
            }),
            answer: t({
              zh: "能。「学下棋」里有两门新手教程：中国象棋 19 步、国际象棋 20 步。两位小老师豆豆和米粒一步一步讲，每一步都有配音，中间有练习和小测验，最后和教学电脑下一盘，赢了就拿到毕业证书。",
              en: "Yes. “Learn” has two beginner courses: 19 steps for xiangqi and 20 for chess. Two little teachers, Doudou and Mili, explain each step out loud, with practice moves and quizzes along the way, and finish with a real game against a teaching computer — win it to get your certificate.",
            }),
            more: "/learn",
          },
          {
            question: t({
              zh: "能自己画棋子吗？",
              en: "Can I draw my own pieces?",
            }),
            answer: t({
              zh: "能。在棋子工坊里可以一笔一笔画出每一种棋子，贴上贴纸、换上叫声，也可以直接挑一套现成的角色棋子（森林、海洋、恐龙、喵喵、太空……）。下棋时，画好的棋子会像纸片立牌一样站在 3D 棋盘上。登录后还可以用 AI 把线稿润色成彩铅插画。",
              en: "Yes. In the Workshop you can draw every piece stroke by stroke, add stickers and pick their sounds — or choose a ready-made character set (forest, ocean, dinosaurs, cats, space…). In games, your pieces stand on the 3D board like paper cut-outs. Logged in, you can also have AI turn your sketch into a colored-pencil picture.",
            }),
            more: "/workshop",
          },
          {
            question: t({
              zh: "能装到手机上吗？没网能玩吗？",
              en: "Can I install it? Does it work offline?",
            }),
            answer: t({
              zh: "能。点首页或关于页的「安装到桌面」（或者 Chrome、Edge 里的「安装」），在 iPhone、iPad 的 Safari 里点「分享 → 添加到主屏幕」，它就像一个 App。打开过一次以后，人机对战和学过的教程没网也能玩；和朋友对弈的房间需要联网。",
              en: "Yes. Tap “Install the app” on the home or About page (or “Install” in Chrome or Edge), or “Share → Add to Home Screen” in Safari on iPhone and iPad, and it works like an app. After your first visit, games against the computer and the lessons you’ve opened work offline; rooms with friends need the internet.",
            }),
            more: "/about",
          },
        ],
      },
      {
        title: t({ zh: "规则", en: "Rules" }),
        items: [
          {
            question: t({
              zh: "中国象棋和国际象棋有什么不一样？",
              en: "How are xiangqi and chess different?",
            }),
            answer: t({
              zh: "中国象棋的棋盘是 9 条竖线、10 条横线，棋子走在交叉点上，中间隔着「楚河 汉界」；双方各有帅（将）、仕（士）、相（象）、马、车、炮、兵（卒），把对方的将帅将死或者困毙就赢。国际象棋的棋盘是 8×8 个格子，棋子走在格子里；双方各有王、后、车、象、马、兵，把对方的王将死就赢，无子可动又没被将军叫「逼和」，算和棋。",
              en: "Xiangqi is played on the points of a board with 9 lines by 10, split by a river in the middle; each side has a general, advisors, elephants, horses, chariots, cannons and soldiers, and you win by checkmating the other general or leaving it with no legal move. Chess is played on the 64 squares of an 8×8 board; each side has a king, a queen, rooks, bishops, knights and pawns, and you win by checkmate — a player with no legal move who isn’t in check is stalemated, which is a draw.",
            }),
            more: "/xiangqi-vs-chess",
          },
          {
            question: t({
              zh: "网站会帮我判断规则吗？",
              en: "Does the site check the rules for me?",
            }),
            answer: t({
              zh: "会。不合规则的棋走不出去，将军、将死、困毙（国际象棋是将死和逼和）都由程序判定；国际象棋的三次重复局面和五十回合规则会自动判和。在新手教程里走错了，小老师还会告诉你为什么不能这样走。",
              en: "Yes. Illegal moves can’t be played, and check, checkmate and stalemate are decided by the game; in chess, threefold repetition and the fifty-move rule are drawn automatically. In the lessons, the teachers also explain why a move isn’t allowed.",
            }),
            more: "/rules/xiangqi",
          },
        ],
      },
      {
        title: t({ zh: "小朋友和家长", en: "Kids & parents" }),
        items: [
          {
            question: t({
              zh: "适合小朋友吗？",
              en: "Is it good for kids?",
            }),
            answer: t({
              zh: "适合。画面是手绘的彩铅小人，教程用简单的话一步一步讲、每一步都有配音，从来没下过棋也能从头学起。和电脑下棋不需要联网，也不用和别人聊天。开房间时「公开到房间列表」默认是打开的，陌生人也能加入；关掉它，就只有拿到链接或房间号的人才能进来。房间里可以发快捷短语和文字（会过滤脏话和联系方式），建议小朋友和认识的人一起下。家长指南里有更多安全说明。",
              en: "Yes. Everything is drawn with colored pencils, and the lessons explain each step in simple words, out loud, so kids can start from zero. Playing the computer needs no internet and no chatting with anyone. A new room is shown in the public room list unless you switch off “Show in the room list”, and then only people with the link or room code can come in. Rooms have quick phrases and text chat (swear words and contact details are filtered), so we suggest kids play with people they know. Our parents' guide has the details.",
            }),
            more: "/for-parents",
          },
          {
            question: t({
              zh: "有可以打印的棋盘和棋子吗？",
              en: "Can I print a board and pieces?",
            }),
            answer: t({
              zh: "有。打印资料里有中国象棋和国际象棋的纸棋盘和棋子、春节版纸象棋、涂色页、空白棋子模板和可以写名字的证书，A4 和 Letter 两种尺寸，免费下载。",
              en: "Yes. Our printables include paper boards and pieces for xiangqi and chess, a Lunar New Year set, coloring pages, blank piece templates and certificates with a space for a name, in A4 and US Letter, free to download.",
            }),
            more: "/printables",
          },
          {
            question: t({
              zh: "支持哪些语言？",
              en: "Which languages does it support?",
            }),
            answer: t({
              zh: "英文和中文。页面右上角可以切换，中文页面的网址在 /zh 下面。英文界面里，象棋棋子上的汉字（帅、车、马……）会保留。",
              en: "English and Chinese. Switch at the top of the page; Chinese pages live under /zh. In English, the Chinese characters on xiangqi pieces (帅, 车, 马…) stay, as on a real set.",
            }),
          },
          {
            question: t({
              zh: "有问题怎么联系你们？",
              en: "How do I contact you?",
            }),
            answer: t({
              zh: "写信到 york@papergenerals.com；或者登录以后，在「意见反馈」里写张小纸条给我们，我们会在那里回复你。也可以在 GitHub（hehehai）或 X（@York_981）上公开联系作者。",
              en: "Email us at york@papergenerals.com, or log in and send us a note from “Feedback”; we reply right there. You can also reach the maker publicly on GitHub (hehehai) or X (@York_981).",
            }),
            more: "/feedback",
          },
        ],
      },
    ],
    moreLink: t({ zh: "去看看 →", en: "Take a look →" }),
    noteTitle: t({ zh: "还有问题？", en: "Still wondering?" }),
    note: t({
      zh: "写张小纸条告诉我们 ✎",
      en: "Pass us a little note ✎",
    }),
    feedback: t({ zh: "意见反馈", en: "Send feedback" }),
  },
} satisfies Dictionary;

export default faqPageContent;
