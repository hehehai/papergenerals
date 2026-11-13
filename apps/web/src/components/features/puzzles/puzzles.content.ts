import { type Dictionary, insert, plural, t } from "intlayer";

/** 每日一题 (/puzzles): the page, the two puzzle cards, the record. */
const puzzlesPage = {
  key: "puzzles-page",
  content: {
    meta: {
      title: t({
        zh: "每日一题：象棋和国际象棋小谜题",
        en: "Daily chess & xiangqi puzzles, free",
      }),
      description: t({
        zh: "每天一道象棋题、一道国际象棋题：一步杀、吃子、两步杀，按星期安排难度。免费、不限次数、不用注册，走错了会告诉你为什么。",
        en: "A new xiangqi puzzle and a new chess puzzle every day: mate in one, win a piece, mate in two. Free, unlimited, no sign-up. Wrong moves are explained.",
      }),
      ogAlt: t({
        zh: "纸上谈兵的每日一题：象棋和国际象棋",
        en: "Paper Generals daily puzzles: xiangqi and chess",
      }),
    },
    title: t({ zh: "每日一题", en: "Daily puzzles" }),
    crumb: t({ zh: "每日一题", en: "Daily puzzles" }),
    lead: t({
      zh: "每天一道象棋题、一道国际象棋题，给小朋友和新手。**免费，不限次数，不用注册。**做完今天的，还可以接着做更多题。",
      en: "One xiangqi puzzle and one chess puzzle every day, for kids and beginners. **Free, as many as you like, no sign-up.** Finished today's? Keep going with more.",
    }),
    day: insert(
      t({
        zh: "{{date}}的题 · 每天北京时间早上 8 点（UTC 0 点）换新题",
        en: "Puzzles for {{date}} · new ones every day at 00:00 UTC",
      })
    ),
    record: {
      title: t({ zh: "我的记录", en: "My progress" }),
      streak: t({
        zh: plural({ other: "连续 {{count}} 天" }),
        en: plural({
          one: "{{count}}-day streak",
          other: "{{count}}-day streak",
        }),
      }),
      start: t({
        zh: "做对今天的一道题，连续天数就从 1 开始。",
        en: "Solve one of today's puzzles to start a streak.",
      }),
      today: t({ zh: "今天：", en: "Today:" }),
      total: t({
        zh: plural({ other: "一共做对 {{count}} 道题" }),
        en: plural({
          one: "{{count}} puzzle solved",
          other: "{{count}} puzzles solved",
        }),
      }),
      local: t({
        zh: "记录只存在这台设备上，不用注册。",
        en: "Your progress stays on this device. No sign-up needed.",
      }),
      done: t({ zh: "做对了", en: "solved" }),
      notYet: t({ zh: "还没做", en: "not yet" }),
    },
    variants: {
      xiangqi: t({ zh: "象棋", en: "Xiangqi" }),
      chess: t({ zh: "国际象棋", en: "Chess" }),
    },
    daily: {
      xiangqi: t({ zh: "今天的象棋题", en: "Today's xiangqi puzzle" }),
      chess: t({ zh: "今天的国际象棋题", en: "Today's chess puzzle" }),
    },
    practice: {
      xiangqi: t({ zh: "象棋练习题", en: "Xiangqi practice" }),
      chess: t({ zh: "国际象棋练习题", en: "Chess practice" }),
    },
    levels: {
      "1": t({ zh: "★ 一步杀", en: "★ Mate in one" }),
      "2": t({ zh: "★★ 吃子", en: "★★ Win a piece" }),
      "3": t({ zh: "★★★ 两步杀", en: "★★★ Mate in two" }),
    },
    goals: {
      "1": t({ zh: "一步将死对方", en: "checkmate in one move" }),
      "2": t({
        zh: "赢对方一个子（走一两步）",
        en: "win a piece (in one or two moves)",
      }),
      "3": t({ zh: "两步将死对方", en: "checkmate in two moves" }),
    },
    prompt: insert(
      t({ zh: "{{side}}先走，{{goal}}", en: "{{side}} to move: {{goal}}" })
    ),
    alt: insert(
      t({
        zh: "{{variant}}题目的局面：{{prompt}}",
        en: "{{variant}} puzzle position: {{prompt}}",
      })
    ),
    hintLabel: t({ zh: "提示", en: "Hint" }),
    answerLabel: t({ zh: "答案", en: "Answer" }),
    hints: {
      "1": t({
        zh: "先找出所有能将军的走法，再看哪一步让对方躲不开、挡不住、吃不掉。",
        en: "Find every move that gives check, then pick the one the king can't run from, block or capture.",
      }),
      "2": t({
        zh: "找一找没有保护的子，或者一步能同时攻击两个子的走法。",
        en: "Look for a piece nobody protects, or a move that attacks two things at once.",
      }),
      "3": t({
        zh: "第一步常常是将军或者堵住对方的路，逼对方只能那样应，第二步再将死。",
        en: "The first move often gives check or blocks an escape square, so there is only one reply. Then mate.",
      }),
    },
    more: t({ zh: "再来一题", en: "Another one!" }),
    finding: t({ zh: "正在找题…", en: "Finding one…" }),
    pickLevel: t({ zh: "换个难度：", en: "Pick a level:" }),
    backToday: t({ zh: "回到今天的题", en: "Back to today's puzzle" }),
    nice: t({
      zh: "做得好！还想做吗？",
      en: "Well done! Want another one?",
    }),
    source: {
      chess: insert(
        t({
          zh: "题目来自 lichess.org 的公开谜题库（CC0）：{{link}}",
          en: "From the lichess.org open puzzle database (CC0): {{link}}",
        })
      ),
      chessLink: insert(t({ zh: "第 {{id}} 号题", en: "puzzle {{id}}" })),
      xiangqi: t({
        zh: "题目由纸上谈兵的规则引擎摆出并检查。",
        en: "Set up and checked by Paper Generals' own rules engine.",
      }),
    },
    toc: {
      how: t({ zh: "怎么做题", en: "How it works" }),
      levels: t({ zh: "三个难度", en: "Three levels" }),
      sources: t({ zh: "题目从哪来", en: "Where the puzzles come from" }),
      record: t({ zh: "连续天数", en: "Streaks" }),
      parents: t({ zh: "给家长和老师", en: "For parents and teachers" }),
      embed: t({
        zh: "把每日一题放到你的网站",
        en: "Put the daily puzzle on your site",
      }),
    },
    embed: {
      code: {
        chess: t({ zh: "国际象棋题", en: "Chess puzzle" }),
        xiangqi: t({ zh: "象棋题", en: "Xiangqi puzzle" }),
      },
      iframeTitle: {
        chess: t({
          zh: "每日国际象棋题 · 纸上谈兵",
          en: "Daily chess puzzle · Paper Generals",
        }),
        xiangqi: t({
          zh: "每日象棋题 · 纸上谈兵",
          en: "Daily xiangqi puzzle · Paper Generals",
        }),
      },
      // The credit line under the iframe: these words, then the brand as
      // the link (lib/embed.ts).
      credit: t({ zh: "每日一题来自", en: "Daily puzzle by" }),
      copy: t({ zh: "复制代码", en: "Copy code" }),
      copyText: t({ zh: "复制", en: "Copy" }),
      copied: t({ zh: "已复制", en: "Copied" }),
    },
    sections: {
      how: [
        t({
          zh: "点一个棋子，再点它要去的地方。走对了，对方会应一步，你再接着走；最后一步将死对方，或者赢到一个子，就过关了。",
          en: "Tap a piece, then tap where it should go. If it's right, the other side answers and you play on; the last move checkmates, or wins a piece, and you're done.",
        }),
        t({
          zh: "走了不合规则的棋，棋盘会说出原因，比如「蹩马腿」「炮没有炮架」「这样会被将军」。走得合规则但不对，也会说一句，再退回去让你重来。",
          en: "Try a move the rules don't allow and the board tells you why — the horse is blocked, the cannon has no screen, your king would be in check. A legal move that isn't the answer is shown, explained and taken back.",
        }),
        t({
          zh: "实在想不出来，就点「看答案」，看一遍再自己走一次。也可以点「从这个局面和电脑接着下」，在[人机对战](/ai)里把这盘棋下完。右上角能换 3D 或 2D 棋盘。",
          en: "Stuck? Press “Show the answer”, watch it, then play it yourself. Or press “Play on from here against the computer” and finish the game in [Play vs computer](/ai). The switch in the corner changes between the 3D and the 2D board.",
        }),
      ],
      levels: [
        t({
          zh: "**★ 一步杀**：走一步就将死对方。适合刚学会规则的小朋友。",
          en: "**★ Mate in one**: one move and the game is over. Good for children who have just learned the rules.",
        }),
        t({
          zh: "**★★ 吃子**：走一两步，赢对方一个子，对方保不住。练习看清楚哪个子没人保护，哪一步能同时攻击两个子。",
          en: "**★★ Win a piece**: in one or two moves, win a piece the other side can't save. It trains your eye for unprotected pieces and double attacks.",
        }),
        t({
          zh: "**★★★ 两步杀**：先走一步逼住对方，对方怎么应都没用，再走一步将死。要多想一步。",
          en: "**★★★ Mate in two**: a first move that leaves the other side no way out, then mate. You have to think one move further.",
        }),
        t({
          zh: "每周这样排：**星期一、三、五一步杀，星期二、四吃子，星期六、日两步杀**（周末时间多，可以多想想）。所有人同一天看到同一道题；北京时间每天早上 8 点（也就是 UTC 0 点）换新题。",
          en: "The week goes like this: **mate in one on Monday, Wednesday and Friday, win a piece on Tuesday and Thursday, mate in two at the weekend** (more time to think). Everyone gets the same puzzles on the same day; they change at midnight UTC.",
        }),
        t({
          zh: "做完了还想做？点「再来一题」，会从同一个难度里挑一道你还没做过的；也可以换个难度。两种棋各有四百多道题，不限次数，全部免费。",
          en: "Want more? “Another one!” picks a puzzle of the same level that you haven't solved yet, or pick another level. There are over four hundred puzzles for each game — no limits, all free.",
        }),
      ],
      sources: [
        t({
          zh: "国际象棋题来自 [lichess.org 的公开谜题库](https://database.lichess.org/#puzzles)（CC0，谁都可以自由使用）。我们挑的是很多人做过、评价好、评分低的一步杀、两步杀和吃子题，每道题下面都写着它在 lichess 上的编号。",
          en: "The chess puzzles come from the [lichess.org open puzzle database](https://database.lichess.org/#puzzles) (CC0: free for anyone to use). We picked well-liked, low-rated puzzles that many people have played — mates in one and two, and ways to win a piece — and each one shows its lichess number.",
        }),
        t({
          zh: "象棋还没有这样的公开题库，所以题目是我们用自己的规则引擎摆出来的：先摆一个简单的残局，再让程序一步一步地检查。",
          en: "Xiangqi has no open library like that, so we make our own: our rules engine sets up a simple endgame and then checks it move by move.",
        }),
        t({
          zh: "不管是哪种棋，每道题都检查过：局面合法，每一步都合规则，最后真的将死对方或者赢到子；**每一步正确的走法只有一个**，也没有更快的赢法。所以孩子不会因为走了另一步好棋，却被说成「不对」。两步杀的最后一步，只要是将死，哪一步都算对。",
          en: "Every puzzle in both games has been checked: the position is legal, every move follows the rules, and the last move really mates or wins a piece. **Each step has only one right move**, and there is no faster win, so a child is never told “wrong” for another good move. On the last move of a mate in two, any mate counts.",
        }),
      ],
      record: [
        t({
          zh: "做对今天的题（象棋或国际象棋，一道就行），连续天数就多一天；哪天没做，就从头算。练习题会算进「一共做对」，但不算连续天数。先点了「看答案」（或者打开了答案）再走对的，不算做对。",
          en: "Solve one of today's puzzles (xiangqi or chess) and your streak grows by a day; miss a day and it starts again. Practice puzzles count towards your total, not the streak. Solving it after “Show the answer” (or opening the answer) doesn't count.",
        }),
        t({
          zh: "记录只存在这台设备的浏览器里，不用注册，也不会上传到我们的服务器。换一台设备，或者清除了浏览器数据，记录就没有了。",
          en: "Your progress is kept in this device's browser only: no sign-up, nothing sent to our server. On another device, or after clearing the browser's data, it starts fresh.",
        }),
      ],
      parents: [
        t({
          zh: "每天一道题，大约五分钟。可以和孩子一起看：先让孩子说说想怎么走、为什么，再动手。做错了不要紧，棋盘会告诉他原因。",
          en: "One puzzle a day takes about five minutes. Try it together: let your child say which move they want and why before touching the board. Mistakes are fine — the board explains them.",
        }),
        t({
          zh: "刚开始学的孩子，先看[象棋规则](/rules/xiangqi)或[国际象棋规则](/rules/chess)，或者跟着[象棋入门课](/learn/xiangqi)、[国际象棋入门课](/learn/chess)走一遍。想多练杀法，看[象棋基本杀法](/checkmates/xiangqi)。还可以[打印棋盘和棋子](/printables)，把题摆在纸上。更多建议见[少儿象棋入门](/xiangqi-for-kids)和[家长指南](/for-parents)。",
          en: "New to the game? Start with the [xiangqi rules](/rules/xiangqi) or the [chess rules](/rules/chess), or go through the [xiangqi lessons](/learn/xiangqi) and [chess lessons](/learn/chess). For more mates, see [basic xiangqi checkmates](/checkmates/xiangqi). You can also [print a board and pieces](/printables) and set the puzzles up on paper. More tips: [xiangqi for kids](/xiangqi-for-kids) and the [parents' guide](/for-parents).",
        }),
      ],
      embed: [
        t({
          zh: "棋社、学校、老师和家长的网站或博客，可以放一个每日一题的小窗口：每天自动换题，读者在你的页面里就能直接做，走错了一样会说原因，也能看答案。免费，不用注册，也不用告诉我们。",
          en: "Chess clubs, schools, teachers and parents can put a small daily puzzle box on their own site or blog. It changes by itself every day, and readers solve it right on your page — wrong moves are explained, and the answer is one tap away. Free, no sign-up, no need to ask us.",
        }),
        t({
          zh: "把下面的代码贴进网页的 HTML 里就行（博客后台一般叫「自定义 HTML」或「嵌入」）。小窗口用 2D 棋盘，不放广告，不用 cookie，也不记录读者做了哪些题；底部有一行「每日一题 · 纸上谈兵」的小链接，链回我们的网站。中文版把地址里的 /embed 换成 /zh/embed。",
          en: "Paste the code below into your page's HTML (in most blog editors: a “Custom HTML” or “Embed” block). The box uses a 2D board, shows no ads, sets no cookies, and doesn't track your readers or save what they solve. At the bottom is a small “Daily puzzle by Paper Generals” link back to us. For the Chinese version, change /embed to /zh/embed in the address.",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default puzzlesPage;
