import { type Dictionary, insert, plural, t } from "intlayer";

/** 每日一题 (/puzzles): the page, the two puzzle cards, the record. */
const puzzlesPage = {
  key: "puzzles-page",
  content: {
    meta: {
      title: t({
        zh: "每日一题：象棋和国际象棋小谜题",
        en: "Daily chess & xiangqi puzzles, free",
        ja: "チェス＆シャンチー毎日パズル",
      }),
      description: t({
        zh: "每天一道象棋题、一道国际象棋题：一步杀、吃子、两步杀，按星期安排难度。免费、不限次数、不用注册，走错了会告诉你为什么。",
        en: "A new xiangqi puzzle and a new chess puzzle every day: mate in one, win a piece, mate in two. Free, unlimited, no sign-up. Wrong moves are explained.",
        ja: "チェスとシャンチーの今日の詰み問題を毎日更新。1手詰み・駒得・2手詰みの3段階で、登録不要・無料・回数無制限。間違えても理由を丁寧に説明します。",
      }),
      ogAlt: t({
        zh: "纸上谈兵的每日一题：象棋和国际象棋",
        en: "Paper Generals daily puzzles: xiangqi and chess",
        ja: "Paper Generals の毎日パズル：チェスとシャンチー",
      }),
    },
    title: t({ zh: "每日一题", en: "Daily puzzles", ja: "今日の詰み問題" }),
    crumb: t({ zh: "每日一题", en: "Daily puzzles", ja: "毎日パズル" }),
    lead: t({
      zh: "每天一道象棋题、一道国际象棋题，给小朋友和新手。**免费，不限次数，不用注册。**做完今天的，还可以接着做更多题。",
      en: "One xiangqi puzzle and one chess puzzle every day, for kids and beginners. **Free, as many as you like, no sign-up.** Finished today's? Keep going with more.",
      ja: "お子さまや初心者向けに、シャンチーとチェスのパズルを毎日1問ずつ出題しています。**無料・回数無制限・登録不要です。**今日の問題を解き終えたら、さらに練習問題に挑戦できます。",
    }),
    day: insert(
      t({
        zh: "{{date}}的题 · 每天北京时间早上 8 点（UTC 0 点）换新题",
        en: "Puzzles for {{date}} · new ones every day at 00:00 UTC",
        ja: "{{date}}の問題 · 日本時間 毎朝9時（UTC 0時）に更新",
      })
    ),
    record: {
      title: t({ zh: "我的记录", en: "My progress", ja: "学習記録" }),
      streak: t({
        zh: plural({ other: "连续 {{count}} 天" }),
        en: plural({
          one: "{{count}}-day streak",
          other: "{{count}}-day streak",
        }),
        ja: plural({
          one: "{{count}}日連続",
          other: "{{count}}日連続",
        }),
      }),
      start: t({
        zh: "做对今天的一道题，连续天数就从 1 开始。",
        en: "Solve one of today's puzzles to start a streak.",
        ja: "今日の問題を1問解くと、連続記録が1日目からスタートします。",
      }),
      today: t({ zh: "今天：", en: "Today:", ja: "今日：" }),
      total: t({
        zh: plural({ other: "一共做对 {{count}} 道题" }),
        en: plural({
          one: "{{count}} puzzle solved",
          other: "{{count}} puzzles solved",
        }),
        ja: plural({
          one: "合計 {{count}} 問正解",
          other: "合計 {{count}} 問正解",
        }),
      }),
      local: t({
        zh: "记录只存在这台设备上，不用注册。",
        en: "Your progress stays on this device. No sign-up needed.",
        ja: "記録はこの端末にのみ保存されます。登録は不要です。",
      }),
      done: t({ zh: "做对了", en: "solved", ja: "クリア" }),
      notYet: t({ zh: "还没做", en: "not yet", ja: "未挑戦" }),
    },
    variants: {
      xiangqi: t({ zh: "象棋", en: "Xiangqi", ja: "シャンチー" }),
      chess: t({ zh: "国际象棋", en: "Chess", ja: "チェス" }),
    },
    daily: {
      xiangqi: t({
        zh: "今天的象棋题",
        en: "Today's xiangqi puzzle",
        ja: "今日のシャンチー問題",
      }),
      chess: t({
        zh: "今天的国际象棋题",
        en: "Today's chess puzzle",
        ja: "今日のチェス問題",
      }),
    },
    practice: {
      xiangqi: t({
        zh: "象棋练习题",
        en: "Xiangqi practice",
        ja: "シャンチー練習問題",
      }),
      chess: t({
        zh: "国际象棋练习题",
        en: "Chess practice",
        ja: "チェス練習問題",
      }),
    },
    levels: {
      "1": t({ zh: "★ 一步杀", en: "★ Mate in one", ja: "★ 1手詰み" }),
      "2": t({ zh: "★★ 吃子", en: "★★ Win a piece", ja: "★★ 駒得" }),
      "3": t({ zh: "★★★ 两步杀", en: "★★★ Mate in two", ja: "★★★ 2手詰み" }),
    },
    goals: {
      "1": t({
        zh: "一步将死对方",
        en: "checkmate in one move",
        ja: "1手で詰み（チェックメイト）",
      }),
      "2": t({
        zh: "赢对方一个子（走一两步）",
        en: "win a piece (in one or two moves)",
        ja: "1〜2手で相手の駒を1つ取る",
      }),
      "3": t({
        zh: "两步将死对方",
        en: "checkmate in two moves",
        ja: "2手で詰み（チェックメイト）",
      }),
    },
    prompt: insert(
      t({
        zh: "{{side}}先走，{{goal}}",
        en: "{{side}} to move: {{goal}}",
        ja: "{{side}}の手番：{{goal}}",
      })
    ),
    alt: insert(
      t({
        zh: "{{variant}}题目的局面：{{prompt}}",
        en: "{{variant}} puzzle position: {{prompt}}",
        ja: "{{variant}}パズルの局面：{{prompt}}",
      })
    ),
    hintLabel: t({ zh: "提示", en: "Hint", ja: "ヒント" }),
    answerLabel: t({ zh: "答案", en: "Answer", ja: "答え" }),
    hints: {
      "1": t({
        zh: "先找出所有能将军的走法，再看哪一步让对方躲不开、挡不住、吃不掉。",
        en: "Find every move that gives check, then pick the one the king can't run from, block or capture.",
        ja: "まずは王手になる手をすべて探し、相手が逃げられず、合駒もできず、取ることもできない手を見つけましょう。",
      }),
      "2": t({
        zh: "找一找没有保护的子，或者一步能同时攻击两个子的走法。",
        en: "Look for a piece nobody protects, or a move that attacks two things at once.",
        ja: "守られていない浮き駒や、1手で2つの駒を同時に狙える手を探してみましょう。",
      }),
      "3": t({
        zh: "第一步常常是将军或者堵住对方的路，逼对方只能那样应，第二步再将死。",
        en: "The first move often gives check or blocks an escape square, so there is only one reply. Then mate.",
        ja: "1手目で王手をかけたり逃げ道をふさいだりして相手の応手を絞り、2手目で詰みに導きます。",
      }),
    },
    more: t({ zh: "再来一题", en: "Another one!", ja: "もう1問挑戦" }),
    finding: t({
      zh: "正在找题…",
      en: "Finding one…",
      ja: "問題を探しています…",
    }),
    pickLevel: t({
      zh: "换个难度：",
      en: "Pick a level:",
      ja: "難易度を選ぶ：",
    }),
    backToday: t({
      zh: "回到今天的题",
      en: "Back to today's puzzle",
      ja: "今日の問題に戻る",
    }),
    nice: t({
      zh: "做得好！还想做吗？",
      en: "Well done! Want another one?",
      ja: "お見事です！もう1問解いてみますか？",
    }),
    source: {
      chess: insert(
        t({
          zh: "题目来自 lichess.org 的公开谜题库（CC0）：{{link}}",
          en: "From the lichess.org open puzzle database (CC0): {{link}}",
          ja: "lichess.org 公開パズルデータベース（CC0）より：{{link}}",
        })
      ),
      chessLink: insert(
        t({ zh: "第 {{id}} 号题", en: "puzzle {{id}}", ja: "問題 #{{id}}" })
      ),
      xiangqi: t({
        zh: "题目由纸上谈兵的规则引擎摆出并检查。",
        en: "Set up and checked by Paper Generals' own rules engine.",
        ja: "Paper Generals 独自のルールエンジンで作成・検証しています。",
      }),
    },
    toc: {
      how: t({ zh: "怎么做题", en: "How it works", ja: "解き方" }),
      levels: t({ zh: "三个难度", en: "Three levels", ja: "3つの難易度" }),
      sources: t({
        zh: "题目从哪来",
        en: "Where the puzzles come from",
        ja: "問題の出典と品質",
      }),
      record: t({ zh: "连续天数", en: "Streaks", ja: "連続記録" }),
      parents: t({
        zh: "给家长和老师",
        en: "For parents and teachers",
        ja: "保護者・先生の方へ",
      }),
      embed: t({
        zh: "把每日一题放到你的网站",
        en: "Put the daily puzzle on your site",
        ja: "自分のサイトに埋め込む",
      }),
    },
    embed: {
      code: {
        chess: t({ zh: "国际象棋题", en: "Chess puzzle", ja: "チェス問題" }),
        xiangqi: t({
          zh: "象棋题",
          en: "Xiangqi puzzle",
          ja: "シャンチー問題",
        }),
      },
      iframeTitle: {
        chess: t({
          zh: "每日国际象棋题 · 纸上谈兵",
          en: "Daily chess puzzle · Paper Generals",
          ja: "今日のチェス問題 · Paper Generals",
        }),
        xiangqi: t({
          zh: "每日象棋题 · 纸上谈兵",
          en: "Daily xiangqi puzzle · Paper Generals",
          ja: "今日のシャンチー問題 · Paper Generals",
        }),
      },
      // The credit line under the iframe: these words, then the brand as
      // the link (lib/embed.ts).
      credit: t({
        zh: "每日一题来自",
        en: "Daily puzzle by",
        ja: "毎日パズル提供：",
      }),
      copy: t({ zh: "复制代码", en: "Copy code", ja: "コードをコピー" }),
      copyText: t({ zh: "复制", en: "Copy", ja: "コピー" }),
      copied: t({ zh: "已复制", en: "Copied", ja: "コピーしました" }),
    },
    sections: {
      how: [
        t({
          zh: "点一个棋子，再点它要去的地方。走对了，对方会应一步，你再接着走；最后一步将死对方，或者赢到一个子，就过关了。",
          en: "Tap a piece, then tap where it should go. If it's right, the other side answers and you play on; the last move checkmates, or wins a piece, and you're done.",
          ja: "動かしたい駒をタップし、進みたいマスをタップします。正解すると相手が応手してくるので続けて指し、最後に詰み（チェックメイト）または駒得を決めればクリアです。",
        }),
        t({
          zh: "走了不合规则的棋，棋盘会说出原因，比如「蹩马腿」「炮没有炮架」「这样会被将军」。走得合规则但不对，也会说一句，再退回去让你重来。",
          en: "Try a move the rules don't allow and the board tells you why — the horse is blocked, the cannon has no screen, your king would be in check. A legal move that isn't the answer is shown, explained and taken back.",
          ja: "ルールに反する手を指した場合は、「馬の足が塞がっている」「砲の台がない」「王手になってしまう」など理由を盤面が教えてくれます。ルール上は指せても不正解の手は、ひと言ヒントを出してから元の局面に戻します。",
        }),
        t({
          zh: "实在想不出来，就点「看答案」，看一遍再自己走一次。也可以点「从这个局面和电脑接着下」，在[人机对战](/ai)里把这盘棋下完。右上角能换 3D 或 2D 棋盘。",
          en: "Stuck? Press “Show the answer”, watch it, then play it yourself. Or press “Play on from here against the computer” and finish the game in [Play vs computer](/ai). The switch in the corner changes between the 3D and the 2D board.",
          ja: "どうしても思いつかないときは「答えを見る」で確認してから、もう一度自分で指してみましょう。「この局面からAIと続きを指す」を押せば、[AI対戦](/ai)でそのまま最後まで対局できます。右上のスイッチで3D盤と2D盤を切り替えられます。",
        }),
      ],
      levels: [
        t({
          zh: "**★ 一步杀**：走一步就将死对方。适合刚学会规则的小朋友。",
          en: "**★ Mate in one**: one move and the game is over. Good for children who have just learned the rules.",
          ja: "**★ 1手詰み**：1手でチェックメイトになります。ルールを覚えたばかりのお子さまにおすすめです。",
        }),
        t({
          zh: "**★★ 吃子**：走一两步，赢对方一个子，对方保不住。练习看清楚哪个子没人保护，哪一步能同时攻击两个子。",
          en: "**★★ Win a piece**: in one or two moves, win a piece the other side can't save. It trains your eye for unprotected pieces and double attacks.",
          ja: "**★★ 駒得**：1〜2手で相手の駒を確実に取ります。守られていない駒や、両取りの筋を見つける目が養われます。",
        }),
        t({
          zh: "**★★★ 两步杀**：先走一步逼住对方，对方怎么应都没用，再走一步将死。要多想一步。",
          en: "**★★★ Mate in two**: a first move that leaves the other side no way out, then mate. You have to think one move further.",
          ja: "**★★★ 2手詰み**：1手目で相手を追い込み、どんな応手をされても次の1手で詰ませます。1手先を読む練習になります。",
        }),
        t({
          zh: "每周这样排：**星期一、三、五一步杀，星期二、四吃子，星期六、日两步杀**（周末时间多，可以多想想）。所有人同一天看到同一道题；北京时间每天早上 8 点（也就是 UTC 0 点）换新题。",
          en: "The week goes like this: **mate in one on Monday, Wednesday and Friday, win a piece on Tuesday and Thursday, mate in two at the weekend** (more time to think). Everyone gets the same puzzles on the same day; they change at midnight UTC.",
          ja: "曜日ごとのスケジュールは、**月・水・金が1手詰み、火・木が駒得、土・日が2手詰み**（週末はじっくり考える日）です。同じ日には全員に同じ問題が出題され、日本時間の毎朝9時（UTC 0時）に切り替わります。",
        }),
        t({
          zh: "做完了还想做？点「再来一题」，会从同一个难度里挑一道你还没做过的；也可以换个难度。两种棋各有四百多道题，不限次数，全部免费。",
          en: "Want more? “Another one!” picks a puzzle of the same level that you haven't solved yet, or pick another level. There are over four hundred puzzles for each game — no limits, all free.",
          ja: "もっと解きたいときは「もう1問挑戦」を押すと、同じ難易度からまだ解いていない問題が出ます。難易度の切り替えも自由です。チェス・シャンチーそれぞれ400問以上あり、すべて無料で回数無制限です。",
        }),
      ],
      sources: [
        t({
          zh: "国际象棋题来自 [lichess.org 的公开谜题库](https://database.lichess.org/#puzzles)（CC0，谁都可以自由使用）。我们挑的是很多人做过、评价好、评分低的一步杀、两步杀和吃子题，每道题下面都写着它在 lichess 上的编号。",
          en: "The chess puzzles come from the [lichess.org open puzzle database](https://database.lichess.org/#puzzles) (CC0: free for anyone to use). We picked well-liked, low-rated puzzles that many people have played — mates in one and two, and ways to win a piece — and each one shows its lichess number.",
          ja: "チェスの問題は [lichess.org の公開パズルデータベース](https://database.lichess.org/#puzzles)（CC0・自由利用可）を使用しています。多くの人に解かれて評価が高く、入門者向けの1手詰み・2手詰み・駒得問題を厳選し、各問題の下に lichess の問題番号を明記しています。",
        }),
        t({
          zh: "象棋还没有这样的公开题库，所以题目是我们用自己的规则引擎摆出来的：先摆一个简单的残局，再让程序一步一步地检查。",
          en: "Xiangqi has no open library like that, so we make our own: our rules engine sets up a simple endgame and then checks it move by move.",
          ja: "シャンチーには同種の公開データベースがないため、当サイト独自のルールエンジンでシンプルな終盤局面を作成し、1手ずつ検証して出題しています。",
        }),
        t({
          zh: "不管是哪种棋，每道题都检查过：局面合法，每一步都合规则，最后真的将死对方或者赢到子；**每一步正确的走法只有一个**，也没有更快的赢法。所以孩子不会因为走了另一步好棋，却被说成「不对」。两步杀的最后一步，只要是将死，哪一步都算对。",
          en: "Every puzzle in both games has been checked: the position is legal, every move follows the rules, and the last move really mates or wins a piece. **Each step has only one right move**, and there is no faster win, so a child is never told “wrong” for another good move. On the last move of a mate in two, any mate counts.",
          ja: "どちらのゲームも、局面の合法性・手順の正当性・本当に詰みや駒得になるかを全問チェックしています。**各ステップの正解はただ1つだけ**で、より短い勝ち筋もないため、別の良い手を指したのに不正解と言われることはありません（2手詰めの最終手は、詰みになる手であればどれでも正解となります）。",
        }),
      ],
      record: [
        t({
          zh: "做对今天的题（象棋或国际象棋，一道就行），连续天数就多一天；哪天没做，就从头算。练习题会算进「一共做对」，但不算连续天数。先点了「看答案」（或者打开了答案）再走对的，不算做对。",
          en: "Solve one of today's puzzles (xiangqi or chess) and your streak grows by a day; miss a day and it starts again. Practice puzzles count towards your total, not the streak. Solving it after “Show the answer” (or opening the answer) doesn't count.",
          ja: "今日の問題（シャンチーかチェスのどちらか1問）を正解すると連続記録が1日増え、1日休むとリセットされます。練習問題は「合計正解数」に加算されますが、連続記録には含まれません。「答えを見る」を開いたあとに正解した場合はカウントされません。",
        }),
        t({
          zh: "记录只存在这台设备的浏览器里，不用注册，也不会上传到我们的服务器。换一台设备，或者清除了浏览器数据，记录就没有了。",
          en: "Your progress is kept in this device's browser only: no sign-up, nothing sent to our server. On another device, or after clearing the browser's data, it starts fresh.",
          ja: "記録はこの端末のブラウザ内にのみ保存され、登録もサーバーへの送信もありません。別の端末を使ったり、ブラウザのデータを消去したりすると最初からになります。",
        }),
      ],
      parents: [
        t({
          zh: "每天一道题，大约五分钟。可以和孩子一起看：先让孩子说说想怎么走、为什么，再动手。做错了不要紧，棋盘会告诉他原因。",
          en: "One puzzle a day takes about five minutes. Try it together: let your child say which move they want and why before touching the board. Mistakes are fine — the board explains them.",
          ja: "1日1問、目安は5分ほどです。ぜひ親子で一緒に取り組んでみてください。駒を動かす前に「どこに動かしたいか」「なぜそう思うか」を聞いてあげると効果的です。間違えても盤面が理由を説明してくれます。",
        }),
        t({
          zh: "刚开始学的孩子，先看[象棋规则](/rules/xiangqi)或[国际象棋规则](/rules/chess)，或者跟着[象棋入门课](/learn/xiangqi)、[国际象棋入门课](/learn/chess)走一遍。想多练杀法，看[象棋基本杀法](/checkmates/xiangqi)。还可以[打印棋盘和棋子](/printables)，把题摆在纸上。更多建议见[少儿象棋入门](/xiangqi-for-kids)和[家长指南](/for-parents)。",
          en: "New to the game? Start with the [xiangqi rules](/rules/xiangqi) or the [chess rules](/rules/chess), or go through the [xiangqi lessons](/learn/xiangqi) and [chess lessons](/learn/chess). For more mates, see [basic xiangqi checkmates](/checkmates/xiangqi). You can also [print a board and pieces](/printables) and set the puzzles up on paper. More tips: [xiangqi for kids](/xiangqi-for-kids) and the [parents' guide](/for-parents).",
          ja: "始めたばかりのお子さまは、[シャンチーのルール](/rules/xiangqi)や[チェスのルール](/rules/chess)、または[シャンチー入門レッスン](/learn/xiangqi)・[チェス入門レッスン](/learn/chess)から始めるのがおすすめです。詰みの形をもっと練習したい場合は[シャンチーの基本詰み](/checkmates/xiangqi)もご覧ください。[盤と駒の印刷素材](/printables)を使って紙の上で並べることもできます。詳しくは[子どものためのシャンチー入門](/xiangqi-for-kids)と[保護者ガイド](/for-parents)をご覧ください。",
        }),
      ],
      embed: [
        t({
          zh: "棋社、学校、老师和家长的网站或博客，可以放一个每日一题的小窗口：每天自动换题，读者在你的页面里就能直接做，走错了一样会说原因，也能看答案。免费，不用注册，也不用告诉我们。",
          en: "Chess clubs, schools, teachers and parents can put a small daily puzzle box on their own site or blog. It changes by itself every day, and readers solve it right on your page — wrong moves are explained, and the answer is one tap away. Free, no sign-up, no need to ask us.",
          ja: "チェスクラブ・学校・先生・保護者のブログやWebサイトに、毎日パズルの小さなウィジェットを埋め込めます。問題は毎日自動で切り替わり、読者はあなたのページ上でそのまま解けます。誤答の理由説明や答えの表示にも対応。無料・登録不要・連絡不要でお使いいただけます。",
        }),
        t({
          zh: "把下面的代码贴进网页的 HTML 里就行（博客后台一般叫「自定义 HTML」或「嵌入」）。小窗口用 2D 棋盘，不放广告，不用 cookie，也不记录读者做了哪些题；底部有一行「每日一题 · 纸上谈兵」的小链接，链回我们的网站。中文版把地址里的 /embed 换成 /zh/embed。",
          en: "Paste the code below into your page's HTML (in most blog editors: a “Custom HTML” or “Embed” block). The box uses a 2D board, shows no ads, sets no cookies, and doesn't track your readers or save what they solve. At the bottom is a small “Daily puzzle by Paper Generals” link back to us. For the Chinese version, change /embed to /zh/embed in the address.",
          ja: "下のコードをページのHTML（「カスタムHTML」や「埋め込み」ブロックなど）に貼り付けるだけです。ウィジェットは2D盤面で、広告なし・Cookie不使用・閲覧者の行動追跡も一切行いません。下部に当サイトへの小さなクレジットリンクが入ります。日本語版にするにはURLの /embed を /ja/embed に変更してください。",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default puzzlesPage;
