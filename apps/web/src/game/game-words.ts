/**
 * Game words in the page's language (dictionary: game-words.content.ts):
 * sides, clocks, move notation (Chinese 炮二平五 / English WXF C2.5), end
 * reasons from the viewer's point of view, verdict titles.
 *
 * Per variant (`useGameWords(variant)`): moves are written by the variant's
 * rules (`moveText`, SAN for chess, without loading the rules); chess
 * says 白方 / White where xiangqi says 红方 / Red, has its own piece names
 * (王 后 车 象 马 兵 / King Queen…) and end reasons (将死, 逼和, 子力不足,
 * 五十回合).
 */
import {
  type EndReason,
  type MoveRecord,
  moveText,
  type PieceType,
  type Side,
  type Variant,
} from "@papergenerals/game";
import { useMemo } from "react";
import { useGameVariant } from "./game-variant";
import { useIntlayer, useLocale } from "react-intlayer";

/** `void`: 对局作废 (G1 phase 3: aborted, both left). */
export type Verdict = "win" | "lose" | "draw" | "void" | "r" | "b";

export interface GameWords {
  locale: "zh" | "en" | "ja";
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
  /** 中国象棋 / 国际象棋 (any variant, not just this screen's). */
  variantName: (variant: Variant) => string;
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
    const appLocale: "zh" | "en" | "ja" =
      locale === "zh" ? "zh" : locale === "ja" ? "ja" : "en";
    const byVariant = {
      xiangqi: {
        sides: c.side,
        toMove: c.toMove,
        resigned: c.sideResigned,
        timedOut: c.sideTimeout,
        left: c.sideLeft,
        sideVerdict: c.verdict,
        pieces: {
          K: c.piece.K.value,
          A: c.piece.A.value,
          B: c.piece.B.value,
          N: c.piece.N.value,
          R: c.piece.R.value,
          C: c.piece.C.value,
          P: c.piece.P.value,
        } as Partial<Record<PieceType, string>>,
      },
      chess: {
        sides: c.chess.side,
        toMove: c.chess.toMove,
        resigned: c.chess.sideResigned,
        timedOut: c.chess.sideTimeout,
        left: c.chess.sideLeft,
        sideVerdict: c.chess.verdict,
        pieces: {
          K: c.chess.piece.K.value,
          Q: c.chess.piece.Q.value,
          R: c.chess.piece.R.value,
          B: c.chess.piece.B.value,
          N: c.chess.piece.N.value,
          P: c.chess.piece.P.value,
        } as Partial<Record<PieceType, string>>,
      },
      shogi: {
        sides: c.shogi.side,
        toMove: c.shogi.toMove,
        resigned: c.shogi.sideResigned,
        timedOut: c.shogi.sideTimeout,
        left: c.shogi.sideLeft,
        sideVerdict: c.shogi.verdict,
        pieces: {
          K: c.shogi.piece.K.value,
          R: c.shogi.piece.R.value,
          "+R": c.shogi.piece["+R"].value,
          B: c.shogi.piece.B.value,
          "+B": c.shogi.piece["+B"].value,
          G: c.shogi.piece.G.value,
          S: c.shogi.piece.S.value,
          "+S": c.shogi.piece["+S"].value,
          N: c.shogi.piece.N.value,
          "+N": c.shogi.piece["+N"].value,
          L: c.shogi.piece.L.value,
          "+L": c.shogi.piece["+L"].value,
          P: c.shogi.piece.P.value,
          "+P": c.shogi.piece["+P"].value,
        } as Partial<Record<PieceType, string>>,
      },
    } satisfies Record<Variant, unknown>;
    const vDict = byVariant[variant];
    const side = (s: Side) =>
      s === "r" ? vDict.sides.r.value : vDict.sides.b.value;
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
      impasse: c.reason.impasse.value,
      agreement: c.reason.agreement.value,
      abandon: c.reason.abandon.value,
      aborted: c.reason.aborted.value,
      both_left: c.reason.both_left.value,
      stalled: c.reason.stalled.value,
    };
    const won: Partial<Record<EndReason, string>> = {
      resign: c.won.resign.value,
      timeout: c.won.timeout.value,
      checkmate: c.won.checkmate.value,
      perpetual_check: c.won.perpetual_check.value,
      stalled: c.won.stalled.value,
    };
    const lost: Partial<Record<EndReason, string>> = {
      resign: c.lost.resign.value,
      timeout: c.lost.timeout.value,
      checkmate: c.lost.checkmate.value,
      abandon: c.lost.abandon.value,
      perpetual_check: c.lost.perpetual_check.value,
      stalled: c.lost.stalled.value,
    };
    if (variant === "chess") {
      neutral.checkmate = c.chessReason.checkmate.value;
      neutral.stalemate = c.chessReason.stalemate.value;
      won.checkmate = c.chessReason.wonCheckmate.value;
      lost.checkmate = c.chessReason.lostCheckmate.value;
    } else if (variant === "shogi") {
      neutral.checkmate = c.shogiReason.checkmate.value;
      won.checkmate = c.shogiReason.wonCheckmate.value;
      lost.checkmate = c.shogiReason.lostCheckmate.value;
    }
    const titles: Record<Verdict, string> = {
      win: c.verdict.win.value,
      lose: c.verdict.lose.value,
      draw: c.verdict.draw.value,
      void: c.verdict.void.value,
      r: vDict.sideVerdict.r.value,
      b: vDict.sideVerdict.b.value,
    };
    const variantNames: Record<Variant, string> = {
      chess: c.variant.chess.value,
      xiangqi: c.variant.xiangqi.value,
      shogi: c.variant.shogi.value,
    };
    const words: GameWords = {
      locale: appLocale,
      side,
      toMove: (s) => (s === "r" ? vDict.toMove.r.value : vDict.toMove.b.value),
      tc: (tc) => {
        if (!tc) return c.noClock.value;
        const m = Math.round(tc.initialMs / 60_000);
        const s = Math.round(tc.incrementMs / 1000);
        return s ? `${m}+${s}` : c.minutes({ m }).value;
      },
      round: (n) => c.round({ n }).value,
      move: (record) => moveText(variant, record, appLocale),
      piece: (type) => vDict.pieces[type] ?? type,
      reason: (reason, verdict) => {
        if (!reason) return c.reason.unknown.value;
        // Chess: the clock ran out against a bare king.
        if (variant === "chess" && reason === "timeout" && verdict === "draw")
          return c.chessReason.timeoutDraw.value;
        if (verdict === "r" || verdict === "b") {
          const loser: Side = verdict === "r" ? "b" : "r";
          if (reason === "resign") return vDict.resigned[loser].value;
          if (reason === "timeout") return vDict.timedOut[loser].value;
          if (reason === "abandon") return vDict.left[loser].value;
        }
        if (verdict === "win" && won[reason]) return won[reason];
        if (verdict === "lose" && lost[reason]) return lost[reason];
        return neutral[reason];
      },
      verdict: (v) => titles[v],
      variantName: (v) => variantNames[v],
    };
    return words;
  }, [c, locale, variant]);
}
