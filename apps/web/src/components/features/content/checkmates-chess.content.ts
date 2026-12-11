import { type Dictionary, t } from "intlayer";

/**
 * /checkmates/chess 国际象棋基本杀法 (docs/内容页开发.md §7). `patterns` are
 * in the order of src/content/checkmates/chess.ts (the test checks the ids).
 * Pictures are the puzzle's mate seen in a mirror; the puzzles are White to
 * move and mate in one, one answer each (tested). Names and definitions
 * follow en.wikipedia 「Checkmate pattern」, 「Smothered mate」, 「Boden's
 * Mate」, 「Légal Trap」. Draft, to be reviewed (threads/33.md).
 */
const checkmatesChessPage = {
  key: "checkmates-chess-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋基本杀法 10 招：闷杀、底线杀",
        en: "How to Checkmate: 10 Checkmate Patterns",
        ja: "チェスの基本詰み筋10選（問題つき）",
      }),
      description: t({
        zh: "国际象棋（西洋棋）新手必会的 10 种杀法：底线杀、梯子杀、闷杀、阿拉伯杀、勒加尔杀等，每招一张图、一道「试一试」，还讲清将死和逼和的区别。",
        en: "Ten checkmate patterns for beginners: back rank, ladder, smothered, Arabian, Anastasia's and Légal's mate, each with a puzzle, plus checkmate vs stalemate.",
        ja: "チェス初心者が最初に覚えるべき基本チェックメイト10選。バックランクメイト・ラダーメイト・スマザードメイトなどを図解と1手詰み問題で解説します。",
      }),
      ogAlt: t({
        zh: "国际象棋基本杀法：手绘棋盘上的闷杀",
        en: "Chess checkmate patterns: a smothered mate on a hand-drawn board",
        ja: "チェスの基本詰み筋：手描き盤でのスマザードメイト",
      }),
    },
    title: t({
      zh: "国际象棋基本杀法 10 招",
      en: "How to Checkmate: 10 Patterns",
      ja: "チェスの基本詰み筋10選",
    }),
    lead: t({
      zh: "国际象棋（台湾叫西洋棋）里，**将死**就是王被将军、而且怎么走都解不了围；将死对方的王，这盘棋就赢了。将死不是碰运气：几个子摆成固定的样子，王就逃不掉了。这些样子叫**杀法**。下面 10 招从最简单的讲起，每招一张图、几句话和一道「**试一试**」：白方走一步，就能将死黑方。最后还有一节讲**将死和逼和**的区别，那是新手最容易丢掉胜利的地方。",
      en: "**Checkmate** means the king is attacked and has no legal way out, and it wins the game. It isn't luck: when a few pieces stand in the right shape, the king has nowhere to go. These shapes are called **checkmate patterns**. Here are ten, from the easiest up, each with a diagram, a few sentences and a **Try it** puzzle: White to move and checkmate in one. At the end, a section on **checkmate vs stalemate** — the place where beginners most often throw a win away.",
      ja: "**チェックメイト（詰み）**とは、キングがチェックされてどう指しても防げない状態です。実戦では定番の**詰み筋（メイトパターン）**を知っていると一瞬で見つけられます。やさしい順に10種類を図解と「**試してみよう**」（白先1手詰み）つきで紹介し、最後に**チェックメイトとステイルメイトの違い**も解説します。",
    }),
    intro: {
      heading: t({
        zh: "什么是将死？",
        en: "What is checkmate?",
        ja: "チェックメイトとは？",
      }),
      paragraphs: [
        t({
          zh: "**将死**：对方的王被将军，而且怎么走都解不了围——王走不开，中间挡不住，将军的子也吃不掉。将死了，这盘棋就赢了。还不熟悉规则？先看[国际象棋规则](/rules/chess#check)。",
          en: "**Checkmate** means the enemy king is in check and nothing helps: it can't step away, nothing can block, and the checking piece can't be captured. Checkmate wins the game. New to the rules? Read [how to play chess](/rules/chess#check) first.",
          ja: "**チェックメイト**は、相手キングへのチェックを「逃げる・合駒する・攻撃駒を取る」のどれでも防げない状態で、その場で勝ちが決まります。基本ルールの確認は[チェスのルール](/rules/chess#check)へ。",
        }),
        t({
          zh: "每一招都是**几个子一起合作**：一个子将军，别的子把王的退路堵住。有时候堵路的竟然是对方**自己的子**。看图时，先找将军的那个子，再一格一格看王为什么跑不掉。",
          en: "Every pattern is **teamwork**: one piece gives check, the others close the king's escape squares. Sometimes the blockers are the defender's **own pieces**. When you look at a diagram, find the checking piece first, then go round the king square by square and ask why it can't run.",
          ja: "どの詰み筋も**複数の駒の連携**です。1枚がチェックし、他の駒が逃げ道を塞ぎます（相手自身の駒が邪魔になることも）。図を見たら、まずチェックしている駒、次に逃げ道を塞ぐ駒を確認しましょう。",
        }),
        t({
          zh: "图里**橙色圈**是进攻的子，**红叉**是王想逃却逃不到的格子，**蓝色圈**是帮倒忙、挡住自家王的子。每张图都是下面那道题答案的「镜子里的样子」（左右翻过来），所以看了图还要自己想一想。",
          en: "In the diagrams, **orange rings** mark the attackers, **red crosses** the squares the king can't escape to, and **blue rings** the defender's own pieces that get in its way. Each diagram is the puzzle's answer seen in a mirror (left and right swapped) — so you still have to think!",
          ja: "図の**橙丸**は攻め駒、**赤×**はキングが逃げられないマス、**青丸**は自玉の邪魔をしている味方の駒です。図は問題の答えを左右反転した形なので、自分の頭で考えて指してみてください。",
        }),
      ],
    },
    patterns: [
      {
        id: "queen-kiss-mate",
        name: t({
          zh: "王后贴脸杀",
          en: "The Queen Kiss",
          ja: "クイーンの密着メイト",
        }),
        other: t({
          zh: "后贴着王，自己的王在后面撑腰",
          en: "also called the kiss of death",
          ja: "キングの後ろ盾つきでクイーンが密着",
        }),
        paragraphs: [
          t({
            zh: "**后走到对方王的正前方，紧贴着它；自己的王站在后的后面保护后。**后一下子看住王身边所有的格子，王又不能吃后，因为后有保护。",
            en: "**The queen moves right up against the enemy king, and your own king stands behind the queen to protect it.** The queen covers every square around the king, and the king can't take her because she is protected.",
            ja: "**クイーンが相手キングの正面に密着し、自分のキングが後ろからクイーンを守ります。**クイーンが周囲の逃げ道をすべて塞ぎ、守られているため取られません。",
          }),
          t({
            zh: "这是孩子们最先学会的杀法：只要对方的王被赶到边上，你的王又走得过来，后贴上去就赢了。[王后杀单王](/endgames/chess/king-and-queen)讲的就是怎么用后把王一步步赶到边上。",
            en: "This is usually the first mate children learn: once the enemy king is pushed to the edge and your king can come close, the queen steps in and it's over. Our [king and queen checkmate](/endgames/chess/king-and-queen) guide shows how to drive the king to the edge with a queen, step by step.",
            ja: "子どもが最初に覚える定番の形です。相手キングを端へ追い込む手順は[クイーンとキングの詰み](/endgames/chess/king-and-queen)で詳しく解説しています。",
          }),
        ],
        mistake: t({
          zh: "后贴上去以前，先看看有没有保护。没有保护的后贴到王脸上，王会直接把后吃掉。",
          en: "Before the queen steps in, check that she is protected. An unprotected queen next to the king simply gets captured.",
          ja: "密着させる前に、クイーンに味方の守りがあるか必ず確認しましょう。守りがないとキングに取られます。",
        }),
        figureAlt: t({
          zh: "王后贴脸杀：白后贴在黑王前面，白王在白后后面保护它，黑王身边的格子都打了叉",
          en: "The Queen Kiss: the white queen right in front of the black king, protected by the white king behind her; the king's escape squares are crossed out",
          ja: "クイーンの密着メイト：白キングの守りで黒キングの正面に密着する白クイーン、逃げ道に×印",
        }),
        tryAlt: t({
          zh: "试一试：黑王在底线，白王站在黑王对面隔一格，白后在远处",
          en: "Puzzle: the black king on the back row, the white king two squares in front of it, the white queen far away",
          ja: "問題：最終段の黒キング、1マス空けて向かい合う白キング、遠くの白クイーン",
        }),
        tryHint: t({
          zh: "让后斜着走过来，停在两个王的中间。",
          en: "Bring the queen diagonally to the square between the two kings.",
          ja: "クイーンを斜めに動かして、2つのキングの間のマスへ進めましょう。",
        }),
      },
      {
        id: "back-rank-mate",
        name: t({
          zh: "底线杀",
          en: "Back-Rank Mate",
          ja: "バックランクメイト",
        }),
        other: t({
          zh: "王被自己的兵关在最后一排",
          en: "the king locked in behind its own pawns",
          ja: "自分のポーンに閉じ込められる底段の詰み",
        }),
        paragraphs: [
          t({
            zh: "**车（或者后）冲到对方的最后一排（底线）将军，对方的王被自己前面的三个兵挡住，往前走不了。**底线上左右两边的格子也被车看住，王哪里都去不了。",
            en: "**A rook (or queen) reaches the enemy's back row — the back rank — and gives check, while the king is shut in by its own three pawns in front of it.** The rook also covers the squares to the left and right along that row, so the king has nowhere at all to go.",
            ja: "**ルーク（またはクイーン）が相手の最終段でチェックし、相手キングは自分のポーン3枚に前を塞がれて逃げられません。**左右もルークが抑えているため詰みです。",
          }),
          t({
            zh: "高手的对局里也常常出现底线杀。防它的办法很简单：没事的时候，把王前面的一个兵往前推一格（比如 h 兵），给王留一个「透气孔」。[歌剧院对局](/games/chess/opera-game)的最后一步，也是车在底线将死对方。",
            en: "Back-rank mates happen even in strong players' games. The cure is simple: when you have a quiet moment, push one of the pawns in front of your king one square (the h-pawn, for example) to give the king a little window — a *luft*. [The Opera Game](/games/chess/opera-game) also ends with a rook mate on the back row.",
            ja: "上級者の対局でも頻出します。対策は簡単で、余裕があるときにキング前のポーンを1つ突いて「逃げ道（ルフト）」を作ることです。[オペラ・ゲーム](/games/chess/opera-game)の終局もこの系統です。",
          }),
        ],
        mistake: t({
          zh: "对方要是有一个子能挡在车和王中间，或者能吃掉这个车，就不是底线杀。下棋前先数一数：对方的底线有谁在守？",
          en: "If the defender can put a piece between the rook and the king, or capture the rook, it isn't mate. Before you go for it, count who is guarding the back row.",
          ja: "間に合駒ができる駒や、ルークを取れる駒が相手にいないか、最終段の守りを数えてから狙いましょう。",
        }),
        figureAlt: t({
          zh: "底线杀：白车在黑方底线将军，黑王前面是自己的三个兵，左右两格打了叉",
          en: "Back-rank mate: a white rook checks on Black's back row; the black king is boxed in by its three pawns, the squares beside it crossed out",
          ja: "バックランクメイト：黒の最終段でチェックする白ルーク、自陣ポーン3枚に塞がれた黒キング",
        }),
        tryAlt: t({
          zh: "试一试：黑王在王翼，前面三个兵没动过，白车在自己的底线",
          en: "Puzzle: the black king castled behind three unmoved pawns, a white rook on White's back row",
          ja: "問題：3枚のポーンの後ろにキャスリングした黒キング、自陣最終段の白ルーク",
        }),
        tryHint: t({
          zh: "看看哪一条竖线一路通到黑方底线。",
          en: "Find a file that runs all the way to Black's back row.",
          ja: "黒の最終段までまっすぐ開いている縦列（ファイル）を探しましょう。",
        }),
      },
      {
        id: "ladder-mate",
        name: t({
          zh: "梯子杀",
          en: "Ladder Mate",
          ja: "ラダーメイト（はしご詰み）",
        }),
        other: t({
          zh: "两个车轮流，一排一排往上爬",
          en: "two rooks taking turns, one row at a time",
          ja: "2枚のルークが1段ずつ追い詰める",
        }),
        paragraphs: [
          t({
            zh: "**一个车看住一整排，另一个车在它前面一排将军。**王不能往后退（那一排被第一个车看住），往前已经是边线，左右又都在将军的那一排上，只能认输。",
            en: "**One rook guards a whole row while the other gives check on the row in front of it.** The king can't step back (that row is guarded by the first rook), there is no row beyond the edge, and sideways is still on the checking row — so it's mate.",
            ja: "**1枚のルークが横1段を丸ごと封鎖し、もう1枚のルークがその1段奥からチェックします。**キングは戻れず横にも逃げられないため詰みです。",
          }),
          t({
            zh: "王还在棋盘中间的时候也能用：两个车轮流往前将军，一个守住一排，另一个再往前一排，像爬梯子一样把王赶到边上，所以英文叫它 ladder mate（梯子杀）。",
            en: "It also works when the king starts in the middle: the two rooks take turns, one guarding a row while the other checks one row further on, climbing the board like a ladder until the king reaches the edge. Some people call it the lawnmower mate.",
            ja: "キングが中央にいても、2枚のルークが交互にチェックして1段ずつ端へ追い込めます。はしごを登るように進むためラダーメイトと呼ばれます。",
          }),
        ],
        mistake: t({
          zh: "两个车要离王远一点。车要是走到王旁边，又没有别的子保护，王会把它吃掉。",
          en: "Keep both rooks away from the king. A rook that lands next to the king with nothing protecting it gets captured.",
          ja: "ルークが相手キングの隣に着くときは、守りがないと取られるので距離を保ちましょう。",
        }),
        figureAlt: t({
          zh: "梯子杀：一个白车看住第七排，另一个白车在第八排将军，黑王在底线中间",
          en: "Ladder mate: one white rook guards the seventh row, the other checks on the eighth; the black king is in the middle of the back row",
          ja: "ラダーメイト：7段目を封鎖する白ルークと8段目でチェックする白ルーク、最終段中央の黒キング",
        }),
        tryAlt: t({
          zh: "试一试：一个白车已经在第七排，另一个在白方的角上",
          en: "Puzzle: one white rook already on the seventh row, the other in White's corner",
          ja: "問題：7段目に白ルーク1枚、白陣の隅にもう1枚の白ルーク",
        }),
        tryHint: t({
          zh: "第七排已经守住了，把另一个车送到第八排。",
          en: "The seventh row is already guarded; send the other rook to the eighth.",
          ja: "7段目は封鎖済み。もう1枚のルークを8段目へ送りましょう。",
        }),
      },
      {
        id: "king-and-rook-mate",
        name: t({
          zh: "王车杀王",
          en: "King and Rook Mate",
          ja: "ルークとキングの詰み",
        }),
        other: t({
          zh: "只剩一个车，也能将死",
          en: "one rook is enough",
          ja: "ルーク1枚でも確実に詰ませられる",
        }),
        paragraphs: [
          t({
            zh: "**对方的王在边线上，你的王在它正对面隔一格；车沿着边线将军。**王往前的三个格子被你的王看住，边线上左右两格被车看住。",
            en: "**The enemy king is on the edge, your king stands right opposite it with one square between them, and the rook checks along the edge.** Your king covers the three squares in front of the enemy king; the rook covers the edge itself.",
            ja: "**相手キングが端におり、自分のキングが1マス空けて正面に向かい合い、ルークが端の段からチェックします。**前の3マスを自玉が、端の段をルークが封鎖します。",
          }),
          t({
            zh: "只剩王和一个车的时候，一定能赢，可要先把对方的王赶到边上。怎么赶？我们专门写了一页[王车杀王：盒子法](/endgames/chess/king-and-rook)，一步一步教，还能直接和电脑练。",
            en: "With only a king and a rook left you can always win — but first you have to drive the enemy king to the edge. How? Our [king and rook checkmate](/endgames/chess/king-and-rook) guide teaches the “box” method step by step, and you can practise it against the computer.",
            ja: "キングとルークだけでも必ず勝てます。端へ追い込む手順は[ルークとキングの詰み（ボックス法）](/endgames/chess/king-and-rook)で学べます。",
          }),
        ],
        mistake: t({
          zh: "两个王要正对着。王要是斜着错开一格，对方的王就能从旁边溜出去，车将军也没用。",
          en: "The kings must face each other squarely. If yours is one file off, the enemy king slips out to the side and the check does nothing.",
          ja: "2つのキングが正面に向かい合っている（オポジション）ことが条件です。1列ずれると横へ逃げられます。",
        }),
        figureAlt: t({
          zh: "王车杀王：黑王在底线，白王在它正对面隔一格，白车沿底线将军",
          en: "King and rook mate: the black king on the back row, the white king right opposite with a square between, the white rook checking along the back row",
          ja: "ルークとキングの詰み：最終段の黒キングと向かい合う白キング、最終段からチェックする白ルーク",
        }),
        tryAlt: t({
          zh: "试一试：两个王正对着，白车在另一边的角上",
          en: "Puzzle: the two kings face each other; the white rook waits in the far corner",
          ja: "問題：向かい合う両キング、遠くの隅にいる白ルーク",
        }),
        tryHint: t({
          zh: "车沿着竖线一路走到底。",
          en: "Run the rook straight up its file to the back row.",
          ja: "ルークを縦列に沿って一気に最終段まで走らせましょう。",
        }),
      },
      {
        id: "smothered-mate",
        name: t({
          zh: "闷杀",
          en: "Smothered Mate",
          ja: "スマザードメイト（窒息詰み）",
        }),
        other: t({
          zh: "马跳进来，王被自己人闷住",
          en: "a knight, and a king buried by its own pieces",
          ja: "味方に囲まれたキングをナイトが詰ます",
        }),
        paragraphs: [
          t({
            zh: "**王在角上，身边的格子全被自己的子占满；马跳过去将军。**马会跳，挡不住；王动不了，跑不掉。只要马没人能吃，就将死了。",
            en: "**The king sits in the corner with every square around it filled by its own pieces, and a knight jumps in with check.** A knight's check can't be blocked, and the king can't move. If nobody can take the knight, it's mate.",
            ja: "**隅のキングが周囲を味方の駒で完全に塞がれた状態へ、ナイトが跳んでチェックします。**ナイトのチェックは合駒できず、キングも動けないため、ナイトを取れなければ詰みです。",
          }),
          t({
            zh: "闷杀最常出现在角上，因为角上只要三个子就能把王围住。早在 1497 年西班牙人卢塞纳写的棋书里，就已经有这种杀法。",
            en: "It is most often seen in the corner, because there only three pieces are needed to surround the king. The idea appears as early as Lucena's chess book, printed in Spain in 1497.",
            ja: "隅は3マス塞ぐだけで囲えるため最も起きやすい場所です。1497年のルセナの棋書にも登場する古典的な手筋です。",
          }),
        ],
        mistake: t({
          zh: "王身边只要还留着一个空格，或者有子能吃掉马，就不是闷杀。",
          en: "One free square next to the king, or a piece that can take the knight, and it isn't a smothered mate.",
          ja: "キングの隣に空きマスが1つでもあるか、ナイトを取れる駒があれば成立しません。",
        }),
        figureAlt: t({
          zh: "闷杀：黑王在角上，被自己的车和两个兵围住，白马跳到旁边将军",
          en: "Smothered mate: the black king in the corner, surrounded by its own rook and two pawns, checked by a white knight",
          ja: "スマザードメイト：隅で自陣のルークとポーン2枚に囲まれ、白ナイトに詰まされた黒キング",
        }),
        tryAlt: t({
          zh: "试一试：黑王在角上，身边是自己的车和兵，白马在不远处",
          en: "Puzzle: the black king in the corner next to its own rook and pawns, a white knight nearby",
          ja: "問題：隅で自陣のルークとポーンに囲まれた黒キング、近くの白ナイト",
        }),
        tryHint: t({
          zh: "找一个马能跳到、又能将军的格子。",
          en: "Find a square the knight can reach that also gives check.",
          ja: "ナイトが跳べてチェックになるマスを探しましょう。",
        }),
      },
      {
        id: "arabian-mate",
        name: t({ zh: "阿拉伯杀", en: "Arabian Mate", ja: "アラビアンメイト" }),
        other: t({
          zh: "车和马在角上配合",
          en: "rook and knight in the corner",
          ja: "隅でのルークとナイトの連携",
        }),
        paragraphs: [
          t({
            zh: "**王在角上；车贴着王将军，马站在离王斜着两格的地方，一边保护车，一边看住王的另一个退路。**",
            en: "**The king is in the corner; the rook gives check right next to it, and the knight stands two squares away diagonally, protecting the rook and covering the king's last escape square.**",
            ja: "**隅のキングにルークが密着してチェックし、斜め2マス離れたナイトがルークを守りつつ最後の逃げ道も塞ぎます。**",
          }),
          t({
            zh: "它是最古老的杀法之一：古代阿拉伯人的棋书里就写过它。那时候的棋没有今天的后和象，车和马是最强的子，所以车马配合特别重要。",
            en: "It is one of the oldest patterns of all: it is already described in ancient Arabic chess manuscripts. Back then the game had no modern queen or bishop, so the rook and the knight were the strongest pieces and their teamwork mattered most.",
            ja: "古代アラビアの棋書にも記された最古級の詰み筋です。現代のクイーンがなかった時代、ルークとナイトの連携は最重要でした。",
          }),
        ],
        mistake: t({
          zh: "马的位置差一格都不行：马必须同时保护车，又看住王旁边的那个格子。",
          en: "The knight has to be on exactly the right square: it must protect the rook and cover the square beside the king at the same time.",
          ja: "ナイトは「ルークの守り」と「キング横の封鎖」の両方を担う正確な位置にいる必要があります。",
        }),
        figureAlt: t({
          zh: "阿拉伯杀：黑王在角上，白车贴着它将军，白马在斜着两格的地方保护白车",
          en: "Arabian mate: the black king in the corner, a white rook checking next to it, a white knight two squares away diagonally protecting the rook",
          ja: "アラビアンメイト：隅の黒キングの隣でチェックする白ルーク、斜め2マスから支える白ナイト",
        }),
        tryAlt: t({
          zh: "试一试：黑王在角上，白马已经就位，白车在第七排的另一头",
          en: "Puzzle: the black king in the corner, the white knight already in place, a white rook at the other end of the seventh row",
          ja: "問題：隅の黒キング、配置済みの白ナイト、7段目の反対側にいる白ルーク",
        }),
        tryHint: t({
          zh: "车沿着第七排一路走过去，贴到王身边。",
          en: "Slide the rook along the seventh row right up to the king.",
          ja: "ルークを7段目に沿って黒キングの隣まで滑らせましょう。",
        }),
      },
      {
        id: "anastasias-mate",
        name: t({
          zh: "阿纳斯塔西娅杀",
          en: "Anastasia's Mate",
          ja: "アナスタシアメイト",
        }),
        other: t({
          zh: "马把王关在边上，车来将军",
          en: "a knight pins the king to the edge, a rook finishes",
          ja: "ナイトが端へ釘付け、ルークがとどめ",
        }),
        paragraphs: [
          t({
            zh: "**王在棋盘边上，旁边是自己的一个兵；马在不远处看住王往外逃的两个格子；车从边线那一竖排将军。**",
            en: "**The king is on the edge of the board next to one of its own pawns; a knight a little way off covers the two squares it could flee to; a rook gives check down the edge file.**",
            ja: "**端にいるキングの横に自陣ポーンがあり、ナイトが外への逃げ道2マスを抑え、ルークが端の縦列からチェックします。**",
          }),
          t({
            zh: "这个名字来自一本 1803 年的德国小说《阿纳斯塔西娅与国际象棋》。实战里，常常先送掉一个后或车，把边线打开，再用车将死。",
            en: "The name comes from a German novel of 1803, *Anastasia und das Schachspiel*. In real games the edge file is often opened first by sacrificing a queen or rook there.",
            ja: "1803年のドイツ小説『アナスタシアとチェス』が名前の由来です。実戦ではクイーンやルークを捨てて端の列を開ける筋がよく出ます。",
          }),
        ],
        mistake: t({
          zh: "马要看住的是王斜对角上、离开边线的那两个格子。马站错了，王就从那里溜走。",
          en: "The knight must cover the two diagonal squares that lead away from the edge. Put it elsewhere and the king walks out there.",
          ja: "ナイトは端から離れる斜めの2マスを正確に抑えている必要があります。",
        }),
        figureAlt: t({
          zh: "阿纳斯塔西娅杀：黑王在边线上，旁边是自己的兵，白马看住它的退路，白车沿边线将军",
          en: "Anastasia's mate: the black king on the edge beside its own pawn, a white knight covering its escape, a white rook checking down the edge file",
          ja: "アナスタシアメイト：端で自陣ポーンの隣にいる黒キング、逃げ道を抑える白ナイト、端列からチェックする白ルーク",
        }),
        tryAlt: t({
          zh: "试一试：黑王在边线上，白马已经就位，白车在棋盘中间",
          en: "Puzzle: the black king on the edge, the white knight already in place, a white rook in the middle of the board",
          ja: "問題：端の黒キング、配置済みの白ナイト、盤中央の白ルーク",
        }),
        tryHint: t({
          zh: "车横着走到王所在的那条边线上。",
          en: "Move the rook sideways onto the king's edge file.",
          ja: "ルークを横へ動かし、黒キングのいる端の列からチェックしましょう。",
        }),
      },
      {
        id: "opera-mate",
        name: t({ zh: "歌剧院杀", en: "Opera Mate", ja: "オペラメイト" }),
        other: t({
          zh: "车在底线将军，远处的象撑腰",
          en: "a rook on the back row, backed by a bishop from afar",
          ja: "底段のルークを遠くのビショップが支える",
        }),
        paragraphs: [
          t({
            zh: "**车冲到底线、贴着王将军；远处的象斜着保护这个车，同时看住王正前方的格子。**王的另一边被自己的子挡住。",
            en: "**A rook lands on the back row right next to the king with check, and a bishop far away protects it along a diagonal while covering the square in front of the king.** The king's other side is blocked by its own pieces.",
            ja: "**ルークが最終段でキングの隣へ入ってチェックし、遠くのビショップが斜めからルークを守りつつキング前のマスも塞ぎます。**",
          }),
          t({
            zh: "名字来自 1858 年莫菲在巴黎歌剧院包厢里下的那盘[歌剧院对局](/games/chess/opera-game)：最后一步就是这个样子。它和底线杀很像，只是车靠的不是对方的兵，而是自己的象。",
            en: "It takes its name from [the Opera Game](/games/chess/opera-game), played by Paul Morphy in a box at the Paris opera in 1858, which ends exactly like this. It is a cousin of the back-rank mate, but the rook is held up by a bishop instead.",
            ja: "1858年にポール・モーフィーがパリで指した[オペラ・ゲーム](/games/chess/opera-game)の終局が由来です。",
          }),
        ],
        mistake: t({
          zh: "车在王身边，没有象保护就会被王吃掉。先确认象的斜线是通的。",
          en: "Next to the king, the rook gets captured unless the bishop protects it. Make sure the bishop's diagonal is open first.",
          ja: "ビショップの斜めラインが遮られていると、ルークをキングに取られてしまいます。",
        }),
        figureAlt: t({
          zh: "歌剧院杀：白车在黑方底线贴着黑王将军，远处的白象斜着保护它",
          en: "Opera mate: a white rook checks next to the black king on its back row, protected by a distant white bishop",
          ja: "オペラメイト：黒の最終段で密着チェックする白ルークと、遠くの斜めから支える白ビショップ",
        }),
        tryAlt: t({
          zh: "试一试：白象已经在斜线上，白车在白方底线",
          en: "Puzzle: the white bishop already on its diagonal, the white rook on White's back row",
          ja: "問題：斜めラインに配置済みの白ビショップ、白陣最終段の白ルーク",
        }),
        tryHint: t({
          zh: "象已经守着那个格子了，让车冲上去。",
          en: "The bishop already guards the square — send the rook up.",
          ja: "ビショップがすでにそのマスを守っています。ルークを一気に上げましょう。",
        }),
      },
      {
        id: "bodens-mate",
        name: t({ zh: "博登杀", en: "Boden's Mate", ja: "ボーデンメイト" }),
        other: t({
          zh: "两个象交叉将死",
          en: "two bishops on crossing diagonals",
          ja: "2枚のビショップの交差する斜め攻撃",
        }),
        paragraphs: [
          t({
            zh: "**两个象从两条交叉的斜线上一起围住王：一个将军，另一个看住王的退路。**王身边剩下的格子，被它自己的车和马占着。",
            en: "**Two bishops on crossing diagonals trap the king together: one gives check, the other covers its escape.** The remaining squares around the king are taken by its own rook and knight.",
            ja: "**2枚のビショップが交差する2本の斜めラインでキングを挟み撃ちにします。**残りの逃げ道は自陣のルークやナイトが塞いでいます。",
          }),
          t({
            zh: "常见于向后翼易位（长易位）以后的王。名字来自英国棋手博登：1853 年他在伦敦用这招赢了一盘，不过更早的 1844 年就有人这样将死过。",
            en: "It usually catches a king that has castled queenside. It is named after the English player Samuel Boden, who won with it in London in 1853 — though it had already appeared in a game in 1844.",
            ja: "クイーン側へキャスリングしたキングに決まりやすい形です。1853年のロンドンでの対局にちなみ、英国棋士ボーデンの名がつきました。",
          }),
        ],
        mistake: t({
          zh: "两个象的斜线中间不能有子挡着。还要看看将军的象会不会被吃掉。",
          en: "Nothing may stand on either bishop's diagonal. And check that the checking bishop can't simply be captured.",
          ja: "両ビショップの斜めラインに障害物がなく、チェックするビショップが取られないか確認しましょう。",
        }),
        figureAlt: t({
          zh: "博登杀：黑王在后翼，两个白象从交叉的斜线上围住它，黑车和黑马挡住了它的退路",
          en: "Boden's mate: the black king on the queenside, two white bishops on crossing diagonals, the black rook and knight blocking its escape",
          ja: "ボーデンメイト：クイーン側の黒キングを2本の斜めラインで詰ます白ビショップ2枚",
        }),
        tryAlt: t({
          zh: "试一试：黑王长易位到了后翼，一个白象已经看住斜线，另一个白象在棋盘中间",
          en: "Puzzle: the black king castled queenside, one white bishop already on its diagonal, the other in the middle of the board",
          ja: "問題：クイーン側へキャスリングした黒キング、斜めに構える白ビショップ1枚と盤中央のもう1枚",
        }),
        tryHint: t({
          zh: "另一个象斜着冲到棋盘边上去将军。",
          en: "Send the other bishop diagonally to the edge of the board to check.",
          ja: "もう1枚のビショップを斜めに盤端まで飛ばしてチェックしましょう。",
        }),
      },
      {
        id: "legals-mate",
        name: t({ zh: "勒加尔杀", en: "Légal's Mate", ja: "レガルメイト" }),
        other: t({
          zh: "送掉后，用三个小子将死",
          en: "give up the queen, mate with three minor pieces",
          ja: "クイーンを捨て、小駒3枚で詰ます",
        }),
        paragraphs: [
          t({
            zh: "**一个象将军把王赶出来，两个马跟上：一个将军，另一个守住剩下的退路。**这时候对方虽然多一个后，却已经输了。",
            en: "**A bishop's check drives the king out, then two knights finish: one gives check, the other covers the last escape squares.** The defender is a whole queen up — and lost.",
            ja: "**ビショップのチェックでキングを引っ張り出し、2枚のナイトが協力して詰ませます。**相手はクイーン得でもその場で負けです。",
          }),
          t({
            zh: "它来自一个有名的开局陷阱：白方故意让黑方吃掉自己的后，黑方一贪吃，就被这三个子将死。这是 18 世纪巴黎的一位高手勒加尔的故事，详细的过程见[勒加尔陷阱](/games/chess/legal-trap)。",
            en: "It comes from a famous opening trap: White lets Black capture the queen, and if Black grabs it, these three pieces mate. The story belongs to Légal, a strong player in 18th-century Paris; see [Légal's trap](/games/chess/legal-trap) for the whole thing.",
            ja: "18世紀パリの名手レガルにちなむ有名な序盤の罠です。詳しい手順は[レガルの罠](/games/chess/legal-trap)をご覧ください。",
          }),
        ],
        mistake: t({
          zh: "这招只在对方吃了后、又让王走出来的时候才成立。别在真实对局里随便送后，先算清楚。",
          en: "It only works if the defender takes the queen and the king walks out. Don't throw your queen away in a real game without counting first.",
          ja: "相手がクイーンを取ってキングが出てきた場合のみ成立します。実戦では読み切ってから仕掛けましょう。",
        }),
        figureAlt: t({
          zh: "勒加尔杀：黑王被赶到第七排，白象和两个白马把它围住，黑方的后和象挡住了自己的王",
          en: "Légal's mate: the black king driven up to the seventh row, surrounded by a white bishop and two white knights; Black's own queen and bishop block it in",
          ja: "レガルメイト：7段目へ出た黒キングを白ビショップと白ナイト2枚で囲む形",
        }),
        tryAlt: t({
          zh: "试一试：黑方刚吃掉白后，黑王被象将军后走了出来",
          en: "Puzzle: Black has just taken White's queen, and the black king has stepped out of a bishop's check",
          ja: "問題：黒が白クイーンを取り、ビショップのチェックで黒キングが前に出た局面",
        }),
        tryHint: t({
          zh: "c3 的马跳到中间去将军。",
          en: "The knight on c3 jumps to the centre with check.",
          ja: "c3のナイトを中央へ跳ばしてチェックしましょう。",
        }),
      },
    ],
    stalemate: {
      heading: t({
        zh: "将死和逼和有什么区别？",
        en: "What's the difference between checkmate and stalemate?",
        ja: "チェックメイトとステイルメイトの違いは？",
      }),
      paragraphs: [
        t({
          zh: "两张图里，黑王都一步也走不了。区别只有一个：**有没有被将军**。",
          en: "In both diagrams the black king can't move at all. There is only one difference: **is it in check?**",
          ja: "下の2つの図ではどちらも黒キングが動けません。違いは1つだけ：**チェックされているかどうか**です。",
        }),
        t({
          zh: "**将死**：王被将军，又解不了，下棋的人输了。**逼和**：王没有被将军，可是轮到他走时，一步合法的棋都没有。这在国际象棋里是**和棋**，谁也不赢。（中国象棋正好相反：一步也走不了就算输，叫「困毙」。）",
          en: "**Checkmate**: the king is in check and can't escape — that side loses. **Stalemate**: the king is *not* in check, but its side has no legal move when it's their turn. In chess that is a **draw**: nobody wins. (Xiangqi is the opposite: having no move loses.)",
          ja: "**チェックメイト**：チェックされていて逃げられない（負け）。**ステイルメイト**：チェックされていないのに手番側の合法手が1つもない（**引き分け**）。※シャンチーでは合法手がないと負け（困斃）なので逆です。",
        }),
        t({
          zh: "逼和最常在什么时候发生？**你的子越多、越快赢的时候。**对方只剩一个王，你有一个后，王被赶到角上；这时你一心想「再围紧一点」，走了一步不将军的棋，就把对方的王闷死了，却不是将死。",
          en: "When does stalemate happen? **When you are far ahead.** The enemy has only a king left, you have a queen, the king is in the corner — and you play one more quiet move to “tighten the net”. Now the king can't move, but it isn't in check.",
          ja: "ステイルメイトが最も起きやすいのは**圧倒的に優勢な終盤**です。相手がキングだけのとき、チェックをかけずに囲い込みすぎるとうっかり引き分けにしてしまいます。",
        }),
        t({
          zh: "防逼和的办法：每走一步以前问一句——**「我走完以后，对方还有棋可走吗？」**如果没有，就一定要走一步将军的棋，而且是将死。更多陷阱和练习见[逼和](/rules/chess/stalemate)。",
          en: "The habit that prevents it: before every move, ask **“After my move, will my opponent have any move at all?”** If not, your move had better be a check — and a checkmate. More traps and puzzles: [stalemate in chess](/rules/chess/stalemate).",
          ja: "防ぐコツは毎手**「これを指したあと相手に合法手はあるか？」**と確認することです。なければチェック（できればチェックメイト）を選びましょう。詳しくは[ステイルメイト解説](/rules/chess/stalemate)へ。",
        }),
      ],
      mateCaption: t({
        zh: "将死：白后将军，有白王保护，黑王跑不掉。白方赢。",
        en: "Checkmate: the white queen gives check, protected by the white king. White wins.",
        ja: "チェックメイト：白キングの守りで白クイーンがチェック。白の勝ち。",
      }),
      mateAlt: t({
        zh: "将死：黑王在角上，白后贴着它将军，白王在后面保护白后",
        en: "Checkmate: the black king in the corner, the white queen next to it giving check, protected by the white king",
        ja: "チェックメイト：隅の黒キングに密着チェックする白クイーンと後ろの白キング",
      }),
      stalemateCaption: t({
        zh: "逼和：轮到黑方走，黑王没被将军，可三个格子都被白后看住。和棋！",
        en: "Stalemate: Black to move, the king isn't in check, but the queen covers all three squares. A draw!",
        ja: "ステイルメイト：黒番でチェックされていないが動けるマスがゼロ。引き分け！",
      }),
      stalemateAlt: t({
        zh: "逼和：黑王在角上，白后在离它一个马步的地方，没有将军，黑王身边的格子都被看住",
        en: "Stalemate: the black king in the corner, the white queen a knight's jump away, not giving check but covering every square around the king",
        ja: "ステイルメイト：隅の黒キングに対しナイトの距離でチェックせず周囲を封鎖する白クイーン",
      }),
      tryHeading: t({
        zh: "试一试：将死它，别逼和",
        en: "Try it: checkmate, don't stalemate",
        ja: "試してみよう：ステイルメイトを避けて詰ませよう",
      }),
      tryIntro: t({
        zh: "黑王已经一步都走不了。白方有 7 步棋会逼和，只有 1 步能将死。找出这一步。",
        en: "The black king already has no move. Seven of White's moves stalemate and only one checkmates — find it.",
        ja: "黒キングはすでに動けません。白の7通りの手はステイルメイトになり、詰む手は1つだけです。",
      }),
      tryAlt: t({
        zh: "试一试：黑王在角上，白后和白王就在旁边",
        en: "Puzzle: the black king in the corner, the white queen and king right next to it",
        ja: "問題：隅の黒キングと、すぐそばにいる白クイーン・白キング",
      }),
      tryHint: t({
        zh: "后贴到王身边，让自己的王保护它。",
        en: "Put the queen right next to the king, where your own king protects her.",
        ja: "白キングに守られる位置で、クイーンを黒キングの隣へ密着させましょう。",
      }),
    },
    spot: {
      heading: t({
        zh: "在真实对局里认出它们",
        en: "Spotting them in real games",
        ja: "実戦で詰み筋を見つけるコツ",
      }),
      paragraphs: [
        t({
          zh: "真实的对局里，杀法很少一下子就摆好。常见的样子是：先将军把对方的王赶到某个格子，或者先送掉一个子把路打开，然后才出现上面的图形。所以下棋时可以问自己：**「再走一两步，能不能摆出其中一个样子？」**",
          en: "In a real game these shapes rarely appear all at once. Usually one side first drives the king to a certain square with checks, or gives up a piece to open a line, and only then does the pattern appear. So ask yourself during a game: **“Could I reach one of these shapes in one or two moves?”**",
          ja: "実戦では最初から完成形になることは少なく、チェックで追い込んだり駒を捨てて列を開けたりして形を作ります。対局中は**「あと1〜2手で定番の詰み筋にならないか？」**と意識してみましょう。",
        }),
        t({
          zh: "反过来也一样：看看自己的王，是不是也快被摆成某个杀法了。底线杀和闷杀，常常抓住的就是「没注意自己王」的人。最快的例子是只走四步的[学者杀法](/checkmates/chess/scholars-mate)，那一页也教你怎么防。",
          en: "And the other way round: check whether your own king is about to be caught. Back-rank and smothered mates usually catch players who forgot about their own king. The quickest example is the four-move [Scholar's Mate](/checkmates/chess/scholars-mate) — that page also shows how to stop it.",
          ja: "同時に、自分のキングがバックランクメイトやスマザードメイトに近づいていないかも確認しましょう。最短4手の[スカラーズメイト](/checkmates/chess/scholars-mate)の防ぎ方もあわせて役立ちます。",
        }),
      ],
    },
    next: {
      heading: t({
        zh: "接着练",
        en: "Keep practising",
        ja: "さらに練習しよう",
      }),
      paragraphs: [
        t({
          zh: "[国际象棋入门课](/learn/chess?step=drill-1)的最后有三道「一步杀」，接着做做看；然后[和电脑下一盘](/ai)，试着用上今天学的杀法。想先赢子再将死？看[国际象棋战术入门](/tactics/chess)。规则还有不清楚的地方，回到[国际象棋规则](/rules/chess)查一查。",
          en: "The [chess lesson](/learn/chess?step=drill-1) ends with three mate-in-one drills — try them next. Then [play the computer](/ai) and use today's patterns for real. Want to win material first? See [chess tactics for beginners](/tactics/chess). Unsure about a rule? Look it up in [how to play chess](/rules/chess).",
          ja: "[チェス入門レッスン](/learn/chess?step=drill-1)の1手詰みドリル3問に挑戦し、[AIと対局](/ai)で試してみましょう。駒得の狙い方は[チェスの戦術入門](/tactics/chess)、基本ルールは[チェスのルール](/rules/chess)へ。",
        }),
        t({
          zh: "想每天练一练？[每日一题](/puzzles)每天有一道国际象棋题、一道中国象棋题，一步杀、两步杀都有。想看「里加魔术师」怎样靠弃子打开杀王大门，去读[米哈伊尔·塔尔](/players/mikhail-tal)。也下中国象棋？[象棋基本杀法](/checkmates/xiangqi)里有马后炮、重炮、闷宫等 10 招，「闷宫」和这里的「闷杀」是同一个道理。",
          en: "Want a little practice every day? [Daily puzzles](/puzzles) has a new chess and xiangqi puzzle each day, with mates in one and two. To see how the Magician from Riga opened the door to checkmate with fearless sacrifices, read [Mikhail Tal](/players/mikhail-tal). Play Chinese chess too? [Basic xiangqi checkmates](/checkmates/xiangqi) has ten patterns of its own; its “smothered cannon” works just like the smothered mate here.",
          ja: "毎日解きたい方は[デイリーパズル](/puzzles)へ。果敢なサクリファイスで詰みを狙う名手[ミハイル・タル](/players/mikhail-tal)の記事や、[シャンチーの基本詰み筋](/checkmates/xiangqi)もぜひご覧ください。",
        }),
      ],
    },
    tryLabel: t({ zh: "试一试", en: "Try it", ja: "試してみよう" }),
    answerLabel: t({ zh: "答案", en: "Answer", ja: "答え" }),
    mistakeLabel: t({ zh: "常见误区", en: "Watch out", ja: "よくある注意点" }),
    hintLabel: t({ zh: "提示", en: "Hint", ja: "ヒント" }),
    prompt: t({
      zh: "白方先走，一步将死黑方。",
      en: "White to move and checkmate in one.",
      ja: "白先：1手で黒を詰ませてください。",
    }),
    /** 快问快答 (quick-answers.tsx): only facts this page already states. */
    quick: [
      {
        q: t({
          zh: "最快几步能将死？",
          en: "What is the fastest checkmate?",
          ja: "最短何手でチェックメイトになりますか？",
        }),
        a: t({
          zh: "两步：**愚人杀法** 1.f3 e5 2.g4?? Qh4#，黑方第二步就将死白方。白方最快要三步。详见[学者杀法和愚人杀法](/checkmates/chess/scholars-mate)。",
          en: "Two moves: **Fool's Mate**, 1.f3 e5 2.g4?? Qh4#, where Black mates on the second move. White needs at least three. See [Scholar's Mate and Fool's Mate](/checkmates/chess/scholars-mate).",
          ja: "2手です。**フールズメイト**（1.f3 e5 2.g4?? Qh4#）で黒が2手目に詰ませます。白の最短は3手です（[スカラーズメイトとフールズメイト](/checkmates/chess/scholars-mate)）。",
        }),
      },
      {
        q: t({
          zh: "只剩一个王能将死对方吗？",
          en: "Can a lone king checkmate?",
          ja: "キング1枚だけで詰ませられますか？",
        }),
        a: t({
          zh: "不能。王不能走到对方王旁边，所以王自己永远将不了军；双方都只剩王就是和棋。想逼着将死只剩一个王的对方，最少要一个后或一个车，或者两个象、一象一马，再配合自己的王；只有一个象或一个马是将不死的。",
          en: "No. A king can never step next to the other king, so it can never give check on its own, and two bare kings are a draw. To force mate against a lone king you need at least a queen or a rook — or two bishops, or a bishop and a knight — working with your king; a single bishop or knight can't do it.",
          ja: "できません。キング同士は隣り合えないため王手できず、キング同士は引き分けです。単独キングを詰ませるには最低でもクイーン1、ルーク1、ビショップ2、またはビショップ＋ナイトが必要です。",
        }),
      },
      {
        q: t({
          zh: "王加一个车一定能将死单王吗？",
          en: "Can king and rook always checkmate a lone king?",
          ja: "キングとルークだけで単独キングを詰ませられますか？",
        }),
        a: t({
          zh: "能，只要车不被白白吃掉、也别走成逼和。双方都走最好的着法时最多 16 步；办法见[王车杀单王](/endgames/chess/king-and-rook)。",
          en: "Yes, as long as the rook isn't lost and you don't stalemate. With best play it takes at most 16 moves; [king and rook checkmate](/endgames/chess/king-and-rook) shows how.",
          ja: "はい、ルークを取られずステイルメイトにしなければ必ず詰ませられます。最善手順なら最大16手です（[ルークとキングの詰み](/endgames/chess/king-and-rook)）。",
        }),
      },
      {
        q: t({
          zh: "新手最常遇到哪种将死？",
          en: "Which checkmate do beginners run into most?",
          ja: "初心者が最も引っかかりやすい詰み筋は？",
        }),
        a: t({
          zh: "[底线杀](/checkmates/chess#back-rank-mate)：车或后冲到最后一排将军，王被自己的兵挡住出不来。没事的时候把王前面的一个兵推一格，给王留个「透气孔」，就能防住。",
          en: "The [back-rank mate](/checkmates/chess#back-rank-mate): a rook or queen checks on the last row while the king is shut in by its own pawns. Pushing one pawn in front of your king when you have a quiet moment gives it an escape square.",
          ja: "[バックランクメイト](/checkmates/chess#back-rank-mate)です。キャスリング後にキング前のポーンを1マス突いて逃げ道を作っておくと防げます。",
        }),
      },
      {
        q: t({
          zh: "什么是闷杀？",
          en: "What is a smothered mate?",
          ja: "スマザードメイト（窒息詰み）とは？",
        }),
        a: t({
          zh: "王在角上，身边的格子全被自己的子占满，对方的马跳过来将军。马的将军挡不住，王又动不了，只要没人能吃掉马，就是将死。",
          en: "The king sits in a corner with every square around it filled by its own pieces, and a knight jumps in with check. A knight's check can't be blocked, so if nobody can take the knight, it's mate.",
          ja: "隅のキングが周囲を味方の駒に塞がれ、ナイトのチェックを防げずに詰む形です。ナイトのチェックは合駒できないため、ナイトを取れなければ即詰みになります。",
        }),
      },
      {
        q: t({
          zh: "在棋盘中间能将死王吗？",
          en: "Can you checkmate a king in the middle of the board?",
          ja: "盤の中央でもチェックメイトできますか？",
        }),
        a: t({
          zh: "能，只要王正被将军，身边的八个格子又都被看住或者被它自己的子占着。只有一个车或一个后加自己的王时，必须先把王赶到边上。",
          en: "Yes, if the king is in check and all eight squares around it are covered or blocked by its own pieces. With only a rook or a queen and your king, you have to drive the enemy king to the edge first.",
          ja: "はい、チェックされたキングの周囲8マスがすべて利いているか味方の駒で塞がっていれば中央でも詰みです。ただしルークやクイーン1枚と自玉だけの終盤では、まず端へ追い込む必要があります。",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default checkmatesChessPage;
