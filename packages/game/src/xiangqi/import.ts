/**
 * Reading a xiangqi game written in notation (content pages, see
 * docs/内容页开发.md): every move is matched against the legal moves of
 * the position, written by our own `notation()` / `wxfNotation()`, so the
 * result is a list of board moves (stored as ICCS, `h2e2`) that replays.
 *
 * Accepted: Chinese notation (炮二平五, 马8进7, 前车进一; traditional
 * characters 車 馬 砲 帥 將 俥 傌 炮 兵 卒…, full-width digits), WXF
 * (C2.5, H8+7, R+.5), and the old way of writing two advisors or
 * elephants on one file with the file number (象3退5 instead of 前象退五:
 * they move diagonally, so the target makes it unambiguous).
 */
import type { Board, Move, Side, Square } from "../board";
import { other } from "../board";
import {
  allLegalMoves,
  applyMove,
  boardFromFen,
  initialBoard,
  notation,
  PIECE_NAMES,
  wxfNotation,
} from "./rules";

const FILES = "abcdefghi";

/** ICCS coordinates of a move: `h2e2` (files a–i from Red's left, ranks 0–9 from Red's side). */
export const iccsOf = ({ from, to }: Move): string => {
  if (!from) throw new Error("Xiangqi does not support drop moves");
  return `${FILES[from[0]]}${from[1]}${FILES[to[0]]}${to[1]}`;
};

/** A move from ICCS (`h2e2`); throws on a malformed one. */
export function moveOfIccs(iccs: string): Move {
  const m = /^([a-i])(\d)([a-i])(\d)$/.exec(iccs.trim().toLowerCase());
  if (!m) throw new Error(`Bad ICCS move: ${iccs}`);
  const sq = (f: string, r: string): Square => [FILES.indexOf(f), Number(r)];
  return { from: sq(m[1]!, m[2]!), to: sq(m[3]!, m[4]!) };
}

const CN_DIGITS = "一二三四五六七八九";
const FULL_DIGITS = "１２３４５６７８９";
/**
 * One character per piece and word: traditional forms, and the red / black
 * names of a piece (sources mix 仕 / 士, 相 / 象; the side to move decides).
 */
const SAME: Record<string, string> = {
  車: "车",
  俥: "车",
  馬: "马",
  傌: "马",
  砲: "炮",
  包: "炮",
  帥: "将",
  帅: "将",
  將: "将",
  仕: "士",
  相: "象",
  兵: "卒",
  進: "进",
  後: "后",
};

/** One spelling for comparing: simplified characters, ASCII digits, no spaces. */
export function normalizeXiangqiNotation(text: string): string {
  let out = "";
  for (const ch of text.replace(/\s+/g, "")) {
    const cn = CN_DIGITS.indexOf(ch);
    const full = FULL_DIGITS.indexOf(ch);
    if (cn >= 0) out += String(cn + 1);
    else if (full >= 0) out += String(full + 1);
    else out += SAME[ch] ?? ch;
  }
  return out;
}

/**
 * Advisors / elephants on one file written with the file number
 * (象3退5): the notation without 前 / 后.
 */
function fileNumberForm(board: Board, move: Move): string | null {
  if (!move.from) return null;
  const piece = board[move.from[1]]![move.from[0]];
  if (!piece || (piece.type !== "A" && piece.type !== "B")) return null;
  const text = notation(board, move);
  if (!/^[前后]/.test(text)) return null;
  const red = piece.side === "r";
  const file = red ? 9 - move.from[0] : move.from[0] + 1;
  return `${PIECE_NAMES[piece.side][piece.type]}${file}${text.slice(2)}`;
}

/** The ways a move may be written (normalized). */
function spellings(board: Board, move: Move): Set<string> {
  const forms = [notation(board, move), wxfNotation(board, move)];
  const alt = fileNumberForm(board, move);
  if (alt) forms.push(alt);
  return new Set(forms.map(normalizeXiangqiNotation));
}

/**
 * The board moves of a game written in notation, from the initial
 * position or `fen`. Throws naming the ply when a move matches no legal
 * move or more than one.
 */
export function xiangqiMovesFromNotation(
  written: readonly string[],
  fen?: string
): Move[] {
  let { board, turn } = fen
    ? boardFromFen(fen)
    : { board: initialBoard(), turn: "r" as Side };
  const moves: Move[] = [];
  written.forEach((text, ply) => {
    const want = normalizeXiangqiNotation(text);
    const found = allLegalMoves(board, turn).filter((m) =>
      spellings(board, m).has(want)
    );
    if (found.length !== 1)
      throw new Error(
        `Ply ${ply + 1} 「${text}」: ${found.length ? "ambiguous" : "no legal move matches"}`
      );
    moves.push(found[0]!);
    board = applyMove(board, found[0]!).board;
    turn = other(turn);
  });
  return moves;
}
