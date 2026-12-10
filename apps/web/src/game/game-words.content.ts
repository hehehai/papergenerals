import { type Dictionary, insert, t } from "intlayer";

/**
 * Words every game screen uses (rooms, 人机, replay, result): sides, clocks,
 * end reasons, verdicts, piece names (game/game-words.ts `useGameWords`).
 */
const gameWordsContent = {
  key: "game-words",
  content: {
    side: {
      r: t({ zh: "红方", en: "Red" }),
      b: t({ zh: "黑方", en: "Black" }),
    },
    toMove: {
      r: t({ zh: "红方走棋", en: "Red to move" }),
      b: t({ zh: "黑方走棋", en: "Black to move" }),
    },
    noClock: t({ zh: "不限时", en: "No clock" }),
    minutes: insert(t({ zh: "{{m}} 分钟", en: "{{m}} min" })),
    round: insert(t({ zh: "第 {{n}} 回合", en: "Round {{n}}" })),
    /** Names of the pieces (tooltips, hints); the pieces themselves keep their 汉字. */
    piece: {
      K: t({ zh: "帅/将", en: "General" }),
      A: t({ zh: "仕/士", en: "Advisor" }),
      B: t({ zh: "相/象", en: "Elephant" }),
      N: t({ zh: "马", en: "Horse" }),
      R: t({ zh: "车", en: "Chariot" }),
      C: t({ zh: "炮", en: "Cannon" }),
      P: t({ zh: "兵/卒", en: "Soldier" }),
    },
    /** Neutral end reasons (spectators / draws). */
    reason: {
      checkmate: t({ zh: "绝杀", en: "Checkmate" }),
      stalemate: t({ zh: "困毙", en: "No moves left" }),
      resign: t({ zh: "认输", en: "Resigned" }),
      timeout: t({ zh: "超时", en: "Out of time" }),
      repetition: t({
        zh: "重复局面判和",
        en: "Draw by repetition",
      }),
      perpetual_check: t({
        zh: "长将判负",
        en: "Lost by perpetual check",
      }),
      move_limit: t({
        zh: "六十回合无吃子判和",
        en: "Draw: 60 moves without a capture",
      }),
      fifty_moves: t({
        zh: "五十回合无吃子无兵动判和",
        en: "Draw by the fifty-move rule",
      }),
      insufficient_material: t({
        zh: "子力不足判和",
        en: "Draw: insufficient material",
      }),
      impasse: t({ zh: "入玉和棋", en: "Draw by impasse" }),
      agreement: t({ zh: "协议和棋", en: "Draw by agreement" }),
      abandon: t({ zh: "对手离开", en: "Opponent left" }),
      aborted: t({
        zh: "还没走棋就结束了，不计胜负",
        en: "Ended before the first moves — not counted",
      }),
      both_left: t({
        zh: "双方都离开了，不计胜负",
        en: "Both players left — not counted",
      }),
      stalled: t({ zh: "对手太久没走棋", en: "Opponent stopped moving" }),
      unknown: t({ zh: "对局结束", en: "Game over" }),
    },
    /** 棋种 names (room list, room settings, 人机 setup, records). */
    variant: {
      xiangqi: t({ zh: "中国象棋", en: "Xiangqi" }),
      chess: t({ zh: "国际象棋", en: "Chess" }),
      shogi: t({ zh: "日本将棋", en: "Shogi" }),
    },
    /** A longer name for pickers: what the game is. */
    variantHint: {
      xiangqi: t({ zh: "楚河汉界，帅仕相马车炮兵", en: "Chinese chess" }),
      chess: t({
        zh: "王后车象马兵，8×8 方格",
        en: "Kings, queens and 8×8 squares",
      }),
      shogi: t({
        zh: "吃子可打入，9×9 五边形棋子",
        en: "Japanese chess with piece drops",
      }),
    },
    /** Chess words where xiangqi says 红方 (the `"r"` seat is White in chess). */
    chess: {
      side: {
        r: t({ zh: "白方", en: "White" }),
        b: t({ zh: "黑方", en: "Black" }),
      },
      toMove: {
        r: t({ zh: "白方走棋", en: "White to move" }),
        b: t({ zh: "黑方走棋", en: "Black to move" }),
      },
      verdict: {
        r: t({ zh: "白方胜", en: "White wins" }),
        b: t({ zh: "黑方胜", en: "Black wins" }),
      },
      sideResigned: {
        r: t({ zh: "白方认输", en: "White resigned" }),
        b: t({ zh: "黑方认输", en: "Black resigned" }),
      },
      sideTimeout: {
        r: t({ zh: "白方超时", en: "White ran out of time" }),
        b: t({ zh: "黑方超时", en: "Black ran out of time" }),
      },
      sideLeft: {
        r: t({ zh: "白方离开了对局", en: "White left the game" }),
        b: t({ zh: "黑方离开了对局", en: "Black left the game" }),
      },
      piece: {
        K: t({ zh: "王", en: "King" }),
        Q: t({ zh: "后", en: "Queen" }),
        R: t({ zh: "车", en: "Rook" }),
        B: t({ zh: "象", en: "Bishop" }),
        N: t({ zh: "马", en: "Knight" }),
        P: t({ zh: "兵", en: "Pawn" }),
      },
    },
    /** Shogi words (the `"r"` seat is Sente / 先手, `"b"` is Gote / 后手). */
    shogi: {
      side: {
        r: t({ zh: "先手", en: "Sente" }),
        b: t({ zh: "后手", en: "Gote" }),
      },
      toMove: {
        r: t({ zh: "先手走棋", en: "Sente to move" }),
        b: t({ zh: "后手走棋", en: "Gote to move" }),
      },
      verdict: {
        r: t({ zh: "先手胜", en: "Sente wins" }),
        b: t({ zh: "后手胜", en: "Gote wins" }),
      },
      sideResigned: {
        r: t({ zh: "先手认输", en: "Sente resigned" }),
        b: t({ zh: "后手认输", en: "Gote resigned" }),
      },
      sideTimeout: {
        r: t({ zh: "先手超时", en: "Sente ran out of time" }),
        b: t({ zh: "后手超时", en: "Gote ran out of time" }),
      },
      sideLeft: {
        r: t({ zh: "先手离开了对局", en: "Sente left the game" }),
        b: t({ zh: "后手离开了对局", en: "Gote left the game" }),
      },
      piece: {
        K: t({ zh: "玉将", en: "King" }),
        R: t({ zh: "飞车", en: "Rook" }),
        "+R": t({ zh: "龙王", en: "Dragon" }),
        B: t({ zh: "角行", en: "Bishop" }),
        "+B": t({ zh: "龙马", en: "Horse" }),
        G: t({ zh: "金将", en: "Gold" }),
        S: t({ zh: "银将", en: "Silver" }),
        "+S": t({ zh: "成银", en: "Promoted Silver" }),
        N: t({ zh: "桂马", en: "Knight" }),
        "+N": t({ zh: "成桂", en: "Promoted Knight" }),
        L: t({ zh: "香车", en: "Lance" }),
        "+L": t({ zh: "成香", en: "Promoted Lance" }),
        P: t({ zh: "步兵", en: "Pawn" }),
        "+P": t({ zh: "成金", en: "Tokin" }),
      },
    },
    /** Chess names for the reasons both games share (将死, 逼和 is a draw). */
    chessReason: {
      checkmate: t({ zh: "将死", en: "Checkmate" }),
      stalemate: t({ zh: "逼和", en: "Stalemate" }),
      wonCheckmate: t({ zh: "将死对方！", en: "Checkmate!" }),
      lostCheckmate: t({ zh: "被将死", en: "Checkmated" }),
      timeoutDraw: t({
        zh: "超时，但对方只剩王，判和",
        en: "Out of time, but a bare king can’t win: draw",
      }),
    },
    /** A spectator's view: who resigned / ran out of time / left. */
    sideResigned: {
      r: t({ zh: "红方认输", en: "Red resigned" }),
      b: t({ zh: "黑方认输", en: "Black resigned" }),
    },
    sideTimeout: {
      r: t({ zh: "红方超时", en: "Red ran out of time" }),
      b: t({ zh: "黑方超时", en: "Black ran out of time" }),
    },
    sideLeft: {
      r: t({ zh: "红方离开了对局", en: "Red left the game" }),
      b: t({ zh: "黑方离开了对局", en: "Black left the game" }),
    },
    won: {
      resign: t({ zh: "对方认输", en: "Your opponent resigned" }),
      timeout: t({ zh: "对方超时", en: "Your opponent ran out of time" }),
      checkmate: t({ zh: "绝杀！", en: "Checkmate!" }),
      perpetual_check: t({
        zh: "对方长将判负",
        en: "Your opponent lost by perpetual check",
      }),
      stalled: t({
        zh: "对方太久没走棋",
        en: "Your opponent stopped moving",
      }),
    },
    lost: {
      resign: t({ zh: "你认输了", en: "You resigned" }),
      timeout: t({ zh: "你超时了", en: "You ran out of time" }),
      checkmate: t({ zh: "被绝杀", en: "Checkmated" }),
      abandon: t({ zh: "你离开了对局", en: "You left the game" }),
      perpetual_check: t({ zh: "长将判负", en: "Lost by perpetual check" }),
      stalled: t({ zh: "你太久没走棋", en: "You stopped moving" }),
    },
    verdict: {
      win: t({ zh: "你赢了！", en: "You won!" }),
      lose: t({ zh: "你输了", en: "You lost" }),
      draw: t({ zh: "和棋", en: "Draw" }),
      void: t({ zh: "对局作废", en: "No result" }),
      r: t({ zh: "红方胜", en: "Red wins" }),
      b: t({ zh: "黑方胜", en: "Black wins" }),
    },
  },
} satisfies Dictionary;

export default gameWordsContent;
