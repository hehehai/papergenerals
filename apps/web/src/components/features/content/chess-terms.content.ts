import { type Dictionary, t } from "intlayer";

/**
 * /chess-terms 国际象棋术语中英对照 (docs/内容页开发.md; project
 * threads/35.md). An A–Z glossary of about 75 words, each with its own
 * anchor (#zugzwang). `items` must stay in A–Z order of `word` (tests);
 * `word` (English) and `cn` (the usual Chinese name) are shown on both
 * pages. Rules wording follows the FIDE Laws of Chess (2023): touch-move
 * 4.3, j'adoube 4.2.1, illegal moves 7.5, time 6.9, draws 5.2 / 9,
 * rapid and blitz Appendices A–B. Chinese names: the usual ones (迫移 and
 * 堡垒象 as on Chinese Wikipedia); where Chinese has no fixed name the
 * page says so. Draft, to be reviewed.
 */
const chessTermsPage = {
  key: "chess-terms-page",
  content: {
    meta: {
      title: t({
        zh: "国际象棋术语中英对照：A–Z 术语表",
        en: "Chess terms: an A–Z glossary for beginners",
      }),
      description: t({
        zh: "国际象棋常用术语中英对照，按 A–Z 排列：迫移、堡垒象、吃过路兵、王车易位、捉双、牵制、串击、逼和……每个词一句话讲清楚，重要的配图。",
        en: "75 chess terms from A to Z in plain English, with diagrams: zugzwang, fianchetto, j'adoube, blunder, en passant, fork, pin, skewer, gambit and more.",
      }),
      ogAlt: t({
        zh: "国际象棋术语中英对照：A–Z 术语表",
        en: "Chess terms: an A–Z glossary for beginners",
      }),
    },
    title: t({
      zh: "国际象棋术语中英对照",
      en: "Chess Terms: A Glossary from A to Z",
    }),
    lead: t({
      zh: "**看比赛、读棋书、和外国小朋友下棋，常会碰到听不懂的词。**这里按英文字母 A–Z 排了 75 个国际象棋（台湾叫西洋棋）术语，每个词都有中文叫法和一两句解释，重要的配了图。点上面的字母可以直接跳过去；每个词也有自己的链接，可以单独发给别人。",
      en: "**Chess has its own language** — zugzwang, fianchetto, j'adoube… Here are 75 terms from A to Z, each explained in a sentence or two, the important ones with a diagram. Every term also has its usual Chinese name, handy for bilingual families and Chinese-school classes. Jump with the letters below; each term has its own link you can share.",
    }),
    lettersLabel: t({ zh: "按字母跳转", en: "Jump to a letter" }),
    items: [
      {
        id: "algebraic-notation",
        word: "Algebraic notation",
        cn: "代数记谱法",
        text: t({
          zh: "今天通用的记谱方法：每个格子用「字母 + 数字」命名（a–h 列、1–8 行），一步棋写成「棋子字母 + 目标格」，比如 Nf3 是马走到 f3，e4 是兵走到 e4（兵不写字母），吃子加 x（Bxc6）。国际棋联的正式比赛只承认这种记法。见[棋盘的格子名](/rules/chess#board)。",
          en: "The standard way to write moves. Each square is named by a letter (file a–h) and a number (rank 1–8); a move is the piece's letter plus the square it goes to — Nf3 is a knight to f3, e4 is a pawn to e4 (pawns get no letter), and an x means a capture (Bxc6). FIDE uses only this system in its events. See [how the squares are named](/rules/chess#board).",
        }),
      },
      {
        id: "annotation-symbols",
        word: "Annotation symbols",
        cn: "注释符号",
        text: t({
          zh: "棋谱里跟在着法后面的小符号：! 好棋，!! 妙着，? 坏棋，?? 大漏着，!? 有意思的尝试，?! 值得怀疑的一步。+ 是将军，# 是将死。",
          en: "Little marks after a move in printed games: ! a good move, !! a brilliant one, ? a mistake, ?? a blunder, !? an interesting try, ?! a dubious one. + means check and # means checkmate.",
        }),
      },
      {
        id: "back-rank-mate",
        word: "Back-rank mate",
        cn: "底线杀",
        text: t({
          zh: "车或后在对方最后一行将军，王被自己的兵挡住出不来，就被将死了。新手最常见的输法之一。防法是早点给王留一个「透气格」（见 Luft）。更多杀法见[国际象棋基本杀法](/checkmates/chess)。",
          en: "A rook or queen gives check along the last row, and the king is boxed in by its own pawns — checkmate. One of the most common ways beginners lose. The cure is a little escape square for the king (see Luft). More patterns: [basic chess checkmates](/checkmates/chess).",
        }),
      },
      {
        id: "bishop",
        word: "Bishop",
        cn: "象",
        text: t({
          zh: "斜着走、几格都行的棋子，所以一辈子只待在一种颜色的格子上。通常算 3 分。和中国象棋的「相」不同，它能走遍整个棋盘。见[象的走法](/rules/chess#bishop)。",
          en: "The piece that moves any distance diagonally, so it stays on one colour all game. Usually counted as 3 points. See [how the bishop moves](/rules/chess#bishop).",
        }),
      },
      {
        id: "bishop-pair",
        word: "Bishop pair",
        cn: "双象",
        text: t({
          zh: "一方两个象都还在。一个管白格、一个管黑格，配合起来很强，所以很多人觉得双象比「象 + 马」略好一点。",
          en: "Having both bishops: one covers the light squares, the other the dark ones. Together they are strong, so two bishops are usually thought a little better than bishop and knight.",
        }),
      },
      {
        id: "blitz",
        word: "Blitz",
        cn: "超快棋",
        text: t({
          zh: "每方总共 10 分钟或更少的棋（国际棋联的定义）。比它慢、每方 10 到 60 分钟的叫快棋（Rapid）。",
          en: "A game where each player has 10 minutes or less in total (FIDE's definition). Slower games of more than 10 but under 60 minutes each are rapid.",
        }),
      },
      {
        id: "blunder",
        word: "Blunder",
        cn: "大漏着",
        text: t({
          zh: "一步很糟的棋，比如白白丢掉一个子，或者让对方一步将死。棋谱里用 ?? 表示。人人都会犯，大师也不例外；走棋前先看看「对方下一步能吃我什么」，能少犯很多。",
          en: "A really bad move — giving away a piece for nothing, or allowing a quick checkmate. Written ?? in annotations. Everybody blunders, masters too; asking “what can my opponent take next move?” before you move prevents a lot of them.",
        }),
      },
      {
        id: "castling",
        word: "Castling",
        cn: "王车易位",
        text: t({
          zh: "唯一一次同时走两个子：王朝车的方向走两格，车跳到王的另一边。王翼易位记 O-O，后翼易位记 O-O-O。要满足五个条件，见[王车易位](/rules/chess#castling)。",
          en: "The one move that moves two pieces: the king steps two squares towards a rook, and the rook hops to the king's other side. Kingside is written O-O, queenside O-O-O. Five conditions apply — see [castling](/rules/chess#castling).",
        }),
      },
      {
        id: "center",
        word: "Center",
        cn: "中心",
        text: t({
          zh: "棋盘中间的四个格子 d4、e4、d5、e5。站在中心的子能去的地方多，所以开局时大家都抢中心。",
          en: "The four middle squares d4, e4, d5 and e5. Pieces in the center reach more squares, which is why both sides fight for it in the opening.",
        }),
      },
      {
        id: "check",
        word: "Check",
        cn: "将军",
        text: t({
          zh: "王被对方的子攻击。被将军的一方必须马上解围：王走开、挡住，或者吃掉将军的子。见[将军和将死](/rules/chess#check)。",
          en: "A king under attack. The side in check must get out of it at once: move the king, block, or capture the attacker. See [check and checkmate](/rules/chess#check).",
        }),
      },
      {
        id: "checkmate",
        word: "Checkmate",
        cn: "将死",
        text: t({
          zh: "被将军，而且怎么走都解不了。将死对方就赢了，棋局马上结束。常简称 mate。",
          en: "Check with no way out. Checkmate wins the game on the spot. Often shortened to “mate”.",
        }),
      },
      {
        id: "chess-clock",
        word: "Chess clock",
        cn: "棋钟",
        text: t({
          zh: "有两个钟面的计时器：走完一步按一下，自己的钟停、对方的钟走。时间用完一般就输了；但如果对方剩下的子无论怎么走都不可能将死你，就算和棋（国际棋联规则第 6.9 条）。",
          en: "A clock with two faces: press it after your move and your time stops while your opponent's runs. Running out of time normally loses — unless the opponent couldn't possibly checkmate you, in which case it is a draw (FIDE Laws, Article 6.9).",
        }),
      },
      {
        id: "decoy",
        word: "Decoy",
        cn: "引入",
        text: t({
          zh: "用弃子把对方的子（常常是王）「引」到一个倒霉的格子上，再用下一步打击它。见[战术](/tactics/chess)。",
          en: "A sacrifice that lures an enemy piece — often the king — onto a bad square, where the next move hits it. See [chess tactics](/tactics/chess).",
        }),
      },
      {
        id: "deflection",
        word: "Deflection",
        cn: "引离",
        text: t({
          zh: "逼对方一个正在防守的子离开岗位，它原来保护的东西就没人管了。和「引入」正好相反：一个是拉走，一个是拉进来。",
          en: "Forcing a defending piece away from its job, so what it was guarding falls. The opposite of a decoy: one pulls a piece away, the other pulls it in.",
        }),
      },
      {
        id: "desperado",
        word: "Desperado",
        cn: "（没有固定的中文译名）",
        text: t({
          zh: "一个反正要被吃掉的子，临走前先去吃对方一个子，尽量多换回一点。中文里没有固定说法，可以理解成「反正要丢，不如先捞一个」。",
          en: "A piece that is lost anyway grabs something on its way out, to sell itself as dearly as possible. Chinese has no fixed name for it; the idea is “if it's going to die, make it count”.",
        }),
      },
      {
        id: "development",
        word: "Development",
        cn: "出子",
        text: t({
          zh: "开局时把马和象从底线走出来，让它们参加战斗。先出子、早易位，是开局最基本的原则。17 步的[歌剧院对局](/games/chess/opera-game)就是出子快的一方赢了。",
          en: "Bringing the knights and bishops off the back row in the opening so they can join the fight. Develop, then castle — the most basic opening advice. In the 17-move [Opera Game](/games/chess/opera-game) the side that developed faster won.",
        }),
      },
      {
        id: "discovered-attack",
        word: "Discovered attack",
        cn: "闪击",
        text: t({
          zh: "前面的子一走开，后面的车、象或后的攻击线就「露」出来了。如果露出来的是将军，叫闪将（discovered check）。前面那个子同时还能去吃别的东西，对方往往两头顾不过来。",
          en: "One piece moves out of the way and uncovers an attack by the rook, bishop or queen behind it. If the uncovered attack is a check, it's a discovered check. The piece that moved can attack something too, so the opponent can rarely deal with both.",
        }),
      },
      {
        id: "double-check",
        word: "Double check",
        cn: "双将",
        text: t({
          zh: "一步棋让两个子同时将军。挡不住、也吃不完，王只能自己走开，所以双将特别凶。[雷蒂对塔塔科维](/games/chess/reti-tartakower)就是用双将结束的。",
          en: "One move gives check with two pieces at once. You can't block both or capture both, so the king must move — which makes double check deadly. [Réti vs Tartakower](/games/chess/reti-tartakower) ends with one.",
        }),
      },
      {
        id: "doubled-pawns",
        word: "Doubled pawns",
        cn: "叠兵",
        text: t({
          zh: "同一方两个兵站在同一条直线上，一前一后。后面的兵被挡着，两个兵也没法互相保护，通常算一个小缺点。",
          en: "Two pawns of the same side on one file, one behind the other. The back one is stuck and they can't protect each other, so it is usually a small weakness.",
        }),
      },
      {
        id: "draw",
        word: "Draw",
        cn: "和棋",
        text: t({
          zh: "不分胜负。双方同意、逼和、谁都不可能将死对方、三次重复、50 步规则，都会和棋。比赛里和棋各得半分。见[其他和棋](/rules/chess#draw)。",
          en: "A game nobody wins: by agreement, stalemate, when neither side can possibly checkmate, by threefold repetition or the fifty-move rule. In tournaments each player scores half a point. See [draws](/rules/chess#draw).",
        }),
      },
      {
        id: "elo-rating",
        word: "Elo rating",
        cn: "等级分",
        text: t({
          zh: "表示棋力的数字，以发明它的物理学家阿帕德·埃洛命名。赢了比自己分高的人涨得多，输给分低的人掉得多。",
          en: "A number for playing strength, named after the physicist Arpad Elo who devised it. Beat a higher-rated player and you gain a lot; lose to a lower-rated one and you drop a lot.",
        }),
      },
      {
        id: "en-passant",
        word: "En passant",
        cn: "吃过路兵",
        text: t({
          zh: "法语「路过时」的意思。对方的兵第一次走两格，停在你的兵旁边，你可以马上斜着吃掉它，就像它只走了一格。只有紧接着的那一步可以吃。见[吃过路兵](/rules/chess#en-passant)。",
          en: "French for “in passing”. When an enemy pawn moves two squares and lands beside your pawn, you may capture it diagonally as if it had moved one — but only on your very next move. See [en passant](/rules/chess#en-passant).",
        }),
      },
      {
        id: "endgame",
        word: "Endgame",
        cn: "残局",
        text: t({
          zh: "大部分子都换掉以后的阶段。王从躲着变成要冲出来帮忙，兵能不能升变常常决定胜负。最先要学会的是[王车杀单王](/endgames/chess/king-and-rook)。",
          en: "The last stage, when most pieces are gone. The king stops hiding and joins in, and pawn promotion often decides the game. The first one to learn: [king and rook vs king](/endgames/chess/king-and-rook).",
        }),
      },
      {
        id: "exchange",
        word: "Exchange",
        cn: "兑子（交换）",
        text: t({
          zh: "我吃你一个，你吃我一个。价值差不多叫等价交换；「得半子」（winning the exchange）指用马或象换到对方的车。划不划算，先按[棋子价值](/chess-piece-values)算一算。",
          en: "Trading pieces: I take one of yours, you take one of mine. “Winning the exchange” means getting a rook for a knight or bishop. Whether a trade pays off starts with the [piece values](/chess-piece-values).",
        }),
      },
      {
        id: "fianchetto",
        word: "Fianchetto",
        cn: "堡垒象",
        text: t({
          zh: "意大利语「侧翼」的意思：把马前面的兵走一格（g3 或 b3），象出到 g2 或 b2，对着长长的大斜线。中文也叫侧翼出象。见[开局入门](/openings/chess)。",
          en: "From the Italian for “little flank”: push the knight's pawn one square (g3 or b3) and put the bishop on g2 or b2, aiming down the long diagonal. See [chess openings](/openings/chess).",
        }),
      },
      {
        id: "fide",
        word: "FIDE",
        cn: "国际棋联（国际象棋联合会）",
        text: t({
          zh: "国际象棋的世界组织，1924 年在巴黎成立，负责《国际象棋规则》、等级分和世界冠军赛。规则原文见[国际棋联手册](https://handbook.fide.com/chapter/E012023)。",
          en: "The world chess federation, founded in Paris in 1924. It writes the Laws of Chess and runs ratings and the world championship. The rules: [FIDE Handbook](https://handbook.fide.com/chapter/E012023).",
        }),
      },
      {
        id: "fifty-move-rule",
        word: "Fifty-move rule",
        cn: "50 步规则",
        text: t({
          zh: "双方各走了 50 步，中间没有吃子、也没有走兵，就可以要求判和。正式比赛里要棋手提出；到 75 步才自动判和。纸上谈兵到 50 步就自动判和。",
          en: "After 50 moves by each side with no capture and no pawn move, a draw can be claimed. Over the board a player must claim it; at 75 moves it is automatic. On Paper Generals the game is drawn automatically at 50.",
        }),
      },
      {
        id: "file",
        word: "File",
        cn: "直线（列）",
        text: t({
          zh: "棋盘上竖着的一列格子，用字母 a–h 表示。横着的叫 rank（横线）。",
          en: "A column of squares running up the board, lettered a–h. A row across is a rank.",
        }),
      },
      {
        id: "fools-mate",
        word: "Fool's mate",
        cn: "愚者自将（两步杀）",
        text: t({
          zh: "最快的将死：1.f3 e5 2.g4 Qh4#，白方只走了两步就被将死。只有白方连走两步坏棋才会出现，所以叫「愚者」。",
          en: "The fastest checkmate: 1.f3 e5 2.g4 Qh4# — White is mated after two moves. It only happens after two bad moves by White, hence the name.",
        }),
      },
      {
        id: "fork",
        word: "Fork",
        cn: "捉双（双重攻击）",
        text: t({
          zh: "一个子同时攻击对方两个子，对方只能救一个。马最会捉双，比如同时将军和捉车（叫「马叉」）。见[捉双](/tactics/chess/fork)。",
          en: "One piece attacks two enemy pieces at once, and only one can be saved. Knights are famous for it — a check and an attack on a rook in one jump. See [the fork](/tactics/chess/fork).",
        }),
      },
      {
        id: "gambit",
        word: "Gambit",
        cn: "弃兵开局",
        text: t({
          zh: "开局时故意送掉一个兵（有时更多），换来更快的出子或进攻。有名的有后翼弃兵（1.d4 d5 2.c4）和王翼弃兵（1.e4 e5 2.f4）。见[开局入门](/openings/chess)。",
          en: "An opening where you give away a pawn (sometimes more) on purpose to get ahead in development or attack. Famous ones: the Queen's Gambit (1.d4 d5 2.c4) and the King's Gambit (1.e4 e5 2.f4). See [chess openings](/openings/chess).",
        }),
      },
      {
        id: "grandmaster",
        word: "Grandmaster",
        cn: "国际特级大师",
        text: t({
          zh: "国际棋联授予的最高终身称号，缩写 GM。下面还有国际大师（IM）、棋联大师（FM）等称号。",
          en: "The highest title FIDE awards, for life; written GM. Below it come International Master (IM), FIDE Master (FM) and others.",
        }),
      },
      {
        id: "hanging-piece",
        word: "Hanging piece",
        cn: "没有保护的子",
        text: t({
          zh: "被攻击、却没有人保护的子，对方可以白白吃掉。每走一步前都看一看：我有没有子悬着？对方有没有子悬着？[每日一题](/puzzles)的 ★★ 题就是练这个。",
          en: "A piece that is attacked and not defended — free for the taking. Before every move, look: is anything of mine hanging? Is anything of theirs? The ★★ [daily puzzles](/puzzles) train exactly that.",
        }),
      },
      {
        id: "illegal-move",
        word: "Illegal move",
        cn: "违例着法",
        text: t({
          zh: "不合规则的一步，比如走了以后自己的王被将军。正式比赛里要退回重走，对手加时间；同一个人第二次违例就判负（国际棋联规则第 7.5 条）。在网上下棋，违例的棋根本走不出去。",
          en: "A move the rules don't allow, such as one that leaves your own king in check. In FIDE events it is taken back and the opponent gets extra time; a second illegal move by the same player loses (Article 7.5). Online, an illegal move simply can't be made.",
        }),
      },
      {
        id: "initiative",
        word: "Initiative",
        cn: "主动权",
        text: t({
          zh: "一直是你在出招、对方在应付的状态。有主动权的一方可以选择在哪里打仗。",
          en: "When you keep making threats and your opponent keeps having to answer them. The side with the initiative chooses where the fight happens.",
        }),
      },
      {
        id: "isolated-pawn",
        word: "Isolated pawn",
        cn: "孤兵",
        text: t({
          zh: "两边相邻的直线上都没有自己的兵，没有兵能保护它，只能靠别的子守着。",
          en: "A pawn with no friendly pawns on the files next to it, so no pawn can ever protect it; other pieces have to.",
        }),
      },
      {
        id: "jadoube",
        word: "J'adoube",
        cn: "我摆正一下",
        text: t({
          zh: "法语「我调整一下」。轮到你走、想把歪了的棋子摆正时，先说「j'adoube」（或者「我摆正」）再碰，就不算摸子（国际棋联规则第 4.2.1 条）。不说就碰，可能就得走这个子。",
          en: "French for “I adjust”. When it's your move and you want to straighten a piece on its square, say “j'adoube” (or “I adjust”) first — then touching it doesn't count as touch-move (FIDE Laws, Article 4.2.1). Touch it without saying so and you may have to move it.",
        }),
      },
      {
        id: "king",
        word: "King",
        cn: "王",
        text: t({
          zh: "最重要的棋子：向任何方向走一格，被将死就输了。它不能被交换，所以没有分值；到了残局却是一员猛将。见[王的走法](/rules/chess#king)。",
          en: "The most important piece: one square in any direction, and checkmate means losing. It is never traded, so it has no point value — yet in the endgame it becomes a strong fighter. See [how the king moves](/rules/chess#king).",
        }),
      },
      {
        id: "kingside",
        word: "Kingside",
        cn: "王翼",
        text: t({
          zh: "开局时王所在的那一半棋盘，也就是 e 到 h 这四条直线。另一半是后翼。",
          en: "The half of the board where the kings start: the e- to h-files. The other half is the queenside.",
        }),
      },
      {
        id: "knight",
        word: "Knight",
        cn: "马",
        text: t({
          zh: "走 L 形、能跳过别的子的棋子，通常算 3 分。它没有中国象棋那样的「蹩马腿」。见[马的走法](/rules/chess#knight)。",
          en: "The piece that moves in an L and jumps over others; usually 3 points. See [how the knight moves](/rules/chess#knight).",
        }),
      },
      {
        id: "luft",
        word: "Luft",
        cn: "透气格",
        text: t({
          zh: "德语「空气」。把王前面的一个兵（常常是 h 兵）走一格，给王留个出口，免得被底线杀。",
          en: "German for “air”: moving one of the pawns in front of the castled king (often the h-pawn) so the king has an escape square and can't be mated on the back rank.",
        }),
      },
      {
        id: "major-piece",
        word: "Major piece",
        cn: "重子",
        text: t({
          zh: "后和车。它们单独配合王就能将死光杆的王。",
          en: "The queen and the rooks. Either one, with its king, can checkmate a bare king.",
        }),
      },
      {
        id: "material",
        word: "Material",
        cn: "子力",
        text: t({
          zh: "一方在棋盘上还剩的子加起来值多少。「多一个子」「子力占优」说的就是这个，按[棋子价值](/chess-piece-values)来算。",
          en: "What all your pieces on the board add up to. “Up a piece” or “ahead in material” is about this, counted with the [piece values](/chess-piece-values).",
        }),
      },
      {
        id: "middlegame",
        word: "Middlegame",
        cn: "中局",
        text: t({
          zh: "开局出完子以后、残局之前的阶段，战术和进攻大多发生在这里。",
          en: "The part after the opening, once the pieces are out, and before the endgame. Most attacks and tactics happen here.",
        }),
      },
      {
        id: "minor-piece",
        word: "Minor piece",
        cn: "轻子",
        text: t({
          zh: "马和象，各算 3 分左右。",
          en: "The knights and bishops, about 3 points each.",
        }),
      },
      {
        id: "open-file",
        word: "Open file",
        cn: "开放线",
        text: t({
          zh: "一条上面没有任何兵的直线。车最喜欢待在开放线上，能一路冲到对方阵地。",
          en: "A file with no pawns on it. Rooks love open files: they can run all the way into the opponent's camp.",
        }),
      },
      {
        id: "opening",
        word: "Opening",
        cn: "开局",
        text: t({
          zh: "一盘棋的头十几步。原则是：抢中心、出马象、早易位、别老动同一个子。见[开局入门](/openings/chess)。",
          en: "The first ten moves or so. The principles: fight for the center, develop knights and bishops, castle early, don't move the same piece twice without a reason. See [chess openings](/openings/chess).",
        }),
      },
      {
        id: "opposition",
        word: "Opposition",
        cn: "对王",
        text: t({
          zh: "两个王在同一条线上面对面，中间隔一个格子。这时谁该走谁吃亏，所以「抢对王」在兵残局里非常要紧。",
          en: "The two kings facing each other with one square between them. Whoever has to move must give way, so “taking the opposition” matters a lot in pawn endgames.",
        }),
      },
      {
        id: "outpost",
        word: "Outpost",
        cn: "前哨（据点）",
        text: t({
          zh: "对方的兵再也赶不走的好格子，通常有自己的兵保护。马站在前哨上特别厉害。",
          en: "A strong square that enemy pawns can never attack, usually protected by your own pawn. A knight on an outpost is a monster.",
        }),
      },
      {
        id: "overloading",
        word: "Overloading",
        cn: "超负荷",
        text: t({
          zh: "对方一个子同时要守两样东西，你去打其中一样，它顾此失彼。见[战术](/tactics/chess)。",
          en: "One enemy piece has two jobs at once; hit one of them and it can't do the other. See [chess tactics](/tactics/chess).",
        }),
      },
      {
        id: "passed-pawn",
        word: "Passed pawn",
        cn: "通路兵",
        text: t({
          zh: "前面和左右两条直线上都没有对方的兵挡它、吃它的兵，可以一路冲去升变。",
          en: "A pawn with no enemy pawns ahead of it on its own file or the files next to it — nothing can stop it with a pawn on its way to promotion.",
        }),
      },
      {
        id: "pawn",
        word: "Pawn",
        cn: "兵",
        text: t({
          zh: "最小的棋子，算 1 分：直着走、斜着吃，走到底能升变。严格地说，英语里 piece 不包括兵。见[兵的走法](/rules/chess#pawn)。",
          en: "The smallest unit, worth 1 point: it moves straight, captures diagonally and promotes at the far end. Strictly speaking, pawns aren't “pieces” in chess English. See [how the pawn moves](/rules/chess#pawn).",
        }),
      },
      {
        id: "perpetual-check",
        word: "Perpetual check",
        cn: "长将",
        text: t({
          zh: "一方不停地将军，对方躲不掉。国际象棋里长将不算犯规，局面重复三次就和棋——这和中国象棋「长将判负」不一样。",
          en: "Endless checks the other side can't escape. In chess it isn't against the rules: the position repeats and the game is drawn. (In xiangqi, perpetual check loses.)",
        }),
      },
      {
        id: "piece",
        word: "Piece",
        cn: "棋子",
        text: t({
          zh: "广义指棋盘上所有的子；严格说只指王、后、车、象、马，不包括兵。",
          en: "Loosely, anything on the board; strictly, the king, queen, rooks, bishops and knights — not the pawns.",
        }),
      },
      {
        id: "pin",
        word: "Pin",
        cn: "牵制",
        text: t({
          zh: "车、象或后攻击一个子，它后面站着更值钱的子。如果后面是王，前面的子根本不能动（绝对牵制）。见[战术](/tactics/chess)。",
          en: "A rook, bishop or queen attacks a piece that has something more valuable behind it. If the king is behind, the pinned piece may not move at all (an absolute pin). See [chess tactics](/tactics/chess).",
        }),
      },
      {
        id: "promotion",
        word: "Promotion",
        cn: "升变",
        text: t({
          zh: "兵走到对方最后一行，必须变成后、车、象或马。大多数时候选后。见[升变](/rules/chess#promotion)。",
          en: "A pawn reaching the far row must become a queen, rook, bishop or knight — usually a queen. See [promotion](/rules/chess#promotion).",
        }),
      },
      {
        id: "queen",
        word: "Queen",
        cn: "后",
        text: t({
          zh: "最强的棋子：横、竖、斜都能走，几格都行，通常算 9 分。见[后的走法](/rules/chess#queen)和[后值几分](/chess-piece-values#queen)。",
          en: "The strongest piece: any distance in a straight line or diagonal; usually 9 points. See [how the queen moves](/rules/chess#queen) and [how much a queen is worth](/chess-piece-values#queen).",
        }),
      },
      {
        id: "queenside",
        word: "Queenside",
        cn: "后翼",
        text: t({
          zh: "开局时后所在的那一半棋盘，也就是 a 到 d 这四条直线。",
          en: "The half of the board where the queens start: the a- to d-files.",
        }),
      },
      {
        id: "rank",
        word: "Rank",
        cn: "横线（行）",
        text: t({
          zh: "棋盘上横着的一行格子，用数字 1–8 表示。白方从第 1 行看起。",
          en: "A row of squares across the board, numbered 1–8 from White's side.",
        }),
      },
      {
        id: "rapid",
        word: "Rapid",
        cn: "快棋",
        text: t({
          zh: "每方 10 分钟以上、60 分钟以下的棋（国际棋联的定义）。再快就是超快棋（Blitz）。",
          en: "Games with more than 10 but less than 60 minutes for each player (FIDE's definition). Faster than that is blitz.",
        }),
      },
      {
        id: "resign",
        word: "Resign",
        cn: "认输",
        text: t({
          zh: "觉得赢不了，主动认负，棋局马上结束。大师之间很少下到真的将死，多数是一方认输。",
          en: "Giving up the game because you can't win; it ends at once. Between strong players most games end this way rather than with an actual checkmate.",
        }),
      },
      {
        id: "rook",
        word: "Rook",
        cn: "车",
        text: t({
          zh: "横竖直走、几格都行，通常算 5 分。英文 rook 来自波斯语 rukh（战车）；有人叫它 castle（城堡），但正式叫法是 rook。见[车的走法](/rules/chess#rook)。",
          en: "Moves any distance straight; usually 5 points. The name comes from the Persian rukh, a chariot. Some people call it a castle, but rook is the proper name. See [how the rook moves](/rules/chess#rook).",
        }),
      },
      {
        id: "sacrifice",
        word: "Sacrifice",
        cn: "弃子",
        text: t({
          zh: "故意让对方吃掉自己的子，换来进攻或将杀。[不朽之局](/games/chess/immortal-game)里，安德森送掉了双车和后还赢了。",
          en: "Giving up material on purpose for an attack or a mate. In the [Immortal Game](/games/chess/immortal-game), Anderssen gave away both rooks and his queen and still won.",
        }),
      },
      {
        id: "scholars-mate",
        word: "Scholar's mate",
        cn: "学者杀（四步杀）",
        text: t({
          zh: "后和象一起打 f7（黑方是 f2）的快速将杀，最常见的是 1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6?? 4.Qxf7#。知道怎么防，就不怕了。见[学者杀](/checkmates/chess/scholars-mate)。",
          en: "A quick mate with queen and bishop hitting f7 (f2 for Black), most often 1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6?? 4.Qxf7#. Easy to stop once you know it — see [Scholar's mate](/checkmates/chess/scholars-mate).",
        }),
      },
      {
        id: "simul",
        word: "Simul",
        cn: "车轮战",
        text: t({
          zh: "全称 simultaneous exhibition：一位强手同时和很多人下，从一块棋盘走到下一块。",
          en: "Short for simultaneous exhibition: one strong player takes on many opponents at once, walking from board to board.",
        }),
      },
      {
        id: "skewer",
        word: "Skewer",
        cn: "串击",
        text: t({
          zh: "和牵制反过来：前面是更值钱的子（常常是王），它躲开以后，后面的子就被吃掉。",
          en: "A pin in reverse: the more valuable piece (often the king) is in front; when it steps aside, the piece behind it is taken.",
        }),
      },
      {
        id: "smothered-mate",
        word: "Smothered mate",
        cn: "闷杀",
        text: t({
          zh: "王被自己的子团团围住，马一将军就死了。马能跳，别的子挡不住它。",
          en: "A king surrounded by its own pieces is mated by a knight — the one piece that can't be blocked.",
        }),
      },
      {
        id: "stalemate",
        word: "Stalemate",
        cn: "逼和",
        text: t({
          zh: "轮到一方走，他没被将军，却一步合法的棋都没有：和棋！快赢的时候千万别把对方逼得动不了。中国象棋相反，没棋走算输（困毙）。",
          en: "The side to move is not in check but has no legal move: a draw! When you're winning, don't leave the other king without a move. (In xiangqi it's the opposite: no move means you lose.)",
        }),
      },
      {
        id: "tempo",
        word: "Tempo",
        cn: "先手（一步棋的时间）",
        text: t({
          zh: "一步棋的时间。逼对方浪费一步，叫「赢得一先」；同一个子来回走，就是在丢先手。",
          en: "One move's worth of time. Making the opponent waste a move gains a tempo; moving the same piece back and forth loses tempi.",
        }),
      },
      {
        id: "threefold-repetition",
        word: "Threefold repetition",
        cn: "三次重复",
        text: t({
          zh: "同一个局面（同一方走、走法也一样）出现第三次，可以要求判和。正式比赛要棋手提出，出现五次才自动判和；纸上谈兵第三次就自动判和。",
          en: "When the same position (same side to move, same possible moves) occurs for the third time, a draw can be claimed. Over the board a player must claim it and only the fifth time is automatic; on Paper Generals the third time draws automatically.",
        }),
      },
      {
        id: "touch-move",
        word: "Touch-move rule",
        cn: "摸子走子",
        text: t({
          zh: "轮到你走时，故意碰了自己的子就得走它（只要它能走），碰了对方的子就得吃它（只要能吃）。想摆正棋子，先说 j'adoube（国际棋联规则第 4.3 条）。",
          en: "When it's your move, deliberately touching one of your pieces means you must move it (if it can move), and touching an enemy piece means you must capture it (if you can). To straighten a piece, say j'adoube first (FIDE Laws, Article 4.3).",
        }),
      },
      {
        id: "trap",
        word: "Trap",
        cn: "陷阱",
        text: t({
          zh: "看上去送了个便宜，对方一吃就上当。最有名的之一是只有 7 步的[勒加尔陷阱](/games/chess/legal-trap)。",
          en: "A move that looks like a gift, but taking it is a mistake. One of the most famous lasts just seven moves: [the Légal trap](/games/chess/legal-trap).",
        }),
      },
      {
        id: "underpromotion",
        word: "Underpromotion",
        cn: "低升变",
        text: t({
          zh: "兵升变时不选后，选车、象或马。很少见，但有时变后会逼和对方，或者只有变马才能将军。",
          en: "Promoting to a rook, bishop or knight instead of a queen. Rare, but sometimes a queen would give stalemate, or only a knight gives check.",
        }),
      },
      {
        id: "zugzwang",
        word: "Zugzwang",
        cn: "迫移（也译楚茨文格）",
        text: t({
          zh: "德语「被迫走棋」。轮到你走，可是走哪一步都会变坏——要是能「跳过不走」就好了。图里轮到黑方：黑王只能走到 b7，白王就能保护兵升变；如果轮到白方走，反而只能逼和或者丢兵。",
          en: "German for “compulsion to move”: it's your turn, and every move makes things worse — you'd love to pass, but you can't. In the diagram it's Black's move: the king must go to b7, and White's king escorts the pawn to promotion. With White to move it would only be a draw.",
        }),
      },
      {
        id: "zwischenzug",
        word: "Zwischenzug",
        cn: "中间着",
        text: t({
          zh: "德语「中间的一步」。对方以为你会马上吃回来，你却先走一步更厉害的（比如将军），再回头吃。见[战术](/tactics/chess)。",
          en: "German for “in-between move”: instead of the expected recapture, you first play something stronger — often a check — and only then take back. See [chess tactics](/tactics/chess).",
        }),
      },
    ],
    /** Alt text of each term's diagram (content/chess-terms.ts TERM_FIGURES). */
    alts: {
      "back-rank-mate": t({
        zh: "底线杀：白车在第 8 行将军，黑王被自己的三个兵挡住",
        en: "Back-rank mate: the white rook checks on the 8th rank, the black king is hemmed in by its own pawns",
      }),
      castling: t({
        zh: "王车易位：王向车走两格，车跳到王的另一边",
        en: "Castling: the king moves two squares towards the rook, the rook jumps to its other side",
      }),
      "discovered-attack": t({
        zh: "闪击：白象吃掉 b7 的黑后，同时让开 e 线，白车将军",
        en: "Discovered attack: the white bishop takes the queen on b7 and uncovers the rook's check on the e-file",
      }),
      "en-passant": t({
        zh: "吃过路兵：黑兵刚从 d7 走到 d5，白兵从 e5 斜吃到 d6",
        en: "En passant: Black's pawn just moved d7–d5, White's pawn on e5 captures onto d6",
      }),
      fianchetto: t({
        zh: "堡垒象：白方走了 g3，象出到 g2，对着长斜线",
        en: "Fianchetto: White has played g3 and put the bishop on g2, aiming down the long diagonal",
      }),
      fork: t({
        zh: "捉双：白马跳到 c7，同时将军和攻击 a8 的黑车",
        en: "Fork: the white knight on c7 checks the king and attacks the rook on a8",
      }),
      pin: t({
        zh: "牵制：b5 的白象盯住 c6 的黑马，马后面是黑王",
        en: "Pin: the white bishop on b5 pins the black knight on c6 to the king behind it",
      }),
      promotion: t({
        zh: "升变：白兵从 b7 走到 b8，变成后",
        en: "Promotion: the white pawn goes from b7 to b8 and becomes a queen",
      }),
      skewer: t({
        zh: "串击：白象将军 d5 的黑王，王后面的 g8 站着黑后",
        en: "Skewer: the white bishop checks the black king on d5, with the black queen behind it on g8",
      }),
      "smothered-mate": t({
        zh: "闷杀：白马在 f7 将军，h8 的黑王被自己的车和兵围住",
        en: "Smothered mate: the white knight on f7 checks the king on h8, boxed in by its own rook and pawns",
      }),
      stalemate: t({
        zh: "逼和：轮到黑方，黑王没被将军，却没有一步能走",
        en: "Stalemate: Black to move, the king is not in check but has no legal move",
      }),
      zugzwang: t({
        zh: "迫移：黑方先走，黑王只能去 b7，白兵就能升变",
        en: "Zugzwang: Black to move, the king can only go to b7 and the white pawn will promote",
      }),
    },
    sections: [
      {
        id: "how-to-use",
        heading: t({ zh: "怎么用这张表", en: "How to use this glossary" }),
        paragraphs: [
          t({
            zh: "**先认最常用的 10 个：**将军、将死、逼和、王车易位、吃过路兵、升变、捉双、牵制、子力、开局。会了这几个，大部分讲解都能看懂。",
            en: "**Start with the ten you'll meet most:** check, checkmate, stalemate, castling, en passant, promotion, fork, pin, material and opening. With those, most chess explanations make sense.",
          }),
          t({
            zh: "**中英对照，两边都能用。**中文学校和双语家庭可以把英文词和中文叫法一起记：读英文棋书、看国外比赛直播、和外国小朋友在网上下棋时都用得上。",
            en: "**Bilingual on purpose.** Each term carries its usual Chinese name too — useful for Chinese-school classes, bilingual families, or anyone following games in both languages.",
          }),
          t({
            zh: "规则方面的词（摸子走子、违例着法、和棋）以国际棋联的《[国际象棋规则](https://handbook.fide.com/chapter/E012023)》为准；纸上谈兵网上对局的判法写在[国际象棋规则](/rules/chess)页。",
            en: "Rules terms (touch-move, illegal moves, draws) follow the [FIDE Laws of Chess](https://handbook.fide.com/chapter/E012023); how Paper Generals decides online games is on our [chess rules](/rules/chess) page.",
          }),
        ],
      },
      {
        id: "next",
        heading: t({ zh: "接下来", en: "What next" }),
        paragraphs: [
          t({
            zh: "词认得了，就动手试试：[国际象棋入门课](/learn/chess)一步步带你走，[每日一题](/puzzles)天天有新题，[战术](/tactics/chess)和[基本杀法](/checkmates/chess)把捉双、牵制、底线杀都摆出来让你练。想打印一页放在棋盘旁边？下载[一页纸速查表](/printables/chess-cheat-sheet)。准备好了就[和电脑下一盘](/ai)。",
            en: "Now put the words to work: our [chess lesson](/learn/chess) walks you through the rules, [daily puzzles](/puzzles) bring a new one every day, and the [tactics](/tactics/chess) and [checkmates](/checkmates/chess) pages let you practise forks, pins and back-rank mates. Want a page beside the board? Print the [one-page cheat sheet](/printables/chess-cheat-sheet). Ready? [Play the computer](/ai).",
          }),
          t({
            zh: "也会下中国象棋？两种棋的区别看[中国象棋和国际象棋的区别](/xiangqi-vs-chess)，两种棋的棋子值几分看[棋子价值](/chess-piece-values)。",
            en: "Play xiangqi too? See [xiangqi vs chess](/xiangqi-vs-chess) for the differences and [piece values](/chess-piece-values) for what every piece of both games is worth.",
          }),
        ],
      },
    ],
  },
} satisfies Dictionary;

export default chessTermsPage;
