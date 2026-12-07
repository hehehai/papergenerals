import { type Dictionary, t } from "intlayer";

/**
 * /chess-strategy-for-beginners 国际象棋怎么赢——给新手的 10 个好习惯
 * (第五批, project threads/62.md). Positions: src/content/strategy.ts
 * (the ids of `figures`, `tries` and `groups` match it — tests). Every
 * 「这步好 / 赢一个子 / 照样赢」 was checked with Stockfish (record:
 * threads/62-files/engine.md). Opening advice is only summed up here and
 * linked to /openings/chess. Draft, to be reviewed.
 */
const chessStrategyPage = {
  key: "chess-strategy-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋怎么赢？新手必知的 10 个技巧",
        en: "How to Win at Chess: 10 Beginner Strategies",
      }),
      description: t({
        zh: "国际象棋（西洋棋）怎么下才能赢？给新手的 10 个策略：先看对方想干什么、别白送子、抢中心、出子、易位、找双攻、领先就兑子，附走棋前三问卡片和 4 道试一试。",
        en: "How to win at chess: 10 beginner strategies — spot your opponent's threats, stop giving away pieces, castle, find forks, trade when ahead. With 4 puzzles.",
      }),
      ogAlt: t({
        zh: "国际象棋新手策略：手绘棋盘上的局面图和走棋前三问",
        en: "Chess strategy for beginners: hand-drawn diagrams and three questions to ask before every move",
      }),
    },
    title: t({
      zh: "国际象棋怎么赢？给新手的 10 个好习惯",
      en: "How to Win at Chess: 10 Strategies for Beginners",
    }),
    lead: t({
      zh: "**把对方的王将死就赢了**，对方认输或者超时也算你赢。对新手来说，最可靠的赢法其实很朴素：**自己不白送子，对方白送的子吃掉。**下面是 10 个让孩子（和大人）多赢棋的好习惯，从每走一步前要想的三件事，讲到领先以后怎么把棋赢下来。每条都配了局面图或「试一试」棋盘，「走棋前想三件事」还能打印成一张小卡片，放在棋盘旁边。",
      en: "**You win a game of chess by checkmating the other king** — or when your opponent resigns or runs out of time. For beginners, the surest way there is simple: **stop giving pieces away, and take the ones your opponent gives you.** Here are 10 habits that help kids (and grown-ups) win more games, from the three questions to ask before every move to what to do once you're ahead. Each one comes with a diagram or a **Try it** board, and you can print the three questions on a small card to keep next to the board.",
    }),
    sections: [
      {
        id: "win",
        heading: t({
          zh: "国际象棋怎样才算赢？",
          en: "How do you win a game of chess?",
        }),
        paragraphs: [
          t({
            zh: "**对方的王被将军、而且怎么走都躲不掉，就是将死，你就赢了。**另外，对方认输，或者限时对局里对方的时间用完，也算你赢。完整的规则见[国际象棋规则](/rules/chess#check)。",
            en: "**You win when the other king is in check and has no legal way out — that's checkmate.** You also win if your opponent resigns, or runs out of time in a timed game. The full rules are on our [chess rules](/rules/chess#check) page.",
          }),
          t({
            zh: "新手的棋常常是这样分出输赢的：一方先白丢了一个子，另一方多了子，进攻的子比对方防守的子多，最后把王将死。所以下面大部分好习惯都和**子**有关：保住自己的子，赢下对方的子。",
            en: "A common story in beginners' games: one side drops a piece, the other side now has more attackers than there are defenders, and the king falls. That's why most of the habits below are about **pieces: keeping yours and winning theirs**.",
          }),
          t({
            zh: "常听到的「策略」和「战术」不是一回事：**策略**是长远的打算（子放在哪里、什么时候兑子），**战术**是几步之内就能赢东西的招数，比如双攻。白送子、漏看对方的招，这种大错（叫「漏着」）在新手的棋里最多见，所以先把它们改掉，是多赢棋最快的办法。",
            en: "You'll hear two words: **strategy** is your long-term plan (where your pieces should stand, when to trade), and **tactics** are short tricks that win something within a few moves, like a fork. Big mistakes that drop a piece or allow mate — **blunders** — are most common in beginners' games, so cutting them out is the fastest way to win more.",
          }),
        ],
      },
      {
        id: "tips",
        heading: t({
          zh: "新手最该记住哪 10 条？",
          en: "What are the 10 best chess tips for beginners?",
        }),
        paragraphs: [
          t({
            zh: "先看一遍清单，每条后面都有详细的讲解，点一下就能跳过去：",
            en: "Here is the whole list; each tip is explained further down the page (tap one to jump there):",
          }),
        ],
      },
      {
        id: "think",
        heading: t({
          zh: "每走一步之前要想什么？",
          en: "What should you think about before every move?",
        }),
        paragraphs: [
          t({
            zh: "**每走一步之前，花几秒钟问自己三个问题。**很多子是这样丢的：只顾着自己想走的棋，没看对方刚才那步想干什么。",
            en: "**Before every move, take a few seconds to ask yourself three questions.** Lots of pieces are lost because a player only thinks about their own plan and never asks what the opponent's last move was for.",
          }),
        ],
        after: [
          t({
            zh: "这三个问题里最要紧的是**将军、吃子、威胁**——这三种棋会逼对方马上应对，先看对方的，再看自己的。维基百科讲[漏着](https://en.wikipedia.org/wiki/Blunder_%28chess%29)的条目也这么说：新手犯大错，常常是因为没去想对方的将军、吃子和威胁。",
            en: "The heart of the three questions is **checks, captures and threats** — the moves that force a reply. Look for your opponent's first, then your own. Wikipedia's article on [blunders](https://en.wikipedia.org/wiki/Blunder_%28chess%29) says the same: beginners often blunder because they don't consider the opponent's checks, captures and threats.",
          }),
          t({
            zh: "上面这道题，就是[少儿国际象棋入门](/chess-for-kids#try)里那道底线杀，这回换你来防。没事的时候把王前面的一个兵推一格（比如 h3），给王留一个「透气孔」，就不容易被[底线杀](/checkmates/chess#back-rank-mate)了。一个就够：王前面的兵是王的保镖，别都推上去。英文把这样的兵步叫 luft，是德语「空气」的意思。",
            en: "That's the same back-rank mate as the puzzle on our [chess for kids](/chess-for-kids#try) page — this time you're the one defending. When you have a quiet moment, push one pawn in front of your king (h3, for example) to give it a square to breathe, and [back-rank mates](/checkmates/chess#back-rank-mate) lose their sting. One is enough — those pawns are your king's bodyguards. A move like this is called **luft** (German for “air”).",
          }),
        ],
      },
      {
        id: "safe",
        heading: t({
          zh: "怎样才能不白送子？",
          en: "How do you stop giving away pieces?",
        }),
        paragraphs: [
          t({
            zh: "**被对方攻击、又没有自己人保护的子，对方可以白吃。**手指离开棋子之前，看一眼：它走到的格子安全吗？有没有自己的子保护它？",
            en: "**A piece that is attacked and not guarded is called hanging: your opponent can take it for free.** Before you let go of a piece, check that the square is safe — or at least that one of your pieces guards it.",
          }),
        ],
        after: [
          t({
            zh: "**有保护也不一定安全。**用[棋子价值](/chess-piece-values)算一算：兵 1 分，马和象 3 分，车 5 分，后 9 分。如果来攻击的子比你的子便宜——兵打马、马打车——就算有保护，换完你还是亏。",
            en: "**Guarded isn't always safe.** Count with the [piece values](/chess-piece-values): pawn 1, knight and bishop 3, rook 5, queen 9. If the attacker is cheaper than your piece — a pawn attacking a knight, a knight attacking a rook — you lose points even when your piece is guarded.",
          }),
          t({
            zh: "一个子被好几个子同时攻击时，就数一数：攻击它的有几个，保护它的有几个。攻击的多，或者有更便宜的子在攻击，就把它挪走，或者再派一个子去保护。",
            en: "When several pieces attack one of yours, count: how many attackers, how many defenders? If there are more attackers, or a cheaper one, move the piece away or bring another guard.",
          }),
        ],
      },
      {
        id: "free",
        heading: t({
          zh: "怎样赢到对方的子？",
          en: "How do you win your opponent's pieces?",
        }),
        paragraphs: [
          t({
            zh: "**对方的子没人保护、你又能吃到，就吃掉它**——吃之前多问一句：它为什么是白给的？有时候「白给」的子是诱饵，比如著名的[勒加尔陷阱](/games/chess/legal-trap)，吃了大子的一方几步之后就被将死了。",
            en: "**When your opponent leaves a piece hanging, take it** — but first ask one more question: why is it free? Sometimes a “free” piece is bait, as in the famous [Légal Trap](/games/chess/legal-trap), where the side that grabs the queen is checkmated a few moves later.",
          }),
          t({
            zh: "白给的子最容易在你忙着应付对方威胁的时候被漏掉。所以每一步都把**所有能吃的子**看一遍，连棋盘另一头、一条长斜线尽头的子也别放过。",
            en: "Free pieces are easiest to miss when you're busy answering a threat. So on every move, look at **every capture you have**, even ones far away at the end of a long diagonal.",
          }),
        ],
      },
      {
        id: "start",
        heading: t({
          zh: "开局应该怎么走？",
          en: "How should you start a game?",
        }),
        paragraphs: [
          t({
            zh: "**开局做三件事：抢中心、把马和象走出来、王车易位。**[国际象棋开局](/openings/chess)那一页配图讲了每一条，还有新手常犯的错，这里只说最短的版本，和它为什么能帮你赢。",
            en: "**In the first moves, do three things: take the centre, bring out your knights and bishops, and castle.** Our [chess openings](/openings/chess) page explains each one with diagrams and common mistakes, so here is just the short version — and why it helps you win later.",
          }),
          t({
            zh: "**抢中心**：中间的子能走到的格子多。马在 d4 能跳 8 个格子，到了边上的 a4 只剩 4 个。所以书上常说「马在边上，没精打采」（英文是 a knight on the rim is dim）。",
            en: "**Take the centre**: pieces in the middle reach more squares. A knight on d4 can jump to eight squares; on the edge at a4, only four. That's why books say “a knight on the rim is dim”.",
          }),
        ],
        after: [
          t({
            zh: "**先出马和象**：每个子先走一次，朝着中间放；后先留在家里，免得被对方的小子追着跑、白白浪费步数。",
            en: "**Knights and bishops first**: move each one once and point it at the centre. Keep the queen at home for now, so the smaller pieces can't chase her around and win time.",
          }),
          t({
            zh: "**早点易位**：大多数对局里，[王车易位](/rules/chess/castling)都该早点走：它把王藏到角上、躲在兵后面，同时把车带到中间来。王一直留在中间，等中间的兵兑掉以后就很危险。",
            en: "**Castle early** — in most games, that is: [castling](/rules/chess/castling) tucks your king into a corner behind its pawns and brings a rook toward the middle. A king left in the centre gets into trouble once the middle pawns are traded.",
          }),
          t({
            zh: "想要一套完整的开局来练？[意大利开局](/openings/chess/italian-game)正好把这三件事都做到了。",
            en: "Want one complete opening to start with? The [Italian Game](/openings/chess/italian-game) does all three.",
          }),
        ],
      },
      {
        id: "team",
        heading: t({
          zh: "棋子怎样配合？",
          en: "How do you make your pieces work together?",
        }),
        paragraphs: [
          t({
            zh: "**一个子单打独斗很难赢，两个子盯着同一个格子就容易得多。**一个格子你攻击两次、对方只保护一次，通常你就能在那里吃到东西——前提是先吃的那个子不比它值钱（见上面算分的办法）。",
            en: "**One piece on its own rarely wins; two pieces aiming at the same square usually do.** If you attack a square twice and it is guarded only once, you can usually win something there — as long as the piece that captures first isn't worth more than what it takes.",
          }),
          t({
            zh: "常见的好搭档：后和象（或车）站在同一条线上，一个在前一个在后；两个车放在同一条没有兵的直线上；兵保护着中间的马，对方的小子就赶不走它。",
            en: "Partners to look for: a queen with a bishop or rook behind her on the same line; two rooks on the same open file (a file with no pawns); a pawn guarding a knight in the centre, so nothing cheap can chase it away.",
          }),
        ],
        after: [
          t({
            zh: "后单独走到 g7 会被王吃掉；有象在 b2 远远地保护，才变成将死。这就是配合。",
            en: "On g7 the queen alone would simply be taken by the king; with the bishop guarding her from b2, it's checkmate. That's teamwork.",
          }),
        ],
      },
      {
        id: "tactics",
        heading: t({
          zh: "怎样找到双攻这类战术？",
          en: "How do you spot forks and other tactics?",
        }),
        paragraphs: [
          t({
            zh: "**战术是几步之内就能赢东西的招数**：双攻（也叫捉双）一步同时攻击两个子，牵制（也叫钉住）让一个子不能走，串击逼大子让开、吃到后面的子。[国际象棋战术](/tactics/chess)那一页讲了最常见的七种。",
            en: "**A tactic is a short, forcing trick that wins something**: a fork attacks two things at once, a pin stops a piece from moving, a skewer makes a big piece step aside and wins the one behind it. Our [chess tactics](/tactics/chess) page shows the seven most common ones.",
          }),
          t({
            zh: "怎么找？先找**没人保护的子**和**王、后**这两个最好的目标，再看所有的将军：将军逼对方必须应，应完常常就有别的子挂在那里没人管。",
            en: "How do you find them? Look for **loose pieces** (nothing guards them) and for the **king and queen** — the best targets. Then look at every check: a check forces a reply, and after it something else is often left unguarded.",
          }),
        ],
        after: [
          t({
            zh: "黑方可以用兵把马吃回去，但用一个马换一个后，还是大赚。想多练：[双攻](/tactics/chess/fork)、[牵制](/tactics/chess/pin)，还有每天一道的[每日一题](/puzzles)。",
            en: "Black can take the knight back with a pawn, but a knight for a queen is still a great deal. For more practice: [the fork](/tactics/chess/fork), [the pin](/tactics/chess/pin), and a new [daily puzzle](/puzzles) every day.",
          }),
        ],
      },
      {
        id: "ahead",
        heading: t({
          zh: "领先以后怎么把棋赢下来？",
          en: "What should you do when you're ahead?",
        }),
        paragraphs: [
          t({
            zh: "**多了子，就找机会用同样价值的子去换。**每兑掉一对，你多出来的那个子就显得更重要，对方也少了能反击的子。落后的时候反过来：别兑子，找机会。",
            en: "**When you're ahead in material, trade pieces of equal value.** Each even trade makes your extra piece count for more and takes away pieces your opponent could fight back with. When you're behind, do the opposite: avoid trades and look for chances.",
          }),
        ],
        after: [
          t({
            zh: "兵别急着兑：兵走到底就能[升变](/rules/chess/promotion)成新的后。棋盘上的子少了以后，推一个兵去升变，再用练熟的杀法收官：[王后杀单王](/endgames/chess/king-and-queen)或者[车王杀单王](/endgames/chess/king-and-rook)。",
            en: "Don't be in a hurry to trade pawns: a pawn that reaches the far side can [promote](/rules/chess/promotion) to a new queen. Once the board is nearly empty, push a pawn to promote, then finish with a checkmate you've practised: [king and queen](/endgames/chess/king-and-queen) or [king and rook](/endgames/chess/king-and-rook) against a lone king.",
          }),
          t({
            zh: "大优势的时候还要当心[逼和](/rules/chess/stalemate)：对方的王没被将军、却一步棋也走不了，这盘就算和棋了，到手的胜利就飞了。",
            en: "And when you're far ahead, watch out for [stalemate](/rules/chess/stalemate): if the other side isn't in check but has no legal move, the game is a draw — and your win is gone.",
          }),
        ],
      },
      {
        id: "review",
        heading: t({
          zh: "下完一盘怎样进步最快？",
          en: "How do you get better after each game?",
        }),
        paragraphs: [
          t({
            zh: "**下完一盘，不管输赢，回头找到局势变了的那一步。**是哪个子没人保护？是不是漏看了一个将军？一盘棋记住一个教训就够了。",
            en: "**After each game, win or lose, go back and find the move where things changed.** Was a piece left hanging? Did you miss a check? One lesson per game is plenty.",
          }),
          t({
            zh: "在纸上谈兵[和电脑下棋](/ai)时可以悔棋，也可以要提示，用它们看看自己漏了什么。这一页上 4 个「试一试」棋盘下面都有「从这个局面和电脑接着下」，可以从那个局面开始练。",
            en: "When you [play the computer](/ai) on Paper Generals you can take moves back and ask for a hint — use them to see what you missed. Each of the four **Try it** boards on this page also has a link to keep playing that position against the computer.",
          }),
          t({
            zh: "看别人怎么赢也很有用：17 步的[歌剧院对局](/games/chess/opera-game)里，出子快、子与子配合得好的一方赢得多漂亮，一看就懂。",
            en: "Watching how others win helps too: in the 17-move [Opera Game](/games/chess/opera-game) you can see how quick development and pieces working together win a game.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接下来", en: "What next" }),
        paragraphs: [
          t({
            zh: "还不熟悉棋子怎么走：先上[国际象棋课](/learn/chess)，一共 20 小步，每步都有讲解和练习。",
            en: "Still learning how the pieces move? Take our [chess lesson](/learn/chess): 20 short steps, each with an explanation and a practice board.",
          }),
          t({
            zh: "想把这 10 条用起来：[和电脑下一盘](/ai)，每步之前都想想那三个问题；再做一道[每日一题](/puzzles)。",
            en: "Ready to use the 10 habits? [Play the computer](/ai) and ask the three questions before every move, then solve today's [daily puzzle](/puzzles).",
          }),
          t({
            zh: "想再学一点：[国际象棋开局](/openings/chess)、[国际象棋战术](/tactics/chess)、[基本杀法](/checkmates/chess)，也可以看看[保罗·莫菲的 3 条黄金开局法则](/players/paul-morphy)。带孩子学棋的家长，可以看[少儿国际象棋入门](/chess-for-kids)，再打印一张[规则速查表](/printables/chess-cheat-sheet)。",
            en: "Want to learn more? See [chess openings](/openings/chess), [chess tactics](/tactics/chess), [basic checkmates](/checkmates/chess), or [Paul Morphy's 3 golden opening rules](/players/paul-morphy). Parents teaching a child can read [chess for kids](/chess-for-kids) and print a [one-page cheat sheet](/printables/chess-cheat-sheet).",
          }),
        ],
      },
    ],
    /** The 10 tips (the 「10 条」 list), each pointing at its section. */
    tips: [
      {
        to: "think",
        title: t({
          zh: "每走一步前，先看对方想干什么",
          en: "Before every move, ask what your opponent wants",
        }),
        text: t({
          zh: "：将军、吃子、威胁。",
          en: ": checks, captures, threats.",
        }),
      },
      {
        to: "safe",
        title: t({
          zh: "别把子挂在那里白送",
          en: "Don't leave pieces hanging",
        }),
        text: t({
          zh: "：走完看一眼，别让哪个子没人保护、又被对方打着。",
          en: ": after each move, check that nothing is attacked and unguarded.",
        }),
      },
      {
        to: "free",
        title: t({
          zh: "对方白送的子要吃",
          en: "Take free pieces",
        }),
        text: t({
          zh: "，但先想想它为什么是白送的。",
          en: " — after asking why they're free.",
        }),
      },
      {
        to: "start",
        title: t({
          zh: "抢中心",
          en: "Fight for the centre",
        }),
        text: t({
          zh: "：用兵和子占住、盯住棋盘中间。",
          en: " with your pawns and pieces.",
        }),
      },
      {
        to: "start",
        title: t({
          zh: "先出马和象",
          en: "Bring out your knights and bishops",
        }),
        text: t({
          zh: "，后和车晚一点再动。",
          en: " before your queen and rooks.",
        }),
      },
      {
        to: "start",
        title: t({
          zh: "早点王车易位",
          en: "Castle early",
        }),
        text: t({
          zh: "，把王藏好。",
          en: " to keep your king safe.",
        }),
      },
      {
        to: "team",
        title: t({
          zh: "让棋子互相配合",
          en: "Make your pieces work together",
        }),
        text: t({
          zh: "：两个子打一个格子，比一个子强。",
          en: ": two attackers beat one defender.",
        }),
      },
      {
        to: "tactics",
        title: t({
          zh: "每步都找战术",
          en: "Look for forks, pins and other tactics",
        }),
        text: t({
          zh: "：双攻、牵制……自己的和对方的都要看。",
          en: " on every move — yours and theirs.",
        }),
      },
      {
        to: "ahead",
        title: t({
          zh: "领先了就等价兑子",
          en: "When you're ahead, trade pieces",
        }),
        text: t({
          zh: "，兵先留着，再用练熟的杀法收官。",
          en: " (keep your pawns) and finish with a checkmate you know.",
        }),
      },
      {
        to: "review",
        title: t({
          zh: "每盘棋都复盘",
          en: "Look back at every game",
        }),
        text: t({
          zh: "，找到局势变了的那一步。",
          en: " and find the move where it turned.",
        }),
      },
    ],
    /** The card of the three questions (printable on its own). */
    checklist: {
      title: t({ zh: "走棋前想三件事", en: "Think before you move" }),
      items: [
        t({
          zh: "**对方想干什么？**看对方刚走的那一步：是在将军、吃子，还是在威胁什么？",
          en: "**What does my opponent want?** Look at their last move: is it a check, a capture, or a threat?",
        }),
        t({
          zh: "**我这步安全吗？**走完以后，我有没有哪个子会被白吃——包括刚走的这一个？",
          en: "**Is my move safe?** After it, can any of my pieces be taken for free — including the one I'm moving?",
        }),
        t({
          zh: "**我能将军、吃子、威胁吗？**把能将军、能吃子的棋都看一遍，看着不可能的也别跳过。",
          en: "**Can I check, capture or threaten?** Look at every check and every capture you have, even the silly-looking ones.",
        }),
      ],
      footer: t({
        zh: "纸上谈兵 papergenerals.com · 家里和学校可以免费打印",
        en: "Paper Generals · papergenerals.com · free to print for home and school",
      }),
      print: t({ zh: "只打印这张卡片", en: "Print this card" }),
    },
    figures: {
      "strategy-hanging": {
        alt: t({
          zh: "局面图：白马在 e4，黑象从 b7 沿斜线攻击它，没有白子保护这匹马",
          en: "Diagram: a white knight on e4 attacked along the diagonal by the black bishop on b7, with no white piece guarding it",
        }),
        caption: t({
          zh: "**白给的子**：黑方走。b7 的象打着 e4 的马，没有白子保护它，黑方白赚一个马（3 分）。",
          en: "**Hanging**: Black to move. The bishop on b7 attacks the knight on e4 and nothing guards it — Black wins a knight (3 points) for free.",
        }),
      },
      "strategy-pawn-attack": {
        alt: t({
          zh: "局面图：白马在 e4，d3 的白兵保护它，但 d5 的黑兵攻击它",
          en: "Diagram: a white knight on e4 guarded by the pawn on d3 but attacked by the black pawn on d5",
        }),
        caption: t({
          zh: "**有保护也会亏**：黑方走。d3 的兵保护着马（蓝箭头），可攻击它的是 d5 的兵：兵吃马、兵吃回，黑方用 1 分换 3 分。",
          en: "**Guarded, but still lost**: Black to move. The d3 pawn guards the knight (blue arrow), but the attacker is the d5 pawn: pawn takes knight, pawn takes back, and Black has traded 1 point for 3.",
        }),
      },
      "strategy-knight-center": {
        alt: t({
          zh: "局面图：d4 的马能跳到 8 个格子，都用绿点标出来",
          en: "Diagram: a knight on d4 with its eight possible jumps marked by green dots",
        }),
        caption: t({
          zh: "马在中间的 d4：能跳到 8 个格子。",
          en: "A knight in the centre on d4: eight squares to jump to.",
        }),
      },
      "strategy-knight-rim": {
        alt: t({
          zh: "局面图：a4 的马只能跳到 4 个格子，用绿点标出来",
          en: "Diagram: a knight on a4 at the edge with only four possible jumps marked by green dots",
        }),
        caption: t({
          zh: "马在边上的 a4：只剩 4 个格子。",
          en: "A knight on the edge at a4: only four squares.",
        }),
      },
      "strategy-trade": {
        alt: t({
          zh: "局面图：白方多一个马，白后在 d1 对着 d8 的黑后",
          en: "Diagram: White is a knight up, and the white queen on d1 faces the black queen on d8",
        }),
        caption: t({
          zh: "白方多一个马。后吃后、车吃回（Qxd8 Rxd8）是一次等价交换：电脑认为兑后以后白方照样是赢棋，黑方却少了最厉害的进攻子。",
          en: "White is a knight up. Queen takes queen, rook takes back (Qxd8 Rxd8) is an even trade: the computer says White is still winning afterwards, and Black has lost its most dangerous attacker.",
        }),
      },
    },
    tries: {
      "strategy-try-threat": {
        heading: t({
          zh: "试一试：黑方想干什么？",
          en: "Try it: what does Black want?",
        }),
        intro: t({
          zh: "白方走。黑方刚把车从 f8 走到 e8（铅笔线）。先问第一个问题：这个车下一步想干什么？然后走一步棋挡住它。",
          en: "White to move. Black has just moved the rook from f8 to e8 (the pencil line). Ask question 1: what does that rook want to do next? Then play a move that stops it.",
        }),
        alt: t({
          zh: "试一试：白王在 g1，前面三个兵挡着；黑车刚走到 e8，白车在 b7",
          en: "Try it: the white king on g1 behind its three pawns, a black rook just arrived on e8, and a white rook on b7",
        }),
        hint: t({
          zh: "要是黑车走到 e1，白王能往哪儿躲？",
          en: "If the black rook lands on e1, where can the white king go?",
        }),
      },
      "strategy-try-free": {
        heading: t({
          zh: "试一试：哪个子是白送的？",
          en: "Try it: which piece is free?",
        }),
        intro: t({
          zh: "白方走。黑方刚把马跳到 c6（铅笔线），打你的后。别急着把后逃走——先把所有能吃的子看一遍：黑方有一个子是白送的。",
          en: "White to move. Black has just played the knight to c6 (the pencil line), attacking your queen. Don't just run away — first look at every capture you have: one of Black's pieces is free.",
        }),
        alt: t({
          zh: "试一试：白后在 d4 被 c6 的黑马攻击，d4 到 h8 的长斜线上一个子也没有",
          en: "Try it: the white queen on d4 attacked by the black knight on c6, with the long diagonal from d4 to h8 empty",
        }),
        hint: t({
          zh: "顺着后的斜线一直看到角上。",
          en: "Follow the queen's diagonal all the way to the corner.",
        }),
        praise: t({
          zh: "后躲开了马，还顺路白吃一个车（5 分）。电脑也认为这步远远好过别的走法。",
          en: "The queen escapes the knight and grabs a whole rook (5 points) on the way. The computer agrees it's far better than any other move.",
        }),
      },
      "strategy-try-team": {
        heading: t({
          zh: "试一试：后需要一个帮手",
          en: "Try it: the queen needs a friend",
        }),
        intro: t({
          zh: "白方走，一步将死。后单独去是不行的——哪个子能帮她？",
          en: "White to move and checkmate in one. The queen can't do it alone — which piece helps her?",
        }),
        alt: t({
          zh: "试一试：白后在 d4、白象在 b2，同在一条长斜线上；黑王在 g8",
          en: "Try it: the white queen on d4 and bishop on b2 on the same long diagonal, the black king on g8",
        }),
        hint: t({
          zh: "看 b2 的象那条长斜线一直通到哪里。",
          en: "See where the bishop's long diagonal from b2 leads.",
        }),
        praise: t({
          zh: "后贴着黑王，b2 的象在后面保护她，王吃不了她，也没地方躲。",
          en: "The queen lands right next to the king, the bishop on b2 guards her, and the king can neither take her nor escape.",
        }),
      },
      "strategy-try-fork": {
        heading: t({
          zh: "试一试：将军，顺手吃后",
          en: "Try it: check, then win the queen",
        }),
        intro: t({
          zh: "白方走。黑马刚在 d5 吃掉了你的象（铅笔线）。先别急着吃回来——找一步棋，同时将军、又打到黑后。",
          en: "White to move. Black's knight has just taken your bishop on d5 (the pencil line). Don't rush to take back — find the move that gives check and attacks the queen at the same time.",
        }),
        alt: t({
          zh: "试一试：白马在 g7，黑王在 d8，黑后在 c5，黑马刚在 d5 吃了白象",
          en: "Try it: a white knight on g7, the black king on d8, the black queen on c5, and a black knight that has just captured on d5",
        }),
        hint: t({
          zh: "g7 的马跳到哪里，既能将军，又能打到 c5？",
          en: "Where can the knight on g7 jump to check the king and hit c5 too?",
        }),
        praise: t({
          zh: "马跳到 e6 将军，同时打 c5 的后；王一走开，马就吃后。",
          en: "From e6 the knight checks the king and attacks the queen on c5; once the king steps away, the knight takes her.",
        }),
      },
    },
    /** Why each group of moves in 「黑方想干什么」 holds or fails (strategy.ts). */
    groups: {
      luft: t({
        zh: "王身边让出了一个格子，黑车再走到 e1 将军，王就能躲开，这就不是将死了。",
        en: "Your king now has a square to escape to, so ...Re1+ is no longer checkmate.",
      }),
      kingUp: t({
        zh: "王自己看住了 e1：黑车敢走过来，王就把它吃掉。",
        en: "The king now guards e1 itself: if the rook comes, the king takes it.",
      }),
      rookBack: t({
        zh: "车回到底线保护 e1：黑车走过来将军，白车就把它吃掉。",
        en: "Your rook is back guarding the back row: if ...Re1+, the rook takes it.",
      }),
      rookE7: t({
        zh: "白车走到 e7，正好被黑车吃掉，白白丢了一个车。",
        en: "On e7 the rook can simply be taken — a whole rook for nothing.",
      }),
      rookB8: t({
        zh: "车到 b8 将军，可黑车一吃就没了，白白丢了一个车。",
        en: "Rb8+ is a check, but the black rook just takes it — a whole rook for nothing.",
      }),
      mated: t({
        zh: "黑车走到 e1 将军，白王被自己的三个兵挡住，没地方躲——将死了。",
        en: "The rook goes to e1 with check, and the king is boxed in by its own three pawns — checkmate.",
      }),
    },
    /** 「黑方想干什么」's answer (the folded line under the board). */
    defendAnswer: t({
      zh: "黑方想走 **Re1** 底线杀。防法有好几种，电脑认为都一样好：挺一个王前的兵给王让个格子（h3、h4、g3、g4、f3、f4），王走 Kf1 自己看住 e1，或者车退回 Rb1 守住底线。拿不准的话，走 h3 就行。",
      en: "Black wants **...Re1**, a back-rank mate. Several moves stop it, and the computer rates them all about equal: push one of the king's pawns to give it a square (h3, h4, g3, g4, f3 or f4), play Kf1 so the king guards e1 itself, or bring the rook back with Rb1. If you're not sure which, h3 is a fine choice.",
    }),
    labels: {
      hint: t({ zh: "提示", en: "Hint" }),
      answer: t({ zh: "答案", en: "Answer" }),
      source: t({
        zh: "题目来自 lichess 开放题库（CC0）",
        en: "Puzzle from the lichess open database (CC0)",
      }),
    },
    quick: [
      {
        q: t({
          zh: "新手下国际象棋最好的策略是什么？",
          en: "What is the best chess strategy for beginners?",
        }),
        a: t({
          zh: "别白送子，对方白送的子吃掉。每走一步前，先看对方上一步在威胁什么，再看自己这步会不会让哪个子没人保护。",
          en: "Don't give pieces away, and take the ones your opponent gives you. Before every move, check what your opponent's last move threatens and whether your move leaves anything unguarded.",
        }),
      },
      {
        q: t({
          zh: "国际象棋有没有很快就能赢的办法？",
          en: "How can I win at chess fast?",
        }),
        a: t({
          zh: "对一个小心的对手，没有。学者杀法这类几步杀只有对方不防才成功；好好出子、等对方真的犯错更靠谱。怎么防学者杀法见[这一页](/checkmates/chess/scholars-mate)。",
          en: "Against a careful opponent, there's no shortcut. Quick mates like Scholar's Mate only work if the other side doesn't defend; developing your pieces and waiting for real mistakes works far more often. Here's [how to stop Scholar's Mate](/checkmates/chess/scholars-mate).",
        }),
      },
      {
        q: t({
          zh: "「将军、吃子、威胁」是什么意思？",
          en: "What are checks, captures and threats?",
        }),
        a: t({
          zh: "这是三种逼对方马上应对的棋。走棋前把它们都找一遍：先找对方的，再找自己的。",
          en: "The three kinds of forcing moves. Before you move, look for all of them — your opponent's first, then your own.",
        }),
      },
      {
        q: t({
          zh: "什么叫「白送子」（悬着的子）？",
          en: "What does “hanging” mean in chess?",
        }),
        a: t({
          zh: "一个子被对方攻击，又没有自己的子保护，对方就能白吃它，英文叫 hanging piece。走棋前看一眼：我有没有子悬着？对方有没有？更多叫法见[术语中英对照](/chess-terms#hanging-piece)。",
          en: "A hanging piece is attacked and not guarded, so your opponent can take it for free. More terms in our [chess glossary](/chess-terms#hanging-piece).",
        }),
      },
      {
        q: t({
          zh: "领先的时候要兑子吗？",
          en: "Should I trade pieces when I'm ahead?",
        }),
        a: t({
          zh: "一般要：等价交换会让你多出来的子更起作用。落后的时候反过来，尽量把子留在棋盘上。兵别急着兑，它们以后能升变。",
          en: "Usually, yes: even trades make your extra material count for more. When you're behind, try to keep pieces on the board. Keep your pawns, though — they can promote later.",
        }),
      },
      {
        q: t({
          zh: "策略和战术有什么区别？",
          en: "What is the difference between strategy and tactics?",
        }),
        a: t({
          zh: "策略是长远的打算，比如子放在哪里、什么时候兑子；战术是几步之内就赢东西的招数，比如双攻、牵制。",
          en: "Strategy is your long-term plan, like where your pieces belong and when to trade. Tactics are short forcing moves that win something right away, like forks and pins.",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default chessStrategyPage;
