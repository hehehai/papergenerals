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
    // Most callers need just a name or a clock. Read the selected strings
    // directly instead of copying every piece and result into new tables.
    const game = variant === "xiangqi" ? c : c[variant];
    type Label = { value: string };
    const pieces: Partial<Record<PieceType, Label>> = game.piece;
    const won: Partial<Record<EndReason, Label>> = c.won;
    const lost: Partial<Record<EndReason, Label>> = c.lost;
    const words: GameWords = {
      locale: appLocale,
      side: (s) => game.side[s].value,
      toMove: (s) => game.toMove[s].value,
      tc: (tc) => {
        if (!tc) return c.noClock.value;
        const m = Math.round(tc.initialMs / 60_000);
        const s = Math.round(tc.incrementMs / 1000);
        return s ? `${m}+${s}` : c.minutes({ m }).value;
      },
      round: (n) => c.round({ n }).value,
      move: (record) => moveText(variant, record, appLocale),
      piece: (type) => pieces[type]?.value ?? type,
      reason: (reason, verdict) => {
        if (!reason) return c.reason.unknown.value;
        // Chess: the clock ran out against a bare king.
        if (variant === "chess" && reason === "timeout" && verdict === "draw")
          return c.chessReason.timeoutDraw.value;
        if (verdict === "r" || verdict === "b") {
          const loser: Side = verdict === "r" ? "b" : "r";
          if (reason === "resign") return game.sideResigned[loser].value;
          if (reason === "timeout") return game.sideTimeout[loser].value;
          if (reason === "abandon") return game.sideLeft[loser].value;
        }
        if (variant === "chess" && reason === "stalemate")
          return c.chessReason.stalemate.value;
        if (variant !== "xiangqi" && reason === "checkmate") {
          const mate = variant === "chess" ? c.chessReason : c.shogiReason;
          if (verdict === "win") return mate.wonCheckmate.value;
          if (verdict === "lose") return mate.lostCheckmate.value;
          return mate.checkmate.value;
        }
        if (verdict === "win" && won[reason]) return won[reason].value;
        if (verdict === "lose" && lost[reason]) return lost[reason].value;
        return c.reason[reason].value;
      },
      verdict: (v) =>
        v === "r" || v === "b" ? game.verdict[v].value : c.verdict[v].value,
      variantName: (v) => c.variant[v].value,
    };
    return words;
  }, [c, locale, variant]);
}
