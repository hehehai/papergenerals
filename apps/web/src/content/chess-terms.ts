/**
 * /chess-terms 国际象棋术语中英对照: the diagrams of the glossary (a few
 * new ones; the rest are the rules page's) and which term shows which.
 * Logic only — the terms themselves (English word, Chinese name, the
 * explanation) are in chess-terms.content.ts, in A–Z order.
 *
 * Each position is legal (tests); the verdict of the zugzwang diagram
 * (Black to move loses, White to move only draws) was checked with
 * Stockfish (threads/35-files/engine.md).
 */
import { cpos, sq, sqs } from "./coords";
import type { Figure } from "./types";

export const CHESS_TERM_FIGURES: Figure[] = [
  {
    // The knight on c7 checks the king and attacks the rook: a fork.
    id: "term-fork",
    variant: "chess",
    fen: cpos("b", "Kg1 Nc7 Pf2 Pg2 Ph2", "ke8 ra8 pf7 pg7 ph7"),
    lastMove: { from: sq("b5"), to: sq("c7") },
    marks: [
      { kind: "arrow", from: sq("c7"), to: sq("e8"), color: "red" },
      { kind: "arrow", from: sq("c7"), to: sq("a8"), color: "red" },
    ],
  },
  {
    // The bishop on b5 pins the knight on c6 to the king on e8.
    id: "term-pin",
    variant: "chess",
    fen: cpos(
      "b",
      "Kg1 Bb5 Pa2 Pb2 Pc2 Pe4 Pf2 Pg2 Ph2",
      "ke8 nc6 pa7 pb7 pe5 pf7 pg7 ph7"
    ),
    marks: [
      { kind: "arrow", from: sq("b5"), to: sq("e8"), color: "red" },
      { kind: "ring", at: sqs("c6"), color: "blue" },
    ],
  },
  {
    // Bb3+ checks the king on d5; when it steps away, Bxg8 takes the queen.
    id: "term-skewer",
    variant: "chess",
    fen: cpos("b", "Kg1 Bb3 Pf2 Pg2 Ph2", "kd5 qg8 pa7 pb7 pc7"),
    lastMove: { from: sq("d1"), to: sq("b3") },
    marks: [
      { kind: "arrow", from: sq("b3"), to: sq("g8"), color: "red" },
      { kind: "ring", at: sqs("d5 g8"), color: "orange" },
    ],
  },
  {
    // 1.g3 d5 2.Bg2: the bishop on g2 looks down the long diagonal.
    id: "term-fianchetto",
    variant: "chess",
    fen: "rnbqkbnr/ppp1pppp/8/3p4/8/6P1/PPPPPPBP/RNBQK1NR b KQkq - 1 2",
    lastMove: { from: sq("f1"), to: sq("g2") },
    marks: [
      { kind: "ring", at: sqs("g2"), color: "orange" },
      { kind: "arrow", from: sq("g2"), to: sq("d5"), color: "blue" },
    ],
  },
  {
    // Bxb7+: the bishop takes the queen and uncovers the rook's check.
    id: "term-discovered-attack",
    variant: "chess",
    fen: cpos("w", "Kg1 Re1 Be4 Pf2 Pg2 Ph2", "ke8 qb7 pa7 pf7 pg7 ph7"),
    marks: [
      { kind: "arrow", from: sq("e4"), to: sq("b7"), color: "orange" },
      { kind: "arrow", from: sq("e1"), to: sq("e8"), color: "red" },
    ],
  },
  {
    // Black to move must play Kb7, then Kd7 and c8=Q: zugzwang. (White to
    // move could only stalemate with Kc6 or let the pawn go: a draw.)
    id: "term-zugzwang",
    variant: "chess",
    fen: cpos("b", "Kd6 Pc7", "kc8"),
    marks: [
      { kind: "dots", at: sqs("b7"), color: "orange" },
      { kind: "cross", at: sqs("b8 d8 d7") },
    ],
  },
  {
    // Nf7#: the king is boxed in by its own pieces.
    id: "term-smothered-mate",
    variant: "chess",
    fen: cpos("b", "Kg1 Nf7", "kh8 rg8 pg7 ph7"),
    lastMove: { from: sq("e5"), to: sq("f7") },
    marks: [
      { kind: "ring", at: sqs("f7"), color: "red" },
      { kind: "ring", at: sqs("g8 g7 h7"), color: "blue" },
    ],
  },
];

/** Which glossary entries show a diagram (term id → diagram id). */
export const TERM_FIGURES: Record<string, string> = {
  "back-rank-mate": "chess-checkmate",
  castling: "chess-castling",
  "discovered-attack": "term-discovered-attack",
  "en-passant": "chess-en-passant",
  fianchetto: "term-fianchetto",
  fork: "term-fork",
  pin: "term-pin",
  promotion: "chess-promotion",
  skewer: "term-skewer",
  "smothered-mate": "term-smothered-mate",
  stalemate: "chess-stalemate",
  zugzwang: "term-zugzwang",
};

/**
 * Each glossary entry's usual Chinese name (term id → name). Kept out of the
 * dictionary on purpose: the English page doesn't show them, and characters
 * in a dictionary would go into the glyph fonts every English page loads
 * (scripts/fonts.mjs). Used by the Chinese page and llms-full.txt.
 */
export const TERM_CN: Record<string, string> = {
  "algebraic-notation": "代数记谱法", // i18n-keep: Chinese name, shown on the Chinese page only
  "annotation-symbols": "注释符号", // i18n-keep: Chinese name, shown on the Chinese page only
  "back-rank-mate": "底线杀", // i18n-keep: Chinese name, shown on the Chinese page only
  bishop: "象", // i18n-keep: Chinese name, shown on the Chinese page only
  "bishop-pair": "双象", // i18n-keep: Chinese name, shown on the Chinese page only
  blitz: "超快棋", // i18n-keep: Chinese name, shown on the Chinese page only
  blunder: "大漏着", // i18n-keep: Chinese name, shown on the Chinese page only
  castling: "王车易位", // i18n-keep: Chinese name, shown on the Chinese page only
  center: "中心", // i18n-keep: Chinese name, shown on the Chinese page only
  check: "将军", // i18n-keep: Chinese name, shown on the Chinese page only
  checkmate: "将死", // i18n-keep: Chinese name, shown on the Chinese page only
  "chess-clock": "棋钟", // i18n-keep: Chinese name, shown on the Chinese page only
  decoy: "引入", // i18n-keep: Chinese name, shown on the Chinese page only
  deflection: "引离", // i18n-keep: Chinese name, shown on the Chinese page only
  desperado: "（没有固定的中文译名）", // i18n-keep: Chinese name, shown on the Chinese page only
  development: "出子", // i18n-keep: Chinese name, shown on the Chinese page only
  "discovered-attack": "闪击", // i18n-keep: Chinese name, shown on the Chinese page only
  "double-check": "双将", // i18n-keep: Chinese name, shown on the Chinese page only
  "doubled-pawns": "叠兵", // i18n-keep: Chinese name, shown on the Chinese page only
  draw: "和棋", // i18n-keep: Chinese name, shown on the Chinese page only
  "elo-rating": "等级分", // i18n-keep: Chinese name, shown on the Chinese page only
  "en-passant": "吃过路兵", // i18n-keep: Chinese name, shown on the Chinese page only
  endgame: "残局", // i18n-keep: Chinese name, shown on the Chinese page only
  exchange: "兑子（交换）", // i18n-keep: Chinese name, shown on the Chinese page only
  fianchetto: "堡垒象", // i18n-keep: Chinese name, shown on the Chinese page only
  fide: "国际棋联（国际象棋联合会）", // i18n-keep: Chinese name, shown on the Chinese page only
  "fifty-move-rule": "50 步规则", // i18n-keep: Chinese name, shown on the Chinese page only
  file: "直线（列）", // i18n-keep: Chinese name, shown on the Chinese page only
  "fools-mate": "愚人杀法（愚者自将、两步杀）", // i18n-keep: Chinese name, shown on the Chinese page only
  fork: "双攻（也叫捉双、双重攻击）", // i18n-keep: Chinese name, shown on the Chinese page only
  gambit: "弃兵开局", // i18n-keep: Chinese name, shown on the Chinese page only
  grandmaster: "国际特级大师", // i18n-keep: Chinese name, shown on the Chinese page only
  "hanging-piece": "没有保护的子", // i18n-keep: Chinese name, shown on the Chinese page only
  "illegal-move": "违例着法", // i18n-keep: Chinese name, shown on the Chinese page only
  initiative: "主动权", // i18n-keep: Chinese name, shown on the Chinese page only
  "isolated-pawn": "孤兵", // i18n-keep: Chinese name, shown on the Chinese page only
  jadoube: "我摆正一下", // i18n-keep: Chinese name, shown on the Chinese page only
  king: "王", // i18n-keep: Chinese name, shown on the Chinese page only
  kingside: "王翼", // i18n-keep: Chinese name, shown on the Chinese page only
  knight: "马", // i18n-keep: Chinese name, shown on the Chinese page only
  luft: "透气格", // i18n-keep: Chinese name, shown on the Chinese page only
  "major-piece": "重子", // i18n-keep: Chinese name, shown on the Chinese page only
  material: "子力", // i18n-keep: Chinese name, shown on the Chinese page only
  middlegame: "中局", // i18n-keep: Chinese name, shown on the Chinese page only
  "minor-piece": "轻子", // i18n-keep: Chinese name, shown on the Chinese page only
  "open-file": "开放线", // i18n-keep: Chinese name, shown on the Chinese page only
  opening: "开局", // i18n-keep: Chinese name, shown on the Chinese page only
  opposition: "对王", // i18n-keep: Chinese name, shown on the Chinese page only
  outpost: "前哨（据点）", // i18n-keep: Chinese name, shown on the Chinese page only
  overloading: "超负荷", // i18n-keep: Chinese name, shown on the Chinese page only
  "passed-pawn": "通路兵", // i18n-keep: Chinese name, shown on the Chinese page only
  pawn: "兵", // i18n-keep: Chinese name, shown on the Chinese page only
  "perpetual-check": "长将", // i18n-keep: Chinese name, shown on the Chinese page only
  piece: "棋子", // i18n-keep: Chinese name, shown on the Chinese page only
  pin: "牵制（也叫钉住）", // i18n-keep: Chinese name, shown on the Chinese page only
  promotion: "升变", // i18n-keep: Chinese name, shown on the Chinese page only
  queen: "后", // i18n-keep: Chinese name, shown on the Chinese page only
  queenside: "后翼", // i18n-keep: Chinese name, shown on the Chinese page only
  rank: "横线（行）", // i18n-keep: Chinese name, shown on the Chinese page only
  rapid: "快棋", // i18n-keep: Chinese name, shown on the Chinese page only
  resign: "认输", // i18n-keep: Chinese name, shown on the Chinese page only
  rook: "车", // i18n-keep: Chinese name, shown on the Chinese page only
  sacrifice: "弃子", // i18n-keep: Chinese name, shown on the Chinese page only
  "scholars-mate": "学者杀（四步杀）", // i18n-keep: Chinese name, shown on the Chinese page only
  simul: "车轮战", // i18n-keep: Chinese name, shown on the Chinese page only
  skewer: "串击", // i18n-keep: Chinese name, shown on the Chinese page only
  "smothered-mate": "闷杀", // i18n-keep: Chinese name, shown on the Chinese page only
  stalemate: "逼和", // i18n-keep: Chinese name, shown on the Chinese page only
  tempo: "先手（一步棋的时间）", // i18n-keep: Chinese name, shown on the Chinese page only
  "threefold-repetition": "三次重复", // i18n-keep: Chinese name, shown on the Chinese page only
  "touch-move": "摸子走子", // i18n-keep: Chinese name, shown on the Chinese page only
  trap: "陷阱", // i18n-keep: Chinese name, shown on the Chinese page only
  underpromotion: "低升变", // i18n-keep: Chinese name, shown on the Chinese page only
  zugzwang: "迫移（也译楚茨文格）", // i18n-keep: Chinese name, shown on the Chinese page only
  zwischenzug: "中间着", // i18n-keep: Chinese name, shown on the Chinese page only
};
