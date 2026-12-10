import { type Dictionary, insert, t } from "intlayer";

/**
 * Words every game screen uses (rooms, 人机, replay, result): sides, clocks,
 * end reasons, verdicts, piece names (game/game-words.ts `useGameWords`).
 */
const gameWordsContent = {
  key: "game-words",
  content: {
    side: {
      r: t({ zh: "红方", en: "Red", ja: "紅" }),
      b: t({ zh: "黑方", en: "Black", ja: "黒" }),
    },
    toMove: {
      r: t({ zh: "红方走棋", en: "Red to move", ja: "紅の手番" }),
      b: t({ zh: "黑方走棋", en: "Black to move", ja: "黒の手番" }),
    },
    noClock: t({ zh: "不限时", en: "No clock", ja: "時間制限なし" }),
    minutes: insert(t({ zh: "{{m}} 分钟", en: "{{m}} min", ja: "{{m}} 分" })),
    round: insert(
      t({ zh: "第 {{n}} 回合", en: "Round {{n}}", ja: "第 {{n}} ターン" })
    ),
    /** Names of the pieces (tooltips, hints); the pieces themselves keep their 汉字. */
    piece: {
      K: t({ zh: "帅/将", en: "General", ja: "帥/将" }),
      A: t({ zh: "仕/士", en: "Advisor", ja: "仕/士" }),
      B: t({ zh: "相/象", en: "Elephant", ja: "相/象" }),
      N: t({ zh: "马", en: "Horse", ja: "馬" }),
      R: t({ zh: "车", en: "Chariot", ja: "車" }),
      C: t({ zh: "炮", en: "Cannon", ja: "砲" }),
      P: t({ zh: "兵/卒", en: "Soldier", ja: "兵/卒" }),
    },
    /** Neutral end reasons (spectators / draws). */
    reason: {
      checkmate: t({ zh: "绝杀", en: "Checkmate", ja: "詰み" }),
      stalemate: t({ zh: "困毙", en: "No moves left", ja: "指し手なし" }),
      resign: t({ zh: "认输", en: "Resigned", ja: "投了" }),
      timeout: t({ zh: "超时", en: "Out of time", ja: "時間切れ" }),
      repetition: t({
        zh: "重复局面判和",
        en: "Draw by repetition",
        ja: "千日手で引き分け",
      }),
      perpetual_check: t({
        zh: "长将判负",
        en: "Lost by perpetual check",
        ja: "連続王手で反則負け",
      }),
      move_limit: t({
        zh: "六十回合无吃子判和",
        en: "Draw: 60 moves without a capture",
        ja: "60手駒取りなしで引き分け",
      }),
      fifty_moves: t({
        zh: "五十回合无吃子无兵动判和",
        en: "Draw by the fifty-move rule",
        ja: "50手ルールで引き分け",
      }),
      insufficient_material: t({
        zh: "子力不足判和",
        en: "Draw: insufficient material",
        ja: "駒不足で引き分け",
      }),
      impasse: t({
        zh: "入玉和棋",
        en: "Draw by impasse",
        ja: "持将棋で引き分け",
      }),
      agreement: t({
        zh: "协议和棋",
        en: "Draw by agreement",
        ja: "合意による引き分け",
      }),
      abandon: t({
        zh: "对手离开",
        en: "Opponent left",
        ja: "相手が退出しました",
      }),
      aborted: t({
        zh: "还没走棋就结束了，不计胜负",
        en: "Ended before the first moves — not counted",
        ja: "開始前に終了（勝敗なし）",
      }),
      both_left: t({
        zh: "双方都离开了，不计胜负",
        en: "Both players left — not counted",
        ja: "双方が退出（勝敗なし）",
      }),
      stalled: t({
        zh: "对手太久没走棋",
        en: "Opponent stopped moving",
        ja: "相手が長時間応答なし",
      }),
      unknown: t({ zh: "对局结束", en: "Game over", ja: "対局終了" }),
    },
    /** 棋种 names (room list, room settings, 人机 setup, records). */
    variant: {
      xiangqi: t({ zh: "中国象棋", en: "Xiangqi", ja: "シャンチー" }),
      chess: t({ zh: "国际象棋", en: "Chess", ja: "チェス" }),
      shogi: t({ zh: "日本将棋", en: "Shogi", ja: "将棋" }),
    },
    /** A longer name for pickers: what the game is. */
    variantHint: {
      xiangqi: t({
        zh: "楚河汉界，帅仕相马车炮兵",
        en: "Chinese chess",
        ja: "シャンチー（中国将棋）",
      }),
      chess: t({
        zh: "王后车象马兵，8×8 方格",
        en: "Kings, queens and 8×8 squares",
        ja: "キングとクイーン、8×8 マス",
      }),
      shogi: t({
        zh: "吃子可打入，9×9 五边形棋子",
        en: "Japanese chess with piece drops",
        ja: "持ち駒を打てる、9×9 の五角形の駒",
      }),
    },
    /** Chess words where xiangqi says 红方 (the `"r"` seat is White in chess). */
    chess: {
      side: {
        r: t({ zh: "白方", en: "White", ja: "白" }),
        b: t({ zh: "黑方", en: "Black", ja: "黒" }),
      },
      toMove: {
        r: t({ zh: "白方走棋", en: "White to move", ja: "白の手番" }),
        b: t({ zh: "黑方走棋", en: "Black to move", ja: "黒の手番" }),
      },
      verdict: {
        r: t({ zh: "白方胜", en: "White wins", ja: "白の勝ち" }),
        b: t({ zh: "黑方胜", en: "Black wins", ja: "黒の勝ち" }),
      },
      sideResigned: {
        r: t({ zh: "白方认输", en: "White resigned", ja: "白が投了" }),
        b: t({ zh: "黑方认输", en: "Black resigned", ja: "黒が投了" }),
      },
      sideTimeout: {
        r: t({
          zh: "白方超时",
          en: "White ran out of time",
          ja: "白が時間切れ",
        }),
        b: t({
          zh: "黑方超时",
          en: "Black ran out of time",
          ja: "黒が時間切れ",
        }),
      },
      sideLeft: {
        r: t({
          zh: "白方离开了对局",
          en: "White left the game",
          ja: "白が退出しました",
        }),
        b: t({
          zh: "黑方离开了对局",
          en: "Black left the game",
          ja: "黒が退出しました",
        }),
      },
      piece: {
        K: t({ zh: "王", en: "King", ja: "キング" }),
        Q: t({ zh: "后", en: "Queen", ja: "クイーン" }),
        R: t({ zh: "车", en: "Rook", ja: "ルーク" }),
        B: t({ zh: "象", en: "Bishop", ja: "ビショップ" }),
        N: t({ zh: "马", en: "Knight", ja: "ナイト" }),
        P: t({ zh: "兵", en: "Pawn", ja: "ポーン" }),
      },
    },
    /** Shogi words (the `"r"` seat is Sente / 先手, `"b"` is Gote / 后手). */
    shogi: {
      side: {
        r: t({ zh: "先手", en: "Sente", ja: "先手" }),
        b: t({ zh: "后手", en: "Gote", ja: "後手" }),
      },
      toMove: {
        r: t({ zh: "先手走棋", en: "Sente to move", ja: "先手の手番" }),
        b: t({ zh: "后手走棋", en: "Gote to move", ja: "後手の手番" }),
      },
      verdict: {
        r: t({ zh: "先手胜", en: "Sente wins", ja: "先手の勝ち" }),
        b: t({ zh: "后手胜", en: "Gote wins", ja: "後手の勝ち" }),
      },
      sideResigned: {
        r: t({ zh: "先手认输", en: "Sente resigned", ja: "先手が投了" }),
        b: t({ zh: "后手认输", en: "Gote resigned", ja: "後手が投了" }),
      },
      sideTimeout: {
        r: t({
          zh: "先手超时",
          en: "Sente ran out of time",
          ja: "先手が時間切れ",
        }),
        b: t({
          zh: "后手超时",
          en: "Gote ran out of time",
          ja: "後手が時間切れ",
        }),
      },
      sideLeft: {
        r: t({
          zh: "先手离开了对局",
          en: "Sente left the game",
          ja: "先手が退出しました",
        }),
        b: t({
          zh: "后手离开了对局",
          en: "Gote left the game",
          ja: "後手が退出しました",
        }),
      },
      piece: {
        K: t({ zh: "玉将", en: "King", ja: "玉将" }),
        R: t({ zh: "飞车", en: "Rook", ja: "飛車" }),
        "+R": t({ zh: "龙王", en: "Dragon", ja: "龍王" }),
        B: t({ zh: "角行", en: "Bishop", ja: "角行" }),
        "+B": t({ zh: "龙马", en: "Horse", ja: "龍馬" }),
        G: t({ zh: "金将", en: "Gold", ja: "金将" }),
        S: t({ zh: "银将", en: "Silver", ja: "銀将" }),
        "+S": t({ zh: "成银", en: "Promoted Silver", ja: "成銀" }),
        N: t({ zh: "桂马", en: "Knight", ja: "桂馬" }),
        "+N": t({ zh: "成桂", en: "Promoted Knight", ja: "成桂" }),
        L: t({ zh: "香车", en: "Lance", ja: "香車" }),
        "+L": t({ zh: "成香", en: "Promoted Lance", ja: "成香" }),
        P: t({ zh: "步兵", en: "Pawn", ja: "歩兵" }),
        "+P": t({ zh: "成金", en: "Tokin", ja: "と金" }),
      },
    },
    /** Shogi checkmate wording: 将死 (zh) / Checkmate (en) / 詰み (ja). */
    shogiReason: {
      checkmate: t({ zh: "将死", en: "Checkmate", ja: "詰み" }),
      wonCheckmate: t({ zh: "将死对方！", en: "Checkmate!", ja: "詰み！" }),
      lostCheckmate: t({
        zh: "被将死",
        en: "Checkmated",
        ja: "詰まされました",
      }),
    },
    /** Chess names for the reasons both games share (将死, 逼和 is a draw). */
    chessReason: {
      checkmate: t({ zh: "将死", en: "Checkmate", ja: "チェックメイト" }),
      stalemate: t({ zh: "逼和", en: "Stalemate", ja: "ステイルメイト" }),
      wonCheckmate: t({
        zh: "将死对方！",
        en: "Checkmate!",
        ja: "チェックメイト！",
      }),
      lostCheckmate: t({
        zh: "被将死",
        en: "Checkmated",
        ja: "チェックメイトされました",
      }),
      timeoutDraw: t({
        zh: "超时，但对方只剩王，判和",
        en: "Out of time, but a bare king can’t win: draw",
        ja: "時間切れですが、相手がキングのみのため引き分け",
      }),
    },
    /** A spectator's view: who resigned / ran out of time / left. */
    sideResigned: {
      r: t({ zh: "红方认输", en: "Red resigned", ja: "紅が投了" }),
      b: t({ zh: "黑方认输", en: "Black resigned", ja: "黒が投了" }),
    },
    sideTimeout: {
      r: t({ zh: "红方超时", en: "Red ran out of time", ja: "紅が時間切れ" }),
      b: t({ zh: "黑方超时", en: "Black ran out of time", ja: "黒が時間切れ" }),
    },
    sideLeft: {
      r: t({
        zh: "红方离开了对局",
        en: "Red left the game",
        ja: "紅が退出しました",
      }),
      b: t({
        zh: "黑方离开了对局",
        en: "Black left the game",
        ja: "黒が退出しました",
      }),
    },
    won: {
      resign: t({
        zh: "对方认输",
        en: "Your opponent resigned",
        ja: "相手が投了しました",
      }),
      timeout: t({
        zh: "对方超时",
        en: "Your opponent ran out of time",
        ja: "相手が時間切れになりました",
      }),
      checkmate: t({ zh: "绝杀！", en: "Checkmate!", ja: "詰み！" }),
      perpetual_check: t({
        zh: "对方长将判负",
        en: "Your opponent lost by perpetual check",
        ja: "相手の連続王手で反則勝ち",
      }),
      stalled: t({
        zh: "对方太久没走棋",
        en: "Your opponent stopped moving",
        ja: "相手が長時間応答しませんでした",
      }),
    },
    lost: {
      resign: t({ zh: "你认输了", en: "You resigned", ja: "投了しました" }),
      timeout: t({
        zh: "你超时了",
        en: "You ran out of time",
        ja: "時間切れになりました",
      }),
      checkmate: t({ zh: "被绝杀", en: "Checkmated", ja: "詰まされました" }),
      abandon: t({
        zh: "你离开了对局",
        en: "You left the game",
        ja: "対局から退出しました",
      }),
      perpetual_check: t({
        zh: "长将判负",
        en: "Lost by perpetual check",
        ja: "連続王手で反則負け",
      }),
      stalled: t({
        zh: "你太久没走棋",
        en: "You stopped moving",
        ja: "長時間応答がありませんでした",
      }),
    },
    verdict: {
      win: t({ zh: "你赢了！", en: "You won!", ja: "あなたの勝ち！" }),
      lose: t({ zh: "你输了", en: "You lost", ja: "あなたの負け" }),
      draw: t({ zh: "和棋", en: "Draw", ja: "引き分け" }),
      void: t({ zh: "对局作废", en: "No result", ja: "無効試合" }),
      r: t({ zh: "红方胜", en: "Red wins", ja: "紅の勝ち" }),
      b: t({ zh: "黑方胜", en: "Black wins", ja: "黒の勝ち" }),
    },
  },
} satisfies Dictionary;

export default gameWordsContent;
