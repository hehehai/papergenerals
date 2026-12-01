import { type Dictionary, insert, t } from "intlayer";

/** Words shared by the content pages (rules, checkmates, famous games). */
const contentUi = {
  key: "content-ui",
  content: {
    crumbs: {
      home: t({ zh: "首页", en: "Home" }),
      learn: t({ zh: "学下棋", en: "Learn" }),
      games: t({ zh: "名局", en: "Famous games" }),
      printables: t({ zh: "打印资料", en: "Printables" }),
      tactics: t({ zh: "国际象棋战术", en: "Chess tactics" }),
    },
    /**
     * The byline: who wrote it, and how the chess on the page was checked
     * — only what was really done for that page (threads/45; the engine
     * records are in the threads named in docs/内容页开发.md §3).
     */
    bylines: {
      // legality only (rules pages, checkmate patterns, kids' guides, glossary)
      rules: insert(
        t({
          zh: "作者 {{name}} · 着法和局面都用网站下棋用的走法生成器检查过",
          en: "By {{name}} · every move and position checked with the move generator our games run on",
        })
      ),
      // chess pages that say a move is good or bad (Stockfish)
      stockfish: insert(
        t({
          zh: "作者 {{name}} · 着法用走法生成器检查过，好坏用 Stockfish 核对过",
          en: "By {{name}} · moves checked with our move generator, good and bad moves with Stockfish",
        })
      ),
      // xiangqi famous games (Pikafish and chessdb.cn)
      pikafish: insert(
        t({
          zh: "作者 {{name}} · 着法用走法生成器检查过，好坏用 Pikafish 和象棋云库核对过",
          en: "By {{name}} · moves checked with our move generator, good and bad moves with Pikafish and the chessdb.cn cloud library",
        })
      ),
      // xiangqi pages checked with Pikafish only (xiangqi pieces: the 「试一试」)
      pikafishOnly: insert(
        t({
          zh: "作者 {{name}} · 着法用走法生成器检查过，好坏用 Pikafish 核对过",
          en: "By {{name}} · moves checked with our move generator, good and bad moves with Pikafish",
        })
      ),
      // both games (piece values)
      engines: insert(
        t({
          zh: "作者 {{name}} · 着法用走法生成器检查过，好坏用 Stockfish（国际象棋）和 Pikafish（中国象棋）核对过",
          en: "By {{name}} · moves checked with our move generator, good and bad moves with Stockfish (chess) and Pikafish (xiangqi)",
        })
      ),
      // king and rook (the Lichess tablebase)
      tablebase: insert(
        t({
          zh: "作者 {{name}} · 着法用走法生成器检查过，步数用 Lichess 残局库核对过",
          en: "By {{name}} · moves checked with our move generator, move counts with the Lichess endgame tablebase",
        })
      ),
      // daily puzzles
      puzzles: insert(
        t({
          zh: "作者 {{name}} · 每道题都用走法生成器逐步检查过",
          en: "By {{name}} · every puzzle checked move by move with our move generator",
        })
      ),
      // research pages (benefits of chess): studies checked against their abstracts
      research: insert(
        t({
          zh: "作者 {{name}} · 引用的研究都核对过论文摘要或全文，题目用走法生成器检查过",
          en: "By {{name}} · every study checked against its published abstract or full text, puzzles with our move generator",
        })
      ),
      // history pages (history of chess / xiangqi): facts checked against two sources
      history: insert(
        t({
          zh: "作者 {{name}} · 主要史实都对照过至少两个来源；只有一个来源的地方，写明了是谁说的",
          en: "By {{name}} · main facts checked against at least two sources; where there is only one, we say who said it",
        })
      ),
      // player / event pages with both historical facts and Stockfish-checked chess
      historyStockfish: insert(
        t({
          zh: "作者 {{name}} · 主要史实对照至少两个来源，棋局和题目用走法生成器与 Stockfish 核对过",
          en: "By {{name}} · main facts checked against at least two sources; game moves and puzzles checked with our move generator and Stockfish",
        })
      ),
      // players pages (xiangqi masters): facts checked against two sources + game/puzzles with Pikafish
      playersXiangqi: insert(
        t({
          zh: "作者 {{name}} · 人物与赛事史实对照过至少两个来源，棋局与题目用走法生成器和 Pikafish 核对过",
          en: "By {{name}} · facts checked against at least two sources; game and puzzles checked with our move generator and Pikafish",
        })
      ),
    },
    bylinePlain: insert(t({ zh: "作者 {{name}}", en: "By {{name}}" })),
    toc: t({ zh: "这一页讲什么", en: "On this page" }),
    /** 「快问快答」 (quick-answers.tsx), before a page's 「接下来」. */
    quickAnswers: t({ zh: "快问快答", en: "Quick answers" }),
    colon: t({ zh: "：", en: ": " }),
    figure: t({ zh: "图", en: "Diagram" }),
    island: {
      board3d: t({ zh: "3D 棋盘", en: "3D board" }),
      board2d: t({ zh: "2D 棋盘", en: "2D board" }),
      boardSwitch: t({ zh: "换棋盘", en: "Board style" }),
      loading: t({ zh: "棋盘马上就来…", en: "Setting up the board…" }),
      start: t({ zh: "回到开头", en: "Back to the start" }),
      prev: t({ zh: "上一步", en: "Previous move" }),
      next: t({ zh: "下一步", en: "Next move" }),
      end: t({ zh: "跳到最后", en: "Go to the end" }),
      play: t({ zh: "自动播放", en: "Play" }),
      pause: t({ zh: "暂停", en: "Pause" }),
      atStart: t({ zh: "开始局面", en: "Starting position" }),
      /** The replay's position: by move number (a move = White's and Black's turn), like the text's 「17 步」. */
      moveOf: insert(
        t({ zh: "第 {{move}} 回合 · {{side}}", en: "Move {{move}} · {{side}}" })
      ),
      continueAi: t({
        zh: "从这个局面和电脑接着下",
        en: "Play on from here against the computer",
      }),
      tryTitle: t({ zh: "试一试", en: "Try it" }),
      yourMove: insert(t({ zh: "轮到{{side}}走。", en: "{{side}} to move." })),
      right: t({ zh: "对啦！将死了！", en: "Yes! That's checkmate!" }),
      /** Xiangqi: the last move leaves the other side without a move (困毙, a win too). */
      rightStuck: t({
        zh: "对啦！对方一步棋也走不了，这叫「困毙」，也算赢！",
        en: "Yes! The other side has no move left — in xiangqi that's a win too!",
      }),
      rightStep: t({
        zh: "走得好！看对方怎么应……",
        en: "Good move! Now watch the reply…",
      }),
      notMate: t({
        zh: "这步可以走，但还没有将死。再找找！",
        en: "That's a legal move, but it isn't checkmate yet. Look again!",
      }),
      notCheck: t({
        zh: "这步没有将军，对方还能慢慢想办法。",
        en: "That move isn't even check, so the other side has time.",
      }),
      /** Chess: the wrong move left the other side without a move, not in check (a draw). */
      notStalemate: t({
        zh: "哎呀，逼和了！对方没被将军，却一步棋也走不了，这是和棋。再找一步将军的棋！",
        en: "Oops, that's stalemate! The other side isn't in check but has no move — a draw. Find a move that gives check!",
      }),
      /** 「试一试」防守 (/checkmates/chess/scholars-mate): the reader's move holds. */
      defended: t({ zh: "防住了！", en: "Well defended!" }),
      rightPiece: t({
        zh: "对啦！吃到子了！",
        en: "Yes! You won a piece!",
      }),
      notPiece: t({
        zh: "这步不是答案，还有一步能赢得更多。再找找！",
        en: "Not this one — another move wins more. Look again!",
      }),
      /** 规则小题 (goal "move"): the move asked for; the page's reason follows. */
      rightMove: t({ zh: "对啦！", en: "Yes!" }),
      notMove: t({
        zh: "这步可以走，但不是这道题要找的那一步。再看看题目！",
        en: "That move is allowed, but it isn't the one this puzzle asks for. Read the question again!",
      }),
      notMoveDraw: t({
        zh: "哎呀，逼和了！对方没被将军，却一步棋也走不了，这盘棋就和了。再想想！",
        en: "Oops, that's stalemate! The other side isn't in check but has no move, so the game is a draw. Think again!",
      }),
      illegal: t({
        zh: "这步不合规则，换一步试试。",
        en: "That move isn't allowed. Try another one.",
      }),
      again: t({ zh: "再来一次", en: "Try again" }),
      showAnswer: t({ zh: "看答案", en: "Show the answer" }),
      answer: t({ zh: "答案", en: "Answer" }),
      /** Between the game's moves and a puzzle's moves past a resignation. */
      pastEnd: t({
        zh: "（对局到这里就认输了，题目接着走：）",
        en: "(the game ended here with a resignation; the puzzle goes on:)",
      }),
      hintTap: t({
        zh: "点一个棋子，再点它要去的地方。",
        en: "Tap a piece, then tap where it should go.",
      }),
      sides: {
        r: {
          xiangqi: t({ zh: "红方", en: "Red" }),
          chess: t({ zh: "白方", en: "White" }),
        },
        b: {
          xiangqi: t({ zh: "黑方", en: "Black" }),
          chess: t({ zh: "黑方", en: "Black" }),
        },
      },
    },
    moveList: {
      title: t({ zh: "完整棋谱", en: "All the moves" }),
      white: t({ zh: "白方", en: "White" }),
      black: t({ zh: "黑方", en: "Black" }),
    },
  },
} satisfies Dictionary;

export default contentUi;
