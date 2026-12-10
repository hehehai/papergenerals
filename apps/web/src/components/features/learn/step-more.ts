/**
 * Where a lesson step points for more (docs/内容页开发.md): the section of
 * the rules page about the same thing, the checkmate patterns, or a famous
 * game. Shown as one small link under the step's card.
 */
import type { Variant } from "@papergenerals/game";

export interface StepMore {
  to:
    | "/rules/xiangqi"
    | "/rules/chess"
    | "/rules/chess/castling"
    | "/rules/chess/en-passant"
    | "/rules/chess/promotion"
    | "/rules/chess/stalemate"
    | "/checkmates/xiangqi"
    | "/checkmates/chess"
    | "/games/chess/opera-game"
    | "/games/xiangqi/juzhongmi-horse-sacrifice";
  hash?: string;
  kind: "rules" | "mates" | "game" | "xqGame";
}

const XQ = (hash: string): StepMore => ({
  to: "/rules/xiangqi",
  hash,
  kind: "rules",
});
const CH = (hash: string): StepMore => ({
  to: "/rules/chess",
  hash,
  kind: "rules",
});
/** A one-rule page (规则小题, threads/49.md): castling, en passant… */
const TOPIC = (
  to:
    | "/rules/chess/castling"
    | "/rules/chess/en-passant"
    | "/rules/chess/promotion"
    | "/rules/chess/stalemate"
): StepMore => ({ to, kind: "rules" });
const MATES: StepMore = { to: "/checkmates/xiangqi", kind: "mates" };
const CHESS_MATES: StepMore = { to: "/checkmates/chess", kind: "mates" };
const OPERA: StepMore = { to: "/games/chess/opera-game", kind: "game" };
const JUZHONGMI: StepMore = {
  to: "/games/xiangqi/juzhongmi-horse-sacrifice",
  kind: "xqGame",
};

const MORE: Record<Variant, Record<string, StepMore>> = {
  xiangqi: {
    welcome: XQ("board"),
    river: XQ("board"),
    general: XQ("general"),
    advisor: XQ("general"),
    elephant: XQ("elephant"),
    horse: XQ("horse"),
    chariot: XQ("chariot"),
    cannon: XQ("cannon"),
    soldier: XQ("soldier"),
    check: XQ("check"),
    "who-checks": XQ("check"),
    escape: XQ("check"),
    flying: XQ("flying-general"),
    checkmate: MATES,
    stalemate: XQ("win"),
    "drill-1": MATES,
    "drill-2": MATES,
    "drill-3": MATES,
    graduation: JUZHONGMI,
  },
  chess: {
    welcome: CH("board"),
    setup: CH("setup"),
    king: CH("king"),
    rook: CH("rook"),
    bishop: CH("bishop"),
    queen: CH("queen"),
    knight: CH("knight"),
    pawn: CH("pawn"),
    castling: TOPIC("/rules/chess/castling"),
    "castle-rules": TOPIC("/rules/chess/castling"),
    "en-passant": TOPIC("/rules/chess/en-passant"),
    promotion: TOPIC("/rules/chess/promotion"),
    check: CH("check"),
    escape: CH("check"),
    checkmate: CHESS_MATES,
    stalemate: TOPIC("/rules/chess/stalemate"),
    "drill-1": CHESS_MATES,
    "drill-2": CHESS_MATES,
    "drill-3": OPERA,
    graduation: OPERA,
  },
  // Compile stub for Shogi (Phase 2 interactive lessons)
  shogi: {},
};

/** The link under a step (none for a step not listed). */
export const stepMore = (
  variant: Variant,
  step: string
): StepMore | undefined => MORE[variant]?.[step];
