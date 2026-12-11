import { type Dictionary, t } from "intlayer";

/**
 * /rules/chess 国际象棋规则 (docs/内容页开发.md). 「纸上谈兵怎么判」 must
 * match packages/game chess/game.ts (chess.js: stalemate, insufficient
 * material, threefold repetition and the fifty-move rule end the game
 * automatically; out of time against a bare king is a draw). Draft, to be
 * reviewed (threads/6.md 人工审阅清单).
 */
const rulesChessPage = {
  key: "rules-chess-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋规则：走法、王车易位、吃过路兵",
        en: "Chess rules: moves, castling, en passant",
        ja: "チェスのルール入門：駒の動きと特殊ルール",
      }),
      description: t({
        zh: "给孩子和新手的国际象棋规则：怎么摆棋、六种棋子怎么走、王车易位的五个条件、吃过路兵、兵的升变、将死和逼和，以及三次重复、五十步规则。配图讲清楚。",
        en: "Chess rules for kids and beginners: how to set up, how the six pieces move, castling, en passant, promotion, checkmate, stalemate and the draw rules.",
        ja: "初心者と子ども向けのチェスルール入門。盤の並べ方、6種類の駒の動き、キャスリング・アンパッサン・プロモーション、チェックメイトとステイルメイトまで図解で解説します。",
      }),
      ogAlt: t({
        zh: "国际象棋规则：手绘棋盘上的棋子走法图",
        en: "Chess rules: diagrams of how the pieces move on a hand-drawn board",
        ja: "チェスのルール入門：手描き盤での駒の動き図解",
      }),
    },
    title: t({
      zh: "国际象棋规则",
      en: "How to Play Chess",
      ja: "チェスのルール入門",
    }),
    lead: t({
      zh: "**一句话：**国际象棋是两个人下的棋，白方先走，两人轮流走一步。谁先**将死**对方的王，谁就赢。下面每节讲一种棋子或一条规则，都配了图。",
      en: "**In one sentence:** chess is a game for two players. White moves first, then the players take turns, one move each. The first to **checkmate** the other side's king wins. Each part below covers one piece or one rule, with a diagram.",
      ja: "**ひとことで言うと：**チェスは白が先手で交互に1手ずつ指し、相手のキングを**チェックメイト（詰み）**にした方が勝ちです。以下、駒の動きと特殊ルールを図解つきで解説します。",
    }),
    sections: [
      {
        id: "board",
        heading: t({
          zh: "棋盘：64 个格子",
          en: "The board: 64 squares",
          ja: "盤面：64マスのチェス盤",
        }),
        paragraphs: [
          t({
            zh: "棋盘是 **8×8 = 64 个格子**，深浅相间。棋子放在**格子里**（中国象棋放在线上）。",
            en: "The board has **8 × 8 = 64 squares**, light and dark in turn. Pieces stand **inside the squares** (in xiangqi they stand on the lines).",
            ja: "チェス盤は**8×8＝64マス**の白黒交互のマス目で、駒は**マスの中**に置きます（シャンチーは線の交点）。",
          }),
          t({
            zh: "摆棋盘时，每个人右手边最靠近自己的那一格要是**浅色**，可以记成「右下角是白格」。",
            en: "Turn the board so that each player has a **light square in the right-hand corner** nearest to them — “light on the right”.",
            ja: "盤を置くときは、手前の**右隅が白いマス**になる向きにします。",
          }),
          t({
            zh: "竖着的列用字母 a–h 表示，横着的行用数字 1–8 表示，所以每个格子都有名字，比如 e4。记棋谱就用这些名字。",
            en: "Columns (files) are lettered a–h and rows (ranks) numbered 1–8, so every square has a name such as e4. Moves are written with these names.",
            ja: "縦列（ファイル）をa〜h、横段（ランク）を1〜8で表し、各マスを `e4` のように呼びます。棋譜もこの座標で記します。",
          }),
        ],
      },
      {
        id: "setup",
        heading: t({
          zh: "开局怎么摆",
          en: "Setting up",
          ja: "初期配置の並べ方",
        }),
        paragraphs: [
          t({
            zh: "每方 16 个子：**1 个王、1 个后、2 个车、2 个象、2 个马、8 个兵**。白方在下面第 1、2 行，黑方在上面第 7、8 行。",
            en: "Each side has 16 pieces: **1 king, 1 queen, 2 rooks, 2 bishops, 2 knights and 8 pawns**. White fills rows 1 and 2, Black rows 7 and 8.",
            ja: "各自16枚：**キング1、クイーン1、ルーク2、ビショップ2、ナイト2、ポーン8**。白が1〜2段目、黒が7〜8段目に並べます。",
          }),
          t({
            zh: "第一行从边到中间是：车、马、象，中间两格放王和后。**后站在和自己同色的格子上**（白后在浅色格 d1，黑后在深色格 d8）。八个兵站满第二行。",
            en: "The back row runs rook, knight, bishop from each corner, with the king and queen in the middle. **The queen goes on her own colour** (the white queen on light d1, the black queen on dark d8). The pawns fill the next row.",
            ja: "1段目は端からルーク・ナイト・ビショップ、中央にキングとクイーンを置きます。**クイーンは自分と同じ色のマス**（白はd1、黒はd8）に置くのが覚え方です。2段目はすべてポーンです。",
          }),
        ],
      },
      {
        id: "rook",
        heading: t({
          zh: "车：横竖直走",
          en: "Rook: straight lines",
          ja: "ルーク：縦横にまっすぐ",
        }),
        paragraphs: [
          t({
            zh: "**车**沿着横线或竖线走，几格都行，不能跳过别的棋子。走到对方棋子的格子上，就把它吃掉——国际象棋里每种子都是这样吃子的（只有「吃过路兵」是个例外，后面会讲）。",
            en: "The **rook** moves any number of squares up, down, left or right, but can't jump over pieces. It captures by landing on an enemy piece — every chess piece captures that way (en passant, below, is the one exception).",
            ja: "**ルーク**は縦横に何マスでも直進できます（飛び越し不可）。相手の駒がいるマスに進んで取ります。チェスの駒はアンパッサンを除きすべてこの方法で取ります。",
          }),
        ],
      },
      {
        id: "bishop",
        heading: t({
          zh: "象：斜着走",
          en: "Bishop: diagonals",
          ja: "ビショップ：斜めにどこまでも",
        }),
        paragraphs: [
          t({
            zh: "**象**沿着斜线走，几格都行。所以一个象永远待在同一种颜色的格子上：每方有一个「白格象」、一个「黑格象」。",
            en: "The **bishop** moves any number of squares diagonally. So a bishop stays on one colour all game: each side has a light-squared and a dark-squared bishop.",
            ja: "**ビショップ**は斜めに何マスでも進めます。対局中ずっと同じ色のマスだけを動くため、白マス用と黒マス用の2枚があります。",
          }),
          t({
            zh: "注意：国际象棋的象**可以走到棋盘任何地方、一次走很远**，和中国象棋里不能过河的「相」完全不一样。",
            en: "If you know xiangqi: the bishop is nothing like the Elephant — it can travel the whole board, as far as it likes.",
            ja: "シャンチーの相（象）とは異なり、盤の端から端まで一気に走れる強力な駒です。",
          }),
        ],
      },
      {
        id: "queen",
        heading: t({
          zh: "后：车和象加在一起",
          en: "Queen: rook and bishop in one",
          ja: "クイーン：ルークとビショップを合わせた最強の駒",
        }),
        paragraphs: [
          t({
            zh: "**后**可以横走、竖走、斜走，几格都行。它是棋盘上最厉害的棋子。",
            en: "The **queen** moves any number of squares in a straight line or along a diagonal. She is the strongest piece on the board.",
            ja: "**クイーン**は縦・横・斜めの8方向に何マスでも進める、チェス最強の駒です。",
          }),
        ],
      },
      {
        id: "king",
        heading: t({
          zh: "王：一次走一格",
          en: "King: one square at a time",
          ja: "キング：全方向に1マス",
        }),
        paragraphs: [
          t({
            zh: "**王**往任何方向走一格。王**不能走到会被对方吃掉的格子上**。王是最重要的棋子：王被将死，这盘棋就输了。",
            en: "The **king** moves one square in any direction. He **may never step onto a square the other side attacks**. He is the most important piece: lose him to checkmate and you lose the game.",
            ja: "**キング**は全方向に1マスだけ動けます。**相手の利きがあるマスへは進めません**。チェックメイトされると負けになる最も大切な駒です。",
          }),
        ],
      },
      {
        id: "knight",
        heading: t({
          zh: "马：走 L 形，能跳过棋子",
          en: "Knight: an L-shaped jump",
          ja: "ナイト：L字に飛び越せる",
        }),
        paragraphs: [
          t({
            zh: "**马**走「L」形：先直走两格，再拐一格（或者先一格再两格）。",
            en: "The **knight** moves in an L: two squares straight, then one to the side.",
            ja: "**ナイト**は縦横に2マス進み、直角に1マス曲がるL字型に動きます。",
          }),
          t({
            zh: "国际象棋的马**可以跳过任何棋子**，没有「蹩马腿」。图里马旁边挡着自己的兵，照样能跳过去。",
            en: "It is the only piece that **jumps over other pieces** — nothing can block it. In the diagram the knight has its own pawns next to it and still jumps over them.",
            ja: "チェスで唯一**他の駒を飛び越せる**駒です。図のように周囲にポーンがいても跳べます。",
          }),
        ],
      },
      {
        id: "pawn",
        heading: t({
          zh: "兵：直着走，斜着吃",
          en: "Pawn: moves straight, captures diagonally",
          ja: "ポーン：まっすぐ進み、斜め前に取る",
        }),
        paragraphs: [
          t({
            zh: "**兵**只能往前走，一次一格；**每个兵第一次走的时候，可以一次走两格**。",
            en: "A **pawn** moves forward one square at a time — **on its very first move it may go two squares**.",
            ja: "**ポーン**は前に1マスずつ進みます。**最初の1手だけ2マス前進**も可能です。",
          }),
          t({
            zh: "兵**吃子的时候要斜着往前一格**。前面被挡住了，兵就走不动（它不能直着吃）。兵永远不能后退。",
            en: "It **captures one square diagonally forward**. A pawn blocked by a piece straight ahead is stuck (it can't capture straight ahead), and it can never move backward.",
            ja: "駒を取るときは**斜め前1マス**へ進みます。正面に駒があると進めず、後退もできません。",
          }),
        ],
      },
      {
        id: "castling",
        heading: t({
          zh: "王车易位：一步走两个子",
          en: "Castling: two pieces in one move",
          ja: "キャスリング：1手で2枚動かす特殊手",
        }),
        paragraphs: [
          t({
            zh: "这是唯一一次能同时走两个子的走法：**王朝车的方向走两格，车跳过王，落在王的旁边**。它让王躲到角落更安全，也让车出来干活。",
            en: "The only move that moves two pieces: **the king steps two squares towards a rook, and the rook jumps over to stand right beside him**. It tucks the king away safely and brings the rook into play.",
            ja: "キングとルークを同時に動かす唯一の手です。**キングをルーク側へ2マス動かし、ルークがキングを飛び越して隣に着きます**。玉を安全に囲いつつルークを中央へ出せます。",
          }),
          t({
            zh: "五个条件都要满足：① 王和这个车**都还没走过**；② 王和车**中间没有棋子**；③ 王**现在没有被将军**；④ 王**经过的格子**没有被对方攻击；⑤ 王**落脚的格子**没有被对方攻击。",
            en: "All five conditions must hold: (1) the king and that rook **have not moved yet**; (2) **no pieces stand between** them; (3) the king is **not in check**; (4) the king **does not pass through** an attacked square; (5) the king **does not land** on an attacked square.",
            ja: "条件は5つ：①キングもそのルークも**一度も動いていない**、②間に**駒がない**、③いま**チェックされていない**、④キングが**通過するマス**に相手の利きがない、⑤キングが**着くマス**に相手の利きがない。",
          }),
          t({
            zh: "往短的一边（王翼）易位记作 O-O，往长的一边（后翼）记作 O-O-O。在[课程的这一步](/learn/chess?step=castling)可以亲手试；常见误会和练习见[王车易位](/rules/chess/castling)。",
            en: "Castling on the short side is written O-O, on the long side O-O-O. Try it yourself in [this step of the lesson](/learn/chess?step=castling); common myths and puzzles are on our [castling](/rules/chess/castling) page.",
            ja: "キング側をショートキャスリング（`O-O`）、クイーン側をロングキャスリング（`O-O-O`）と呼びます。[入門レッスン](/learn/chess?step=castling)や[キャスリング詳解](/rules/chess/castling)で試せます。",
          }),
        ],
      },
      {
        id: "en-passant",
        heading: t({ zh: "吃过路兵", en: "En passant", ja: "アンパッサン" }),
        paragraphs: [
          t({
            zh: "如果对方的兵**第一次走两格**，正好停在你的兵**旁边**，你可以像它只走了一格那样，**斜着吃掉它**。",
            en: "If an enemy pawn **moves two squares on its first move** and lands **right beside** your pawn, you may capture it **as if it had moved only one square**, moving diagonally behind it.",
            ja: "相手のポーンが**初手で2マス進んで自分のポーンの真横に並んだ**とき、1マス進んだものとみなして**斜め後ろのマスへ進みながら取る**ことができます。",
          }),
          t({
            zh: "这个机会**只有紧接着的那一步**有，下一步再吃就不行了。图里黑兵刚从 d7 走到 d5，白兵 e5 可以吃到 d6，把 d5 的兵拿掉。更多图解和三道练习见[吃过路兵](/rules/chess/en-passant)。",
            en: "You must do it **straight away**, on your very next move, or the chance is gone. In the diagram Black has just played d7–d5, so the pawn on e5 can capture onto d6 and remove the pawn on d5. More diagrams and three puzzles: [en passant](/rules/chess/en-passant).",
            ja: "行使できるのは**直後の1手のみ**です。図では黒がd7-d5と指した直後なので、白のe5ポーンはd6へ進んでd5の黒ポーンを取れます。詳しくは[アンパッサン解説](/rules/chess/en-passant)へ。",
          }),
        ],
      },
      {
        id: "promotion",
        heading: t({
          zh: "升变：兵走到底变成别的子",
          en: "Promotion: a pawn that reaches the end",
          ja: "プロモーション（昇格）",
        }),
        paragraphs: [
          t({
            zh: "兵走到对方的最后一行，**马上变成后、车、象或马中的一个**（自己选，不能变王，也不能留着当兵）。大多数时候大家选后。",
            en: "A pawn that reaches the far row **must become a queen, rook, bishop or knight** — your choice, never a king or another pawn. Most of the time players choose a queen.",
            ja: "ポーンが相手陣の最奥段に届くと、**クイーン・ルーク・ビショップ・ナイトのいずれかに必ず昇格**します（キングやポーンのままは不可）。多くはクイーンを選びます。",
          }),
          t({
            zh: "升变出来的子不一定是你被吃掉的那个，所以一方可以同时有两个后。什么时候该选马或车，见[兵的升变](/rules/chess/promotion)。",
            en: "The new piece doesn't have to be one you lost, so you can have two queens. When a knight or rook is the better choice: [pawn promotion](/rules/chess/promotion).",
            ja: "取られた駒でなくても選べるため、盤上にクイーンが2枚並ぶこともあります。アンダープロモーションの例は[プロモーション解説](/rules/chess/promotion)へ。",
          }),
        ],
      },
      {
        id: "check",
        heading: t({
          zh: "将军、将死和逼和",
          en: "Check, checkmate and stalemate",
          ja: "チェック・チェックメイト・ステイルメイト",
        }),
        paragraphs: [
          t({
            zh: "王被对方的子攻击，就叫「**将军**」。被将军的一方必须马上解围：**王走开、挡住、或者把将军的子吃掉**。任何时候都不能走一步让自己的王被攻击。",
            en: "When a king is attacked, it is in **check**. The side in check must get out of it at once: **move the king, block the attack, or capture the attacker**. You may never make a move that leaves your own king attacked.",
            ja: "キングが攻撃されている状態が**チェック（王手）**です。**キングを逃がす・間に駒を入れる・攻撃駒を取る**のいずれかで必ず受けます。自玉がチェックになる手は指せません。",
          }),
          t({
            zh: "**将死**：被将军，而且怎么走都解不了。图里白车在底线将军，黑王被自己的三个兵挡住，走不了——这叫「底线杀」。[歌剧院对局](/games/chess/opera-game)最后也是用车在底线将死对方，只是靠一个象在远处帮忙。更多将死的样子，见[国际象棋基本杀法](/checkmates/chess)。",
            en: "**Checkmate**: in check with no way out. In the diagram the white rook checks along the back row and the black king is hemmed in by its own pawns — a back-rank mate. [The Opera Game](/games/chess/opera-game) also ends with a rook mate on the back row, helped by a bishop from afar. More mating shapes: [how to checkmate](/checkmates/chess).",
            ja: "**チェックメイト（詰み）**：チェックをどう指しても防げない状態です。図のバックランクメイトや[オペラ・ゲーム](/games/chess/opera-game)の終局が代表例です。詳しくは[チェスの基本詰み筋](/checkmates/chess)をご覧ください。",
          }),
          t({
            zh: "**逼和**：轮到一方走，他**没有被将军，但是一步合法的棋都没有**。这时是**和棋**！所以快赢的时候要小心，别把对方逼得动不了（[车王杀单王](/endgames/chess/king-and-rook)里专门讲了怎么避免，常见的陷阱见[逼和](/rules/chess/stalemate)）。这一点和中国象棋相反（中国象棋这样算输，叫「困毙」）。",
            en: "**Stalemate**: the side to move is **not in check but has no legal move**. The game is a **draw**! So when you are winning, be careful not to leave the other king with nowhere to go (our [king and rook checkmate](/endgames/chess/king-and-rook) guide shows how, and [stalemate](/rules/chess/stalemate) lists the common traps). Xiangqi is the opposite: there, having no move loses.",
            ja: "**ステイルメイト**：チェックされていないのに**合法手が1つもない状態**で、**引き分け**になります。優勢な終盤ほど注意が必要です（[ルークとキングの詰み](/endgames/chess/king-and-rook)・[ステイルメイト解説](/rules/chess/stalemate)）。シャンチーの困斃（負け）とは逆です。",
          }),
        ],
      },
      {
        id: "draw",
        heading: t({
          zh: "其他和棋",
          en: "Other draws",
          ja: "その他の引き分け",
        }),
        paragraphs: [
          t({
            zh: "除了逼和，下面几种情况也是和棋：双方**同意和棋**；剩下的子**谁也不可能将死对方**（比如只剩两个王）；同一个局面**出现三次**；双方各走 **50 步**都没有吃子、也没有走兵。",
            en: "Besides stalemate, a game is drawn when the players **agree**; when **nobody can possibly checkmate** any more (two bare kings, for example); when the same position **comes up three times**; or after **50 moves by each side** without a capture or a pawn move.",
            ja: "ステイルメイト以外にも、**合意ドロー**、**戦力不足**（キング同士など）、**スリーフォールド・レペティション**（同一局面3回）、**50手ルール**（双方50手ずつ駒取りもポーン移動もなし）で引き分けになります。",
          }),
          t({
            zh: "正式比赛里，三次重复和 50 步要**由棋手向裁判提出**才算；同一局面出现五次、或者 75 步不吃子不动兵，才自动判和。国际棋联（FIDE）的《[国际象棋规则](https://handbook.fide.com/chapter/E012023)》第 5、9 条写得最清楚。",
            en: "In over-the-board tournaments, threefold repetition and the 50-move rule are **claimed by a player**; only fivefold repetition and 75 moves end the game by themselves. See Articles 5 and 9 of the [FIDE Laws of Chess](https://handbook.fide.com/chapter/E012023).",
            ja: "公式戦では3回同形と50手ルールは**対局者の申告**が必要で、5回同形・75手ルールで自動引き分けとなります（[FIDE公式ルール](https://handbook.fide.com/chapter/E012023)第5・9条）。",
          }),
        ],
      },
      {
        id: "next",
        heading: t({
          zh: "接下来做什么",
          en: "What to do next",
          ja: "次のステップ",
        }),
        paragraphs: [
          t({
            zh: "规则记不住没关系，**动手走一遍**最快：跟着小老师上一遍 20 步的[国际象棋入门课](/learn/chess)，王车易位、吃过路兵、升变都会让你亲手试。",
            en: "Don't worry about remembering everything — **moving the pieces** is the fastest way to learn. Our 20-step [chess lesson](/learn/chess) lets you try castling, en passant and promotion yourself.",
            ja: "すべて暗記しなくても大丈夫。20ステップの[チェス入門レッスン](/learn/chess)でキャスリングやアンパッサンを実際に動かして覚えましょう。",
          }),
          t({
            zh: "然后看看一盘有名的对局：[歌剧院对局](/games/chess/opera-game)只有 17 步，里面有出子、钉住、**长易位**、弃后和将死。想看更多，[名局](/games)里还有 7 步的[勒加尔陷阱](/games/chess/legal-trap)、用「双将」赢棋的[雷蒂对塔塔科维](/games/chess/reti-tartakower)，和 13 岁费舍尔的[世纪之局](/games/chess/game-of-the-century)。准备好了就[和电脑下一盘](/ai)，或者在[首页](/)开个房间和朋友下。也会下中国象棋？看看[两种棋的区别](/xiangqi-vs-chess)。想知道这些规则是怎么来的，看[国际象棋的历史](/history-of-chess)。",
            en: "Then watch a famous game: [the Opera Game](/games/chess/opera-game) is only 17 moves long and shows development, pins, **castling long**, a queen sacrifice and checkmate. There are more on the [famous games](/games) page: the 7-move [Légal trap](/games/chess/legal-trap), [Réti vs Tartakower](/games/chess/reti-tartakower) with its double check, and 13-year-old Fischer's [Game of the Century](/games/chess/game-of-the-century). When you're ready, [play the computer](/ai) or open a room on the [home page](/) for a friend. Curious about Chinese chess? See [how xiangqi differs](/xiangqi-vs-chess). And to find out where these rules came from, read [the history of chess](/history-of-chess).",
            ja: "次は[オペラ・ゲーム](/games/chess/opera-game)や[名局選](/games)（[レガルの罠](/games/chess/legal-trap)・[レティ対タルタコワー](/games/chess/reti-tartakower)・[世紀の一局](/games/chess/game-of-the-century)）を眺めてみてください。慣れたら[AIと対局](/ai)や[トップページ](/)からの友達対戦へ。[シャンチーとチェスの違い](/xiangqi-vs-chess)や[チェスの歴史](/history-of-chess)もあわせてどうぞ。",
          }),
          t({
            zh: "想离开屏幕下一盘？打印一套[国际象棋纸棋盘和棋子](/printables)，再打印一张[一页纸速查表](/printables/chess-cheat-sheet)放在旁边；碰到不懂的词查[国际象棋术语](/chess-terms)，想知道每个子值几分看[棋子价值](/chess-piece-values)；给家长的建议在[家长指南](/for-parents)。",
            en: "Want a game away from the screen? Print a [paper chess board and pieces](/printables) and a [one-page cheat sheet](/printables/chess-cheat-sheet) to keep beside it; look up unfamiliar words in our [chess terms glossary](/chess-terms) and see what each piece is worth on [chess piece values](/chess-piece-values); tips for parents are in our [parents' guide](/for-parents).",
            ja: "印刷して遊べる[紙の盤と駒](/printables)や[1枚早見表](/printables/chess-cheat-sheet)、[チェス用語集](/chess-terms)、[駒の価値](/chess-piece-values)、[保護者向けガイド](/for-parents)も用意しています。",
          }),
          t({
            zh: "会走棋了，下一步学什么？[国际象棋开局入门](/openings/chess)讲开头十步怎么下，[国际象棋战术入门](/tactics/chess)讲双攻、牵制这些赢子的小招数。",
            en: "Know the moves? Next, learn how to start a game in [chess openings for beginners](/openings/chess), and how to win pieces with forks and pins in [chess tactics for beginners](/tactics/chess).",
            ja: "駒の動きを覚えたら、序盤の基本をまとめた[チェス序盤入門](/openings/chess)と、フォークやピンを学べる[チェスの戦術入門](/tactics/chess)へ進みましょう。",
          }),
        ],
      },
    ],
    verdict: {
      title: t({
        zh: "纸上谈兵怎么判",
        en: "How our site decides",
        ja: "紙の上の将軍の判定ルール",
      }),
      items: [
        t({
          zh: "将死对方：赢。",
          en: "Checkmate: you win.",
          ja: "チェックメイト：勝ち。",
        }),
        t({
          zh: "逼和、双方都没有足够的子将死对方、同一局面出现第三次、双方各走 50 步不吃子也不动兵：**马上自动判和**，不用谁提出。",
          en: "Stalemate, not enough pieces left to checkmate, a position appearing for the third time, or 50 moves by each side without a capture or a pawn move: **an automatic draw** — nobody has to claim it.",
          ja: "ステイルメイト・戦力不足・3回同一局面・50手ルール：**申告不要で即座に自動引き分け**になります。",
        }),
        t({
          zh: "限时对局里时间用完：输；但如果对方只剩一个王，就是和棋。",
          en: "Running out of time in a timed game: a loss — unless the other side has only its king left, which makes it a draw.",
          ja: "持ち時間切れ：負け（ただし相手がキングのみの場合は引き分け）。",
        }),
        t({
          zh: "双方同意：和棋。",
          en: "Both players agree: a draw.",
          ja: "双方の合意：引き分け。",
        }),
      ],
    },
    figures: {
      "chess-start": {
        alt: t({
          zh: "国际象棋开局局面：白方在下、黑方在上，每方 16 个子",
          en: "Chess starting position: White at the bottom, Black at the top, 16 pieces each",
          ja: "チェスの初期配置：下に白、上に黒、各16枚",
        }),
        caption: t({
          zh: "开局的样子",
          en: "The starting position",
          ja: "初期配置",
        }),
      },
      "chess-rook": {
        alt: t({
          zh: "车从 d4 出发，四个箭头沿横线竖线到棋盘边",
          en: "A rook on d4 with four arrows along the row and the column",
          ja: "d4のルークから縦横へ盤端まで伸びる4本の矢印",
        }),
        caption: t({
          zh: "车：横竖直走",
          en: "The rook: straight lines",
          ja: "ルーク：縦横にまっすぐ",
        }),
      },
      "chess-bishop": {
        alt: t({
          zh: "象从 d4 出发，四个箭头沿斜线走",
          en: "A bishop on d4 with four arrows along the diagonals",
          ja: "d4のビショップから斜め4方向へ伸びる矢印",
        }),
        caption: t({
          zh: "象：斜着走",
          en: "The bishop: diagonals",
          ja: "ビショップ：斜めに直進",
        }),
      },
      "chess-queen": {
        alt: t({
          zh: "后从 d4 出发，八个箭头沿横竖斜线走",
          en: "A queen on d4 with eight arrows: rows, columns and diagonals",
          ja: "d4のクイーンから縦横斜め8方向へ伸びる矢印",
        }),
        caption: t({
          zh: "后：八个方向",
          en: "The queen: eight directions",
          ja: "クイーン：8方向どこまでも",
        }),
      },
      "chess-king": {
        alt: t({
          zh: "王在 e4，周围八个点是它能走的格子",
          en: "A king on e4 with dots on the eight squares around it",
          ja: "e4のキングと周囲8マスの移動先",
        }),
        caption: t({
          zh: "王：每次一格",
          en: "The king: one square",
          ja: "キング：周囲1マス",
        }),
      },
      "chess-knight": {
        alt: t({
          zh: "马在 d4，八个橙点是它能跳到的格子，蓝箭头画出 L 形",
          en: "A knight on d4 with orange dots on its eight squares and a blue L-shaped arrow",
          ja: "d4のナイトの移動先8マス（橙点）とL字の青矢印",
        }),
        caption: t({
          zh: "马走 L 形，能跳过兵",
          en: "The knight jumps in an L, even over pawns",
          ja: "ナイトはL字に飛び越せる",
        }),
      },
      "chess-pawn": {
        alt: t({
          zh: "e2 的兵可以走到 e3 或 e4；c4 的兵可以斜着吃 b5 的兵或 d5 的马",
          en: "The pawn on e2 can go to e3 or e4; the pawn on c4 can capture the pawn on b5 or the knight on d5",
          ja: "e2のポーンはe3・e4へ前進、c4のポーンはb5やd5へ斜め取り",
        }),
        caption: t({
          zh: "兵：直着走，斜着吃",
          en: "Pawns move straight and capture diagonally",
          ja: "ポーン：前進は直進、取りは斜め前",
        }),
      },
      "chess-castling": {
        alt: t({
          zh: "王车易位：王从 e1 走到 g1，车从 h1 跳到 f1",
          en: "Castling: the king goes from e1 to g1, the rook from h1 to f1",
          ja: "キャスリング：キングがe1からg1へ、ルークがh1からf1へ",
        }),
        caption: t({
          zh: "短易位（O-O）",
          en: "Castling on the short side (O-O)",
          ja: "ショートキャスリング（O-O）",
        }),
      },
      "chess-en-passant": {
        alt: t({
          zh: "黑兵刚从 d7 走到 d5，白兵 e5 斜着走到 d6，吃掉 d5 的兵",
          en: "Black's pawn has just moved d7–d5; the white pawn on e5 captures it by moving to d6",
          ja: "黒ポーンd7-d5の直後に白ポーンe5がd6へ斜め取り",
        }),
        caption: t({
          zh: "吃过路兵：只有紧接着这一步可以",
          en: "En passant: only on the very next move",
          ja: "アンパッサン：直後の1手のみ可能",
        }),
      },
      "chess-promotion": {
        alt: t({
          zh: "白兵在 b7，走到 b8 就升变",
          en: "A white pawn on b7 about to promote on b8",
          ja: "b7からb8へ進みプロモーションする白ポーン",
        }),
        caption: t({
          zh: "走到底线就升变",
          en: "Reach the last row and promote",
          ja: "最終段に到達すると昇格",
        }),
      },
      "chess-checkmate": {
        alt: t({
          zh: "底线杀：白车在 e8 将军，黑王被自己的兵挡住，无路可走",
          en: "Back-rank mate: the white rook on e8 gives check and the black king is trapped by its own pawns",
          ja: "バックランクメイト：e8の白ルークに詰まされた黒キング",
        }),
        caption: t({
          zh: "将死：被将军又解不了",
          en: "Checkmate: in check and no way out",
          ja: "チェックメイト：王手を防げない",
        }),
      },
      "chess-stalemate": {
        alt: t({
          zh: "逼和：黑王在 a8 没有被将军，但三个能去的格子都被攻击",
          en: "Stalemate: the black king on a8 is not in check but every square around it is attacked",
          ja: "ステイルメイト：チェックされていないが動けるマスがないa8の黒キング",
        }),
        caption: t({
          zh: "逼和：动不了，但这是和棋",
          en: "Stalemate: no move, and it's a draw",
          ja: "ステイルメイト：動けず引き分け",
        }),
      },
    },
    /** 棋子一览 (rules-page.tsx PieceTable), before the first piece's section. */
    pieces: {
      heading: t({
        zh: "棋子一览",
        en: "The pieces at a glance",
        ja: "駒の一覧",
      }),
      intro: t({
        zh: "六种棋子先看一张表，下面每节再一个一个配图讲。「大约值几分」是棋手常用的经验分，不是规则，详见[棋子价值](/chess-piece-values)。",
        en: "All six pieces in one table first; the sections below take them one at a time, with a diagram each. The points are the usual rule of thumb, not a rule of the game — see [chess piece values](/chess-piece-values).",
        ja: "まず6種類の駒を表にまとめました。点数はルールではなく強さの目安です（詳しくは[駒の価値](/chess-piece-values)へ）。",
      }),
      caption: t({
        zh: "国际象棋的六种棋子（每方 16 个）",
        en: "The six chess pieces (16 per side)",
        ja: "チェスの6種類の駒（各自16枚）",
      }),
      columns: {
        piece: t({
          zh: "棋子",
          en: "Piece",
          ja: "駒",
        }),
        count: t({
          zh: "每方几个",
          en: "Per side",
          ja: "枚数",
        }),
        move: t({
          zh: "怎么走",
          en: "How it moves",
          ja: "動き方",
        }),
        capture: t({
          zh: "怎么吃、有什么限制",
          en: "Captures and limits",
          ja: "取り方・特徴",
        }),
        points: t({
          zh: "大约值几分",
          en: "Points (roughly)",
          ja: "点数の目安",
        }),
      },
      kingPoints: t({ zh: "无价", en: "Priceless", ja: "無限大" }),
      rows: [
        {
          type: "K",
          count: "1",
          name: t({
            zh: "王",
            en: "King",
            ja: "キング",
          }),
          move: t({
            zh: "往任何方向走一格",
            en: "One square in any direction",
            ja: "全方向に1マス",
          }),
          capture: t({
            zh: "不能走到被对方攻击的格子上；可以和车一起王车易位",
            en: "Never onto a square the other side attacks; can castle with a rook",
            ja: "相手の利きには進めない・キャスリング可",
          }),
        },
        {
          type: "Q",
          count: "1",
          name: t({
            zh: "后",
            en: "Queen",
            ja: "クイーン",
          }),
          move: t({
            zh: "横、竖、斜走，几格都行",
            en: "Any distance along a row, column or diagonal",
            ja: "縦・横・斜めに何マスでも",
          }),
          capture: t({
            zh: "吃法和走法一样；不能跳过棋子",
            en: "Captures the way it moves; can't jump",
            ja: "取り方も同じ・飛び越し不可",
          }),
        },
        {
          type: "R",
          count: "2",
          name: t({
            zh: "车",
            en: "Rook",
            ja: "ルーク",
          }),
          move: t({
            zh: "横竖直走，几格都行",
            en: "Any distance along a row or column",
            ja: "縦横に何マスでも直進",
          }),
          capture: t({
            zh: "吃法和走法一样；不能跳过棋子",
            en: "Captures the way it moves; can't jump",
            ja: "取り方も同じ・飛び越し不可",
          }),
        },
        {
          type: "B",
          count: "2",
          name: t({
            zh: "象",
            en: "Bishop",
            ja: "ビショップ",
          }),
          move: t({
            zh: "斜着走，几格都行",
            en: "Any distance diagonally",
            ja: "斜めに何マスでも",
          }),
          capture: t({
            zh: "吃法和走法一样；一直在同一种颜色的格子上",
            en: "Captures the way it moves; stays on one colour all game",
            ja: "取り方も同じ・同じ色のマスのみ移動",
          }),
        },
        {
          type: "N",
          count: "2",
          name: t({
            zh: "马",
            en: "Knight",
            ja: "ナイト",
          }),
          move: t({
            zh: "走 L 形：直走两格，再拐一格",
            en: "An L: two squares straight, then one to the side",
            ja: "L字型（2マス＋直角1マス）",
          }),
          capture: t({
            zh: "吃法和走法一样；唯一能跳过棋子的子",
            en: "Captures the way it moves; the only piece that jumps over others",
            ja: "唯一、他の駒を飛び越せる",
          }),
        },
        {
          type: "P",
          count: "8",
          name: t({
            zh: "兵",
            en: "Pawn",
            ja: "ポーン",
          }),
          move: t({
            zh: "往前走一格，第一次可以走两格",
            en: "One square forward, two on its first move",
            ja: "前に1マス（初手のみ2マス可）",
          }),
          capture: t({
            zh: "斜着往前一格吃子，还有吃过路兵；走到最后一行升变；不能后退",
            en: "Captures one square diagonally forward, plus en passant; promotes on the last row; never moves backward",
            ja: "斜め前1マスで取る・アンパッサン・最終段で昇格・後退不可",
          }),
        },
      ],
    },
    /** 快问快答 (quick-answers.tsx): only facts this page already states. */
    quick: [
      {
        q: t({
          zh: "国际象棋谁先走？",
          en: "Who moves first in chess?",
          ja: "チェスは白と黒のどちらが先手ですか？",
        }),
        a: t({
          zh: "白方先走，然后两人轮流，每次走一步。",
          en: "White always moves first; then the players take turns, one move each.",
          ja: "必ず白が先手です。以降、交互に1手ずつ指します。",
        }),
      },
      {
        q: t({
          zh: "兵能后退吗？",
          en: "Can a pawn move backward?",
          ja: "ポーンは後ろに下がれますか？",
        }),
        a: t({
          zh: "不能。兵只能往前走，一次一格，第一次走可以走两格；吃子时斜着往前一格。",
          en: "No. A pawn only moves forward: one square, or two on its first move, and it captures one square diagonally forward.",
          ja: "下がれません。前進のみ（初手は2マス可）で、駒を取るときだけ斜め前1マスへ動きます。",
        }),
      },
      {
        q: t({
          zh: "被将军的时候能王车易位吗？",
          en: "Can you castle out of check?",
          ja: "チェックされているときにキャスリングできますか？",
        }),
        a: t({
          zh: "不能。王正在被将军时不能易位；王经过和落脚的格子也不能被对方攻击。五个条件见[王车易位](/rules/chess#castling)。",
          en: "No. You can't castle while your king is in check, and the king can't pass through or land on an attacked square either. All five conditions are under [castling](/rules/chess#castling).",
          ja: "できません。チェック中は不可で、キングが通過・着地するマスに相手の利きがある場合も不可です（[キャスリングの5条件](/rules/chess#castling)）。",
        }),
      },
      {
        q: t({
          zh: "王能吃掉对方的王吗？",
          en: "Can a king capture a king?",
          ja: "キング同士が隣り合うことはありますか？",
        }),
        a: t({
          zh: "不会走到那一步。王不能走到被对方攻击的格子上，所以两个王永远不能挨在一起。",
          en: "It never comes to that. A king may never step onto a square the other side attacks, so the two kings can never stand next to each other.",
          ja: "ありません。キングは相手の利きがあるマスへ進めないため、2つのキングが隣り合うことはありません。",
        }),
      },
      {
        q: t({
          zh: "兵走到最后一行会怎样？",
          en: "What happens when a pawn reaches the last row?",
          ja: "ポーンが最奥段に着くとどうなりますか？",
        }),
        a: t({
          zh: "马上升变：变成后、车、象或马，自己选，大多数人选后。所以一方可以同时有两个后。",
          en: "It must promote at once to a queen, rook, bishop or knight of your choice — usually a queen. That's how a side can have two queens.",
          ja: "即座にプロモーションし、クイーン・ルーク・ビショップ・ナイトのいずれかに昇格します。多くはクイーンを選びます。",
        }),
      },
      {
        q: t({
          zh: "什么时候可以吃过路兵？",
          en: "When can you capture en passant?",
          ja: "アンパッサンはいつ使えますか？",
        }),
        a: t({
          zh: "只有一种时候：对方的兵第一次走两格，正好停在你的兵旁边，而且你必须紧接着的那一步就吃，过了这一步就不行了。",
          en: "Only when an enemy pawn has just moved two squares on its first move and landed right beside your pawn — and only on your very next move. After that the chance is gone.",
          ja: "相手のポーンが初手で2マス進んで自分のポーンの真横に並んだ直後の1手だけです。次の手以降は権利が消えます。",
        }),
      },
      {
        q: t({
          zh: "逼和算赢吗？",
          en: "Is stalemate a win?",
          ja: "ステイルメイトは勝ちですか？",
        }),
        a: t({
          zh: "不算，是和棋：轮到走的一方没有被将军，却一步合法的棋都没有。中国象棋正好相反，这样算输。",
          en: "No, it's a draw: the side to move is not in check but has no legal move. In xiangqi it's the opposite — having no move loses.",
          ja: "いいえ、引き分けです。チェックされていないのに合法手がない状態で成立します（シャンチーでは負け）。",
        }),
      },
      {
        q: t({
          zh: "多少步不吃子算和棋？",
          en: "How many moves without a capture is a draw?",
          ja: "何手駒を取らないと引き分けになりますか？",
        }),
        a: t({
          zh: "双方各走 50 步都没有吃子、也没有走兵，就是和棋。在纸上谈兵上自动判和；正式比赛里要由棋手提出，到 75 步才自动判和。",
          en: "Fifty moves by each side with no capture and no pawn move. On Paper Generals the draw is automatic; in tournaments a player has to claim it, and it only becomes automatic after 75 moves.",
          ja: "双方50手ずつ駒取りもポーン移動もなければ引き分けです。当サイトでは自動引き分け、公式戦では申告制（75手で自動）です。",
        }),
      },
    ],
  },
} satisfies Dictionary;

export default rulesChessPage;
