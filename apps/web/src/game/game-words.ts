/**
 * Game words in the page's language (dictionary: game-words.content.ts):
 * sides, clocks, move notation (Chinese 炮二平五 / English WXF C2.5), end
 * reasons from the viewer's point of view, verdict titles.
 *
 * Per variant (`useGameWords(variant)`): moves are written by the variant's
 * rules (`moveText`, SAN for chess); chess end reasons (将死, 逼和, 子力不足,
 * 五十回合) are here. Other chess words (白方, piece names) come with the
 * chess pages (phase ⑤): add them to the dictionary and branch here.
 */
import {
  type EndReason,
  type MoveRecord,
  moveText,
  type PieceType,
  type Side,
  type Variant,
  type XiangqiPieceType,
} from "@papergenerals/game";
import { useMemo } from "react";
import { useGameVariant } from "./game-variant";
import { useIntlayer, useLocale } from "react-intlayer";

export type Verdict = "win" | "lose" | "draw" | "r" | "b";

export interface GameWords {
  locale: "zh" | "en";
  /** 红方 / Red */
  side: (side: Side) => string;
  /** 红方走棋 / Red to move */
  toMove: (side: Side) => string;
  /** 10+5, 10 分钟 / 10 min, 不限时 / No clock */
  tc: (
    tc: { initialMs: number; incrementMs: number } | null | undefined
  ) => string;
  /** 第 3 回合 / Move 3 */
  round: (n: number) => string;
  /** A move as written on this page: 炮二平五 (zh) or C2.5 (en, WXF) in xiangqi. */
  move: (record: MoveRecord) => string;
  /** Name of a piece type (General, Horse… / 帅/将, 马…). */
  piece: (type: PieceType) => string;
  /** Reason line from the viewer's point of view (「对方认输」 / Your opponent resigned). */
  reason: (reason: EndReason | null, verdict: Verdict) => string;
  /** 你赢了！ / You won! */
  verdict: (verdict: Verdict) => string;
}

/**
 * Words of the current game screen's variant (`GameVariantProvider`, xiangqi
 * outside games), or of the given one.
 */
export function useGameWords(given?: Variant): GameWords {
  const screen = useGameVariant();
  const variant = given ?? screen;
  const c = useIntlayer("game-words");
  const { locale } = useLocale();
  return useMemo(() => {
    const en = locale === "en";
    const side = (s: Side) => (s === "r" ? c.side.r.value : c.side.b.value);
    const pieces: Record<XiangqiPieceType, string> = {
      K: c.piece.K.value,
      A: c.piece.A.value,
      B: c.piece.B.value,
      N: c.piece.N.value,
      R: c.piece.R.value,
      C: c.piece.C.value,
      P: c.piece.P.value,
    };
    const neutral: Record<EndReason, string> = {
      checkmate: c.reason.checkmate.value,
      stalemate: c.reason.stalemate.value,
      resign: c.reason.resign.value,
      timeout: c.reason.timeout.value,
      repetition: c.reason.repetition.value,
      perpetual_check: c.reason.perpetual_check.value,
      move_limit: c.reason.move_limit.value,
      fifty_moves: c.reason.fifty_moves.value,
      insufficient_material: c.reason.insufficient_material.value,
      agreement: c.reason.agreement.value,
      abandon: c.reason.abandon.value,
    };
    const won: Partial<Record<EndReason, string>> = {
      resign: c.won.resign.value,
      timeout: c.won.timeout.value,
      checkmate: c.won.checkmate.value,
      perpetual_check: c.won.perpetual_check.value,
    };
    const lost: Partial<Record<EndReason, string>> = {
      resign: c.lost.resign.value,
      timeout: c.lost.timeout.value,
      checkmate: c.lost.checkmate.value,
      abandon: c.lost.abandon.value,
      perpetual_check: c.lost.perpetual_check.value,
    };
    if (variant === "chess") {
      neutral.checkmate = c.chessReason.checkmate.value;
      neutral.stalemate = c.chessReason.stalemate.value;
      won.checkmate = c.chessReason.wonCheckmate.value;
      lost.checkmate = c.chessReason.lostCheckmate.value;
    }
    const titles: Record<Verdict, string> = {
      win: c.verdict.win.value,
      lose: c.verdict.lose.value,
      draw: c.verdict.draw.value,
      r: c.verdict.r.value,
      b: c.verdict.b.value,
    };
    const words: GameWords = {
      locale: en ? "en" : "zh",
      side,
      toMove: (s) => (s === "r" ? c.toMove.r.value : c.toMove.b.value),
      tc: (tc) => {
        if (!tc) return c.noClock.value;
        const m = Math.round(tc.initialMs / 60_000);
        const s = Math.round(tc.incrementMs / 1000);
        return s ? `${m}+${s}` : c.minutes({ m }).value;
      },
      round: (n) => c.round({ n }).value,
      move: (record) => moveText(variant, record, en ? "en" : "zh"),
      piece: (type) => pieces[type as XiangqiPieceType] ?? type,
      reason: (reason, verdict) => {
        if (!reason) return c.reason.unknown.value;
        if (verdict === "r" || verdict === "b") {
          const loser: Side = verdict === "r" ? "b" : "r";
          if (reason === "resign") return c.sideResigned[loser].value;
          if (reason === "timeout") return c.sideTimeout[loser].value;
          if (reason === "abandon") return c.sideLeft[loser].value;
        }
        if (verdict === "win" && won[reason]) return won[reason];
        if (verdict === "lose" && lost[reason]) return lost[reason];
        return neutral[reason];
      },
      verdict: (v) => titles[v],
    };
    return words;
  }, [c, locale, variant]);
}
